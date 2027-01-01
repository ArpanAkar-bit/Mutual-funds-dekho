import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { z } from 'zod';
import { GoogleGenAI } from '@google/genai';
import {
  calculateCAGR,
  calculateRiskMetrics,
  calculateXIRR,
  CashFlow,
} from './src/utils/financialMath.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

// Lazy shared Gemini client per @google/genai guidelines
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

// In-memory cache for public AMFI NAV data (30 min TTL)
interface CachedScheme {
  fetchedAt: number;
  payload: unknown;
}
const schemeCache = new Map<string, CachedScheme>();
const CACHE_TTL_MS = 30 * 60 * 1000;

interface RawNavPoint {
  date: string; // DD-MM-YYYY
  nav: string;
}

function parseMfApiDate(dateStr: string): Date {
  const [dd, mm, yyyy] = dateStr.split('-').map(Number);
  return new Date(yyyy, (mm || 1) - 1, dd || 1);
}

function findNavYearsAgo<T extends { date: Date; nav: number }>(
  sortedAsc: T[],
  years: number
): T | null {
  if (sortedAsc.length === 0) return null;
  const latest = sortedAsc[sortedAsc.length - 1].date;
  const targetMs = latest.getTime() - years * 365.25 * 24 * 60 * 60 * 1000;
  if (sortedAsc[0].date.getTime() > targetMs + 20 * 24 * 60 * 60 * 1000) {
    return null;
  }
  let closest = sortedAsc[0];
  let bestDiff = Math.abs(closest.date.getTime() - targetMs);
  for (const pt of sortedAsc) {
    const diff = Math.abs(pt.date.getTime() - targetMs);
    if (diff < bestDiff) {
      bestDiff = diff;
      closest = pt;
    }
  }
  return closest;
}

function computeRollingSeries(
  sortedAsc: Array<{ date: Date; nav: number }>,
  windowYears: number
): Array<{ date: string; rollingReturn: number }> {
  if (sortedAsc.length < 250 * windowYears) return [];
  const msWindow = windowYears * 365.25 * 24 * 60 * 60 * 1000;
  const out: Array<{ date: string; rollingReturn: number }> = [];
  // Sample roughly once per month (every 21 trading rows)
  let startIdx = 0;
  for (let i = 0; i < sortedAsc.length; i += 21) {
    const endPt = sortedAsc[i];
    const targetStartMs = endPt.date.getTime() - msWindow;
    if (sortedAsc[0].date.getTime() > targetStartMs) continue;
    while (startIdx + 1 < i && sortedAsc[startIdx + 1].date.getTime() <= targetStartMs) {
      startIdx++;
    }
    const startPt = sortedAsc[startIdx];
    const cagr = calculateCAGR(startPt.nav, endPt.nav, windowYears);
    if (cagr !== null && Number.isFinite(cagr)) {
      out.push({
        date: endPt.date.toISOString().slice(0, 7),
        rollingReturn: cagr,
      });
    }
  }
  return out;
}

function simulateHistoricalSIP(
  sortedAsc: Array<{ date: Date; nav: number }>,
  years: number,
  monthlyAmount = 10000
): { invested: number; currentValue: number; xirr: number | null } | null {
  if (sortedAsc.length < 180) return null;
  const latest = sortedAsc[sortedAsc.length - 1];
  const startCutoff = new Date(latest.date);
  startCutoff.setFullYear(startCutoff.getFullYear() - years);
  if (sortedAsc[0].date.getTime() > startCutoff.getTime() + 20 * 24 * 60 * 60 * 1000) {
    return null;
  }

  const cashFlows: CashFlow[] = [];
  let units = 0;
  let invested = 0;
  let lastMonthKey = '';

  for (const pt of sortedAsc) {
    if (pt.date < startCutoff) continue;
    const key = `${pt.date.getFullYear()}-${pt.date.getMonth()}`;
    if (key !== lastMonthKey && pt.nav > 0) {
      units += monthlyAmount / pt.nav;
      invested += monthlyAmount;
      cashFlows.push({ amount: -monthlyAmount, date: pt.date });
      lastMonthKey = key;
    }
  }
  if (cashFlows.length < 6) return null;
  const currentValue = units * latest.nav;
  cashFlows.push({ amount: currentValue, date: latest.date });
  return {
    invested: Math.round(invested),
    currentValue: Math.round(currentValue),
    xirr: calculateXIRR(cashFlows),
  };
}

