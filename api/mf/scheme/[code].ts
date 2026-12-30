import {
  calculateCAGR,
  calculateRiskMetrics,
  calculateXIRR,
  type CashFlow,
} from '../../../src/utils/financialMath.js';
import {
  fetchJsonWithTimeout,
  getQueryParam,
  methodNotAllowed,
  sendJson,
  type NodeReq,
  type NodeRes,
} from '../../_utils/http.js';

interface CachedScheme {
  fetchedAt: number;
  payload: unknown;
}

interface RawNavPoint {
  date: string; // DD-MM-YYYY
  nav: string;
}

const schemeCache = new Map<string, CachedScheme>();
const CACHE_TTL_MS = 30 * 60 * 1000;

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

function extractSchemeCode(req: NodeReq): string {
  const fromQuery = getQueryParam(req, 'code');
  if (fromQuery) return fromQuery.replace(/[^0-9]/g, '');

  try {
    const url = new URL(req.url || '/', 'http://localhost');
    const segments = url.pathname.split('/').filter(Boolean);
    const last = segments[segments.length - 1] ?? '';
    return last.replace(/[^0-9]/g, '');
  } catch {
    return '';
  }
}

export default async function handler(req: NodeReq, res: NodeRes): Promise<void> {
  if (req.method !== 'GET') {
    methodNotAllowed(res, 'GET');
    return;
  }

  const code = extractSchemeCode(req);
  if (!code) {
    sendJson(res, 400, { available: false, error: 'Invalid AMFI scheme code.' });
    return;
  }

  const cached = schemeCache.get(code);
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    sendJson(res, 200, cached.payload);
    return;
  }

  try {
    const raw = (await fetchJsonWithTimeout(`https://api.mfapi.in/mf/${code}`, 8000)) as {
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
      sendJson(res, 404, { available: false, error: 'No NAV records found for this scheme.' });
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
      sendJson(res, 404, { available: false, error: 'Insufficient NAV history.' });
      return;
    }

    const latest = sortedAsc[sortedAsc.length - 1];
    const y1Pt = findNavYearsAgo(sortedAsc, 1);
    const y3Pt = findNavYearsAgo(sortedAsc, 3);
    const y5Pt = findNavYearsAgo(sortedAsc, 5);
    const y10Pt = findNavYearsAgo(sortedAsc, 10);

    const riskStart = y3Pt ? sortedAsc.indexOf(y3Pt) : 0;
    const riskSlice = sortedAsc.slice(riskStart).map((p) => p.nav);
    const risk = calculateRiskMetrics(riskSlice, 6.5, 252);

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
    sendJson(res, 200, payload);
  } catch (err) {
    sendJson(res, 503, {
      available: false,
      error: 'Public AMFI NAV feed (api.mfapi.in) is temporarily unreachable.',
      detail: err instanceof Error ? err.message : 'Network error',
    });
  }
}
