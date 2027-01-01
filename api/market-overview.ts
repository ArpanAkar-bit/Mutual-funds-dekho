import { fetchJsonWithTimeout, methodNotAllowed, sendJson, type NodeReq, type NodeRes } from './_utils/http.js';

interface MarketReference {
  name: string;
  exchange: string;
  note: string;
  url: string;
  displayValue?: string;
  change?: number;
  changeDisplay?: string;
  changePercent?: string;
  asOfDate?: string;
  sourceLabel?: string;
  isProxy?: boolean;
}

interface MarketOverviewPayload {
  feedConfigured: boolean;
  provider?: 'truedata' | 'alphavantage' | 'none';
  asOf: string;
  status: 'live_delayed' | 'rate_limited' | 'delayed_or_unconfigured' | 'partial';
  message: string;
  references: MarketReference[];
}

let marketCache: { fetchedAt: number; payload: MarketOverviewPayload } | null = null;
let marketInflight: Promise<MarketOverviewPayload> | null = null;
let trueDataTokenCache: { token: string; expiresAt: number } | null = null;
let trueDataAuthFailure: { until: number; reason: string } | null = null;
const TRUEDATA_CACHE_TTL_MS = 5 * 60 * 1000;
const TRUEDATA_AUTH_RETRY_MS = 10 * 60 * 1000;
const MARKET_CACHE_TTL_MS = 60 * 60 * 1000;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function formatRupees(val: number): string {
  return `₹${Math.abs(val).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatPoints(val: number): string {
  return Math.abs(val).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function buildBaseMarketReferences(): MarketReference[] {
  return [
    {
      name: 'Nifty 50',
      exchange: 'NSE India',
      note: 'Broad-market 50-stock Indian large-cap benchmark index.',
      url: 'https://www.nseindia.com/',
    },
    {
      name: 'Sensex',
      exchange: 'BSE India',
      note: '30-stock flagship barometer of the Bombay Stock Exchange.',
      url: 'https://www.bseindia.com/',
    },
    {
      name: 'Gold (IBJA / MCX)',
      exchange: 'IBJA Benchmarks',
      note: 'Reference domestic 24K gold rate used for Sovereign Gold Bonds.',
      url: 'https://ibjarates.com/',
    },
  ];
}

async function getTrueDataToken(user: string, password: string): Promise<string> {
  if (trueDataTokenCache && Date.now() < trueDataTokenCache.expiresAt) {
    return trueDataTokenCache.token;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const body = new URLSearchParams({
      username: user,
      password,
      grant_type: 'password',
    });
    const res = await fetch('https://auth.truedata.in/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
      signal: controller.signal,
    });
    if (!res.ok) {
      let detail = `TrueData auth HTTP ${res.status}`;
      try {
        const errBody = (await res.json()) as { error?: string; error_description?: string };
        if (errBody.error_description) {
          detail = `TrueData auth HTTP ${res.status}: ${errBody.error_description}`;
        } else if (errBody.error) {
          detail = `TrueData auth HTTP ${res.status}: ${errBody.error}`;
        }
      } catch {
        // Ignore non-JSON error body
      }
      if (res.status === 400 || res.status === 401 || res.status === 403) {
        trueDataAuthFailure = { until: Date.now() + TRUEDATA_AUTH_RETRY_MS, reason: detail };
      }
      throw new Error(detail);
    }
    const data = (await res.json()) as { access_token?: string; expires_in?: number };
    if (!data.access_token) {
      throw new Error('TrueData auth returned no access_token');
    }
    trueDataAuthFailure = null;
    const ttlMs = Math.max(60_000, ((data.expires_in ?? 3600) - 60) * 1000);
    trueDataTokenCache = { token: data.access_token, expiresAt: Date.now() + ttlMs };
    return data.access_token;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchTrueDataEodSnapshot(
  symbol: string,
  token: string
): Promise<{ close: number; prevClose?: number; timestamp?: string } | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const url = `https://history.truedata.in/getlastnbars?symbol=${encodeURIComponent(
      symbol
    )}&nbars=2&interval=eod&response=json`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      status?: string;
      Records?: unknown[];
      records?: unknown[];
    };
    const rows = data.Records || data.records;
    if (!Array.isArray(rows) || rows.length === 0) return null;
    if (data.status && data.status.toLowerCase() !== 'success') return null;

    const first = rows[0];
    const bars: Array<{ ts?: string; close: number }> = [];
    if (
      Array.isArray(first) &&
      typeof first[0] === 'string' &&
      first[0].toLowerCase().includes('time')
    ) {
      const header = first.map((h) => String(h).toLowerCase());
      const tsIdx = header.findIndex((h) => h.includes('time'));
      const closeIdx = header.findIndex((h) => h === 'close' || h.includes('close'));
      if (closeIdx < 0) return null;
      for (const r of rows.slice(1)) {
        if (!Array.isArray(r)) continue;
        const close = Number(r[closeIdx]);
        if (Number.isFinite(close) && close > 0) {
          bars.push({ ts: tsIdx >= 0 ? String(r[tsIdx]) : undefined, close });
        }
      }
    } else {
      for (const r of rows) {
        if (Array.isArray(r) && r.length >= 5) {
          const close = Number(r[4]);
          if (Number.isFinite(close) && close > 0) {
            bars.push({ ts: String(r[0]), close });
          }
        } else if (r && typeof r === 'object') {
          const obj = r as Record<string, unknown>;
          const close = Number(obj.Close ?? obj.close);
          const ts = obj.Timestamp ?? obj.timestamp;
          if (Number.isFinite(close) && close > 0) {
            bars.push({ ts: ts ? String(ts) : undefined, close });
          }
        }
      }
    }
    if (bars.length === 0) return null;
    bars.sort((a, b) => (a.ts || '').localeCompare(b.ts || ''));
    const latest = bars[bars.length - 1];
    const prev = bars.length >= 2 ? bars[bars.length - 2] : undefined;
    return {
      close: latest.close,
      prevClose: prev?.close,
      timestamp: latest.ts ? latest.ts.slice(0, 10) : undefined,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function loadTrueDataMarketOverview(
  user: string,
  password: string
): Promise<MarketOverviewPayload | null> {
  if (
    marketCache &&
    marketCache.payload.provider === 'truedata' &&
    Date.now() - marketCache.fetchedAt < TRUEDATA_CACHE_TTL_MS
  ) {
    return marketCache.payload;
  }

  const token = await getTrueDataToken(user, password);
  const refs = buildBaseMarketReferences();
  const niftySymbol = (process.env.TRUEDATA_NIFTY_SYMBOL || 'NIFTY 50').trim();
  const sensexSymbol = (process.env.TRUEDATA_SENSEX_SYMBOL || 'SENSEX').trim();
  const goldSymbol = (process.env.TRUEDATA_GOLD_SYMBOL || 'GOLD-I').trim();

  let successCount = 0;

  const applyBar = (
    base: MarketReference,
    bar: { close: number; prevClose?: number; timestamp?: string } | null,
    unit: 'points' | 'inr',
    label: string
  ): MarketReference => {
    if (!bar) return base;
    successCount++;
    const change = bar.prevClose !== undefined ? bar.close - bar.prevClose : undefined;
    const pct =
      change !== undefined && bar.prevClose && bar.prevClose > 0
        ? `${change >= 0 ? '+' : ''}${((change / bar.prevClose) * 100).toFixed(2)}%`
        : undefined;
    return {
      ...base,
      displayValue: unit === 'inr' ? formatRupees(bar.close) : formatPoints(bar.close),
      change,
      changeDisplay:
        change !== undefined
          ? unit === 'inr'
            ? `${change >= 0 ? '+' : '-'}${formatRupees(change)}`
            : `${change >= 0 ? '+' : '-'}${formatPoints(change)}`
          : undefined,
      changePercent: pct,
      asOfDate: bar.timestamp,
      sourceLabel: label,
      isProxy: false,
    };
  };

  const niftyBar = await fetchTrueDataEodSnapshot(niftySymbol, token);
  refs[0] = applyBar(refs[0], niftyBar, 'points', `TrueData · ${niftySymbol} (EOD)`);

  await sleep(300);
  const sensexBar = await fetchTrueDataEodSnapshot(sensexSymbol, token);
  refs[1] = applyBar(refs[1], sensexBar, 'points', `TrueData · ${sensexSymbol} (EOD)`);

  await sleep(300);
  const goldBar = await fetchTrueDataEodSnapshot(goldSymbol, token);
  refs[2] = applyBar(refs[2], goldBar, 'inr', `TrueData · MCX ${goldSymbol} (per 10g, EOD)`);

  if (successCount === 0) return null;

  const payload: MarketOverviewPayload = {
    feedConfigured: true,
    provider: 'truedata',
    asOf: new Date().toISOString(),
    status: successCount === 3 ? 'live_delayed' : 'partial',
    message:
      'Authorised Indian market data via TrueData (cached 5 min). Nifty 50 and Sensex show official exchange index levels; Gold shows MCX continuous futures per 10g in INR.',
    references: refs,
  };
  marketCache = { fetchedAt: Date.now(), payload };
  return payload;
}

async function fetchUsdToInrRate(): Promise<{ rate: number; date: string } | null> {
  try {
    const raw = (await fetchJsonWithTimeout(
      'https://api.frankfurter.dev/v1/latest?base=USD&symbols=INR',
      6000
    )) as { date?: string; rates?: { INR?: number } };
    const rate = Number(raw?.rates?.INR);
    if (Number.isFinite(rate) && rate > 0) {
      return { rate, date: raw.date || '' };
    }
    return null;
  } catch {
    return null;
  }
}

async function fetchAlphaVantageQuote(
  symbol: string,
  apiKey: string
): Promise<{
  price?: number;
  change?: number;
  changePercent?: string;
  latestDay?: string;
  rateLimited?: boolean;
}> {
  const url = `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${encodeURIComponent(
    symbol
  )}&apikey=${encodeURIComponent(apiKey)}`;
  const raw = (await fetchJsonWithTimeout(url, 8000)) as Record<string, unknown>;
  if (raw.Note || raw.Information) return { rateLimited: true };
  const q = raw['Global Quote'] as Record<string, string> | undefined;
  if (!q || !q['05. price']) {
    return {};
  }
  const price = Number(q['05. price']);
  const change = Number(q['09. change']);
  const rawPct = q['10. change percent'];
  const parsedPct = rawPct ? Number(rawPct.replace('%', '').trim()) : NaN;
  return {
    price: Number.isFinite(price) ? price : undefined,
    change: Number.isFinite(change) ? change : undefined,
    changePercent: Number.isFinite(parsedPct)
      ? `${parsedPct >= 0 ? '+' : ''}${parsedPct.toFixed(2)}%`
      : rawPct || undefined,
    latestDay: q['07. latest trading day'] || undefined,
  };
}

function applyProxyQuote(
  base: MarketReference,
  q: { price?: number; change?: number; changePercent?: string; latestDay?: string },
  labelPrefix: string,
  fx: { rate: number; date: string } | null
): MarketReference {
  if (q.price === undefined) return base;
  if (fx) {
    const priceInr = q.price * fx.rate;
    const changeInr = q.change !== undefined ? q.change * fx.rate : undefined;
    return {
      ...base,
      displayValue: formatRupees(priceInr),
      change: changeInr,
      changeDisplay:
        changeInr !== undefined
          ? `${changeInr >= 0 ? '+' : '-'}${formatRupees(changeInr)}`
          : undefined,
      changePercent: q.changePercent,
      asOfDate: q.latestDay,
      sourceLabel: `${labelPrefix} (₹ equiv., delayed)`,
      isProxy: true,
    };
  }
  return {
    ...base,
    displayValue: `$${q.price.toFixed(2)}`,
    change: q.change,
    changeDisplay:
      q.change !== undefined
        ? `${q.change >= 0 ? '+' : '-'}$${Math.abs(q.change).toFixed(2)}`
        : undefined,
    changePercent: q.changePercent,
    asOfDate: q.latestDay,
    sourceLabel: `${labelPrefix} (delayed USD)`,
    isProxy: true,
  };
}

async function loadMarketOverview(): Promise<MarketOverviewPayload> {
  const tdUser = (process.env.TRUEDATA_USER || '').trim();
  const tdPass = (process.env.TRUEDATA_PASSWORD || '').trim();
  if (
    tdUser &&
    tdPass &&
    tdUser !== 'MY_TRUEDATA_USER' &&
    tdPass !== 'MY_TRUEDATA_PASSWORD'
  ) {
    if (!trueDataAuthFailure || Date.now() >= trueDataAuthFailure.until) {
      try {
        const tdPayload = await loadTrueDataMarketOverview(tdUser, tdPass);
        if (tdPayload) return tdPayload;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.warn('TrueData market overview unavailable, using fallback:', msg);
        if (marketCache && marketCache.payload.provider === 'truedata') {
          return {
            ...marketCache.payload,
            message: 'Showing last cached TrueData market snapshot while reconnecting to TrueData.',
          };
        }
      }
    }
  }

  const apiKey = (process.env.ALPHAVANTAGE_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_ALPHAVANTAGE_API_KEY') {
    return {
      feedConfigured: false,
      provider: 'none',
      asOf: new Date().toISOString(),
      status: 'delayed_or_unconfigured',
      message:
        'Add TRUEDATA_USER and TRUEDATA_PASSWORD in environment variables for authorised NSE Nifty 50, BSE Sensex, and MCX Gold data (or ALPHAVANTAGE_API_KEY as a delayed proxy fallback). Mutual Funds Dekho never displays fabricated index prices.',
      references: buildBaseMarketReferences(),
    };
  }

  if (
    marketCache &&
    marketCache.payload.provider === 'alphavantage' &&
    Date.now() - marketCache.fetchedAt < MARKET_CACHE_TTL_MS
  ) {
    return marketCache.payload;
  }

  const refs = buildBaseMarketReferences();
  let hitRateLimit = false;
  let successCount = 0;
  const fx = await fetchUsdToInrRate();

  try {
    const gld = await fetchAlphaVantageQuote('GLD', apiKey);
    if (gld.rateLimited) hitRateLimit = true;
    if (gld.price !== undefined) {
      successCount++;
      refs[2] = applyProxyQuote(refs[2], gld, 'GLD · Gold ETF proxy', fx);
    }

    await sleep(1150);

    const indy = await fetchAlphaVantageQuote('INDY', apiKey);
    if (indy.rateLimited) hitRateLimit = true;
    if (indy.price !== undefined) {
      successCount++;
      refs[0] = applyProxyQuote(refs[0], indy, 'INDY · India 50 ETF proxy', fx);
    }

    await sleep(1150);

    const inda = await fetchAlphaVantageQuote('INDA', apiKey);
    if (inda.rateLimited) hitRateLimit = true;
    if (inda.price !== undefined) {
      successCount++;
      refs[1] = applyProxyQuote(refs[1], inda, 'INDA · MSCI India ETF proxy', fx);
    }
  } catch (err) {
    console.error('Alpha Vantage market overview error:', err);
  }

  if (successCount === 0 && marketCache) {
    return {
      ...marketCache.payload,
      status: hitRateLimit ? 'rate_limited' : marketCache.payload.status,
      message: hitRateLimit
        ? 'Showing last cached Alpha Vantage data (API rate limit reached). Official exchange links remain available below.'
        : marketCache.payload.message,
    };
  }

  const fxNote = fx
    ? ` Converted to Indian Rupees (₹) using USD/INR ${fx.rate.toFixed(2)} (Frankfurter ECB reference rate${fx.date ? `, ${fx.date}` : ''}).`
    : '';

  const payload: MarketOverviewPayload = {
    feedConfigured: true,
    provider: 'alphavantage',
    asOf: new Date().toISOString(),
    status:
      successCount === 3
        ? 'live_delayed'
        : hitRateLimit
        ? 'rate_limited'
        : successCount > 0
        ? 'partial'
        : 'delayed_or_unconfigured',
    message:
      successCount > 0
        ? trueDataAuthFailure && Date.now() < trueDataAuthFailure.until
          ? `Showing Alpha Vantage INR proxy fallback because TrueData authentication failed (check TRUEDATA_USER, TRUEDATA_PASSWORD, and active subscription). Nifty 50 (INDY), Sensex (INDA), and Gold (GLD) reflect ETF proxy unit prices rather than raw exchange index points or 10g domestic bullion rates.${fxNote} Official Indian portals remain linked below.`
          : `Showing Alpha Vantage INR proxy fallback until TRUEDATA_USER & TRUEDATA_PASSWORD are added. Nifty 50 (INDY), Sensex (INDA), and Gold (GLD) reflect ETF proxy unit prices rather than raw exchange index points or 10g domestic bullion rates.${fxNote} Official Indian portals remain linked below.`
        : hitRateLimit
        ? 'Alpha Vantage rate limit reached for this key (free tier allows 25 requests/day). Official NSE, BSE, and IBJA portals remain linked below.'
        : 'Market quotes unavailable right now. Add TRUEDATA_USER and TRUEDATA_PASSWORD or check the official portals below.',
    references: refs,
  };

  if (successCount > 0) {
    marketCache = { fetchedAt: Date.now(), payload };
  }
  return payload;
}

export default async function handler(req: NodeReq, res: NodeRes): Promise<void> {
  if (req.method !== 'GET') {
    methodNotAllowed(res, 'GET');
    return;
  }

  try {
    if (!marketInflight) {
      marketInflight = loadMarketOverview().finally(() => {
        marketInflight = null;
      });
    }
    const payload = await marketInflight;
    sendJson(res, 200, payload);
  } catch (err) {
    console.error('Market overview route error:', err);
    sendJson(res, 502, {
      feedConfigured: false,
      asOf: new Date().toISOString(),
      status: 'delayed_or_unconfigured',
      message: 'Market feed is temporarily unavailable. Check official NSE, BSE, and IBJA portals below.',
      references: buildBaseMarketReferences(),
    });
  }
}