function simulateHistoricalSWP(
  sortedAsc: Array<{ date: Date; nav: number }>,
  years = 3,
  initialCorpus = 1000000,
  monthlyWithdrawal = 6000
): { withdrawn: number; endingValue: number; netGain: number } | null {
  if (sortedAsc.length < 180) return null;
  const latest = sortedAsc[sortedAsc.length - 1];
  const startCutoff = new Date(latest.date);
  startCutoff.setFullYear(startCutoff.getFullYear() - years);
  const startPt = findNavYearsAgo(sortedAsc, years);
  if (!startPt || startPt.nav <= 0) return null;

  let units = initialCorpus / startPt.nav;
  let withdrawn = 0;
  let lastMonthKey = `${startPt.date.getFullYear()}-${startPt.date.getMonth()}`;

  for (const pt of sortedAsc) {
    if (pt.date <= startPt.date || pt.nav <= 0) continue;
    const key = `${pt.date.getFullYear()}-${pt.date.getMonth()}`;
    if (key !== lastMonthKey && units > 0) {
      const unitsToSell = Math.min(units, monthlyWithdrawal / pt.nav);
      units -= unitsToSell;
      withdrawn += unitsToSell * pt.nav;
      lastMonthKey = key;
    }
  }
  const endingValue = units * latest.nav;
  return {
    withdrawn: Math.round(withdrawn),
    endingValue: Math.round(endingValue),
    netGain: Math.round(withdrawn + endingValue - initialCorpus),
  };
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 6500): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // In-memory cache for Market Overview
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

      // Support both [header, ...dataRows] arrays and object rows
      const first = rows[0];
      let bars: Array<{ ts?: string; close: number }> = [];
      if (Array.isArray(first) && typeof first[0] === 'string' && first[0].toLowerCase().includes('time')) {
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
        q.change !== undefined ? `${q.change >= 0 ? '+' : '-'}$${Math.abs(q.change).toFixed(2)}` : undefined,
      changePercent: q.changePercent,
      asOfDate: q.latestDay,
      sourceLabel: `${labelPrefix} (delayed USD)`,
      isProxy: true,
    };
  }

  async function loadMarketOverview(): Promise<MarketOverviewPayload> {
    // 1. Primary authorised Indian market data source: TrueData (NSE Nifty 50, BSE Sensex, MCX Gold)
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
              message:
                'Showing last cached TrueData market snapshot while reconnecting to TrueData.',
            };
          }
        }
      }
    }

    // 2. Fallback: Alpha Vantage INR ETF proxies
    const apiKey = (process.env.ALPHAVANTAGE_API_KEY || '').trim();
    if (!apiKey || apiKey === 'MY_ALPHAVANTAGE_API_KEY') {
      return {
        feedConfigured: false,
        provider: 'none',
        asOf: new Date().toISOString(),
        status: 'delayed_or_unconfigured',
        message:
          'Add TRUEDATA_USER and TRUEDATA_PASSWORD in Settings > Secrets for authorised NSE Nifty 50, BSE Sensex, and MCX Gold data (or ALPHAVANTAGE_API_KEY as a delayed proxy fallback). Mutual Funds Dekho never displays fabricated index prices.',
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
      // 1. Gold ETF proxy (GLD) — Alpha Vantage free tier returns 'Error Message' for XAU/INR
      const gld = await fetchAlphaVantageQuote('GLD', apiKey);
      if (gld.rateLimited) hitRateLimit = true;
      if (gld.price !== undefined) {
        successCount++;
        refs[2] = applyProxyQuote(refs[2], gld, 'GLD · Gold ETF proxy', fx);
      }

      // Space requests >1.1s to respect Alpha Vantage free-tier 1 req/sec limit
      await sleep(1150);

      // 2. India 50 ETF proxy (INDY) — Alpha Vantage does not provide direct NSE spot indices
      const indy = await fetchAlphaVantageQuote('INDY', apiKey);
      if (indy.rateLimited) hitRateLimit = true;
      if (indy.price !== undefined) {
        successCount++;
        refs[0] = applyProxyQuote(refs[0], indy, 'INDY · India 50 ETF proxy', fx);
      }

      await sleep(1150);

      // 3. Broad India ETF proxy (INDA) — Alpha Vantage does not provide direct BSE Sensex spot indices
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
            ? `Showing Alpha Vantage INR proxy fallback because TrueData authentication failed (check TRUEDATA_USER, TRUEDATA_PASSWORD, and active subscription in Settings > Secrets). Nifty 50 (INDY), Sensex (INDA), and Gold (GLD) reflect ETF proxy unit prices rather than raw exchange index points or 10g domestic bullion rates.${fxNote} Official Indian portals remain linked below.`
            : `Showing Alpha Vantage INR proxy fallback until TRUEDATA_USER & TRUEDATA_PASSWORD are added in Settings > Secrets. Nifty 50 (INDY), Sensex (INDA), and Gold (GLD) reflect ETF proxy unit prices rather than raw exchange index points or 10g domestic bullion rates.${fxNote} Official Indian portals remain linked below.`
          : hitRateLimit
          ? 'Alpha Vantage rate limit reached for this key (free tier allows 25 requests/day). Official NSE, BSE, and IBJA portals remain linked below.'
          : 'Market quotes unavailable right now. Add TRUEDATA_USER and TRUEDATA_PASSWORD in Settings > Secrets or check the official portals below.',
      references: refs,
    };

    if (successCount > 0) {
      marketCache = { fetchedAt: Date.now(), payload };
    }
    return payload;
  }

  // 1. Honest Market Overview endpoint — TrueData primary, Alpha Vantage INR fallback
  app.get('/api/market-overview', async (_req, res) => {
    try {
      if (!marketInflight) {
        marketInflight = loadMarketOverview().finally(() => {
          marketInflight = null;
        });
      }
      const payload = await marketInflight;
      res.json(payload);
    } catch (err) {
      console.error('Market overview route error:', err);
      res.status(502).json({
        feedConfigured: false,
        asOf: new Date().toISOString(),
        status: 'delayed_or_unconfigured',
        message: 'Market feed is temporarily unavailable. Check official NSE, BSE, and IBJA portals below.',
        references: buildBaseMarketReferences(),
      });
    }
  });

  // 2. Public AMFI mutual fund search proxy
  app.get('/api/mf/search', async (req, res) => {
    const q = String(req.query.q || '').trim();
    if (q.length < 2) {
      res.json({ available: true, results: [] });
      return;
    }
    try {
      const data = await fetchJsonWithTimeout(
        `https://api.mfapi.in/mf/search?q=${encodeURIComponent(q)}`,
        6500
      );
      const rawList = Array.isArray(data)
        ? (data as Array<{ schemeCode?: number; schemeName?: string }>)
        : [];
      const wantsDirect = /\bdirect\b/i.test(q);
      const filtered = wantsDirect
        ? rawList
        : rawList.filter((item) => !/\bdirect\b/i.test(String(item.schemeName || '')));
      res.json({ available: true, results: filtered.slice(0, 25) });
    } catch (err) {
      res.status(503).json({
        available: false,
        error: 'Unable to reach public AMFI NAV registry (api.mfapi.in) from this network.',
        detail: err instanceof Error ? err.message : 'Unknown error',
      });
    }
  });

  // 3. Public AMFI mutual fund NAV history + analytics endpoint
  app.get('/api/mf/scheme/:code', async (req, res) => {
    const code = String(req.params.code || '').replace(/[^0-9]/g, '');
    if (!code) {
      res.status(400).json({ available: false, error: 'Invalid AMFI scheme code.' });
      return;
    }

    const cached = schemeCache.get(code);
    if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
      res.json(cached.payload);
      return;
    }

    try {
      const raw = (await fetchJsonWithTimeout(
        `https://api.mfapi.in/mf/${code}`,
        8000
      )) as {
        meta?: {
          fund_house?: string;
          scheme_type?: string;
          scheme_category?: string;
          scheme_code?: number;
          scheme_name?: string;
        };
        data?: RawNavPoint[];
        status?: string;
      };

      if (!raw || !Array.isArray(raw.data) || raw.data.length === 0) {
        res.status(404).json({ available: false, error: 'No NAV records found for this scheme.' });
        return;
      }

      const sortedAsc = raw.data
        .map((pt) => ({
          date: parseMfApiDate(pt.date),
          dateLabel: pt.date,
          nav: parseFloat(pt.nav),
        }))
        .filter((pt) => Number.isFinite(pt.nav) && pt.nav > 0)
        .sort((a, b) => a.date.getTime() - b.date.getTime());

      if (sortedAsc.length < 2) {
        res.status(404).json({ available: false, error: 'Insufficient NAV history.' });
        return;
      }

      const latest = sortedAsc[sortedAsc.length - 1];
      const y1Pt = findNavYearsAgo(sortedAsc, 1);
      const y3Pt = findNavYearsAgo(sortedAsc, 3);
      const y5Pt = findNavYearsAgo(sortedAsc, 5);
      const y10Pt = findNavYearsAgo(sortedAsc, 10);

      // Risk metrics computed over trailing 3Y (or full available if shorter)
      const riskStart = y3Pt ? sortedAsc.indexOf(y3Pt) : 0;
      const riskSlice = sortedAsc.slice(riskStart).map((p) => p.nav);
      const risk = calculateRiskMetrics(riskSlice, 6.5, 252);

      // Downsample NAV history for clean charting (last ~5Y, max ~180 points)
      const fiveYearsBackMs = latest.date.getTime() - 5 * 365.25 * 24 * 60 * 60 * 1000;
      const chartSource = sortedAsc.filter((p) => p.date.getTime() >= fiveYearsBackMs);
      const step = Math.max(1, Math.floor(chartSource.length / 150));
      const navHistory = chartSource
        .filter((_, idx) => idx % step === 0 || idx === chartSource.length - 1)
        .map((p) => ({
          date: p.date.toISOString().slice(0, 10),
          nav: Number(p.nav.toFixed(2)),
        }));

      const payload = {
        available: true,
        source: 'AMFI Public NAV Feed via api.mfapi.in',
        fetchedAt: new Date().toISOString(),
        meta: {
          schemeCode: raw.meta?.scheme_code ?? Number(code),
          schemeName: raw.meta?.scheme_name ?? `Scheme ${code}`,
          fundHouse: raw.meta?.fund_house ?? '—',
          schemeCategory: raw.meta?.scheme_category ?? '—',
          schemeType: raw.meta?.scheme_type ?? '—',
        },
        latestNav: Number(latest.nav.toFixed(4)),
        latestNavDate: latest.dateLabel,
        inceptionDate: sortedAsc[0].dateLabel,
        returns: {
          y1: y1Pt ? calculateCAGR(y1Pt.nav, latest.nav, 1) : null,
          y3: y3Pt ? calculateCAGR(y3Pt.nav, latest.nav, 3) : null,
          y5: y5Pt ? calculateCAGR(y5Pt.nav, latest.nav, 5) : null,
          y10: y10Pt ? calculateCAGR(y10Pt.nav, latest.nav, 10) : null,
        },
        risk,
        sip3Y: simulateHistoricalSIP(sortedAsc, 3, 10000),
        sip5Y: simulateHistoricalSIP(sortedAsc, 5, 10000),
        swp3Y: simulateHistoricalSWP(sortedAsc, 3, 1000000, 6000),
        rolling1Y: computeRollingSeries(sortedAsc, 1).slice(-60),
        rolling3Y: computeRollingSeries(sortedAsc, 3).slice(-60),
        navHistory,
      };

      schemeCache.set(code, { fetchedAt: Date.now(), payload });
      res.json(payload);
    } catch (err) {
      res.status(503).json({
        available: false,
        error: 'Public AMFI NAV feed (api.mfapi.in) is temporarily unreachable.',
        detail: err instanceof Error ? err.message : 'Network error',
      });
    }
  });

  // 4. DEKHO AI — Financial Education Assistant (strictly educational, server-side Gemini)
  const chatSchema = z.object({
    question: z.string().trim().min(2).max(1200),
    history: z
      .array(
        z.object({
          role: z.enum(['user', 'assistant']),
          text: z.string().max(4000),
        })
      )
      .max(12)
      .optional(),
  });

  app.post('/api/dekho-ai', async (req, res) => {
    const parsed = chatSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter a valid financial education question.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'DEKHO AI is waiting for GEMINI_API_KEY configuration in Settings > Secrets. Please configure the server key to enable live AI explanations.',
      });
      return;
    }

    const systemInstruction = `You are "DEKHO AI — Your Financial Learning Companion" on Mutual Funds Dekho (operated by The Stotram Moneymart, an AMFI-Registered Mutual Fund & SIF Distributor, ARN-347083).

STRICT REGULATORY & SAFETY RULES:
1. Provide ONLY general financial education and investor literacy concepts for Indian mutual fund and personal finance learners.
2. NEVER invent, guess, or fabricate live NAV values, stock prices, Nifty/Sensex/Gold levels, or specific scheme return figures.
3. NEVER provide personalized investment advice, buy/sell/hold calls, or recommend specific mutual fund schemes or stocks. Always respect the boundary between an AMFI-registered distributor (education & execution) and a SEBI-registered Investment Adviser (RIA).
4. Use clear, concise, beginner-friendly English with Indian context (INR, SIP, SWP, STP, XIRR, CAGR, Expense Ratio, ELSS, NPS, SGB, AMFI, SEBI). Aim for crisp, well-structured answers under 180 words unless the user asks for deeper detail.
5. Output clean plain text with short paragraphs and "• " bullets where helpful — do not use raw markdown syntax like **bold** or ## headings. End with a single short line noting the concept source (e.g., "Source concept: AMFI Investor Education — educational only, not personalised investment advice.").`;

    try {
      const historyInput = (parsed.data.history || []).map((m) =>
        m.role === 'user'
          ? { type: 'user_input' as const, content: [{ type: 'text' as const, text: m.text }] }
          : { type: 'model_output' as const, content: [{ type: 'text' as const, text: m.text }] }
      );

      const inputPayload =
        historyInput.length > 0
          ? [
              ...historyInput,
              { type: 'user_input' as const, content: [{ type: 'text' as const, text: parsed.data.question }] },
            ]
          : parsed.data.question;

      const stream = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: inputPayload,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'minimal' },
        stream: true,
        store: false,
      });

      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');
      res.flushHeaders();

      let closed = false;
      res.on('close', () => {
        closed = true;
      });

      let emittedAny = false;
      for await (const event of stream) {
        if (closed) break;
        if (event.event_type === 'step.delta' && event.delta.type === 'text' && event.delta.text) {
          emittedAny = true;
          res.write(`data: ${JSON.stringify({ delta: event.delta.text })}\n\n`);
        }
      }

      if (!closed) {
        if (!emittedAny) {
          res.write(
            `event: error\ndata: ${JSON.stringify({ error: 'Received an empty response from DEKHO AI. Please retry.' })}\n\n`
          );
        } else {
          res.write(`event: done\ndata: ${JSON.stringify({ done: true })}\n\n`);
        }
        res.end();
      }
    } catch (err) {
      console.error('DEKHO AI error:', err);
      const errMsg =
        'Unable to generate an answer from DEKHO AI right now. Verify GEMINI_API_KEY in Settings > Secrets or try again shortly.';
      if (!res.headersSent) {
        res.status(502).json({ error: errMsg });
      } else {
        res.write(`event: error\ndata: ${JSON.stringify({ error: errMsg })}\n\n`);
        res.end();
      }
    }
  });

  // 5. Contact, Callback & Appointment submission validation endpoint
  const inquirySchema = z.object({
    type: z.enum(['Appointment', 'Callback', 'Contact', 'Service Inquiry']),
    name: z.string().trim().min(2).max(120),
    email: z.string().trim().email().max(180),
    phone: z.string().trim().min(8).max(20),
    service: z.string().trim().max(120).optional(),
    preferredDate: z.string().trim().max(40).optional(),
    message: z.string().trim().min(5).max(2000),
    consent: z.literal(true),
  });

  app.post('/api/inquiries', (req, res) => {
    const parsed = inquirySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Please complete all required fields and provide data-processing consent.',
        issues: parsed.error.issues,
      });
      return;
    }

    const referenceId = `MFD-${Date.now().toString(36).toUpperCase()}`;
    res.json({
      success: true,
      referenceId,
      receivedAt: new Date().toISOString(),
      mode: 'prototype_validated',
      message:
        'Your request has been validated and logged in your local browser session. To connect directly with The Stotram Moneymart right away, call +91 9887987749 or email thestotrammoneymart@gmail.com.',
    });
  });

  const httpServer = http.createServer(app);

  // Vite dev middleware or production static serving
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        host: '0.0.0.0',
        port: PORT,
        ws: {
          server: httpServer,
        },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Mutual Funds Dekho server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
