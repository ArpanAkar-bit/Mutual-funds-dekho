import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  GitCompareArrows,
  Info,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import {
  CURATED_SCHEMES,
  RESEARCH_FEATURES,
  CuratedSchemeMeta,
} from '../data/siteData';
import { formatINR, formatPercent } from '../utils/financialMath';
import { storage, WatchlistItem } from '../utils/storage';
import { useToast } from '../components/ToastContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { NetworkBackdrop } from '../components/NetworkBackdrop';

export interface LiveSchemePayload {
  available: boolean;
  source?: string;
  fetchedAt?: string;
  meta?: {
    schemeCode: number;
    schemeName: string;
    fundHouse: string;
    schemeCategory: string;
    schemeType: string;
  };
  latestNav?: number;
  latestNavDate?: string;
  returns?: {
    y1: number | null;
    y3: number | null;
    y5: number | null;
    y10: number | null;
  };
  risk?: {
    annualizedStdDev: number | null;
    sharpeRatio: number | null;
    maxDrawdown: number | null;
  };
  sip3Y?: { invested: number; currentValue: number; xirr: number | null } | null;
  sip5Y?: { invested: number; currentValue: number; xirr: number | null } | null;
  swp3Y?: { withdrawn: number; endingValue: number; netGain: number } | null;
  rolling1Y?: Array<{ date: string; rollingReturn: number }>;
  rolling3Y?: Array<{ date: string; rollingReturn: number }>;
  navHistory?: Array<{ date: string; nav: number }>;
  error?: string;
}

const COMPARE_COLORS = ['#092D55', '#08B4D2', '#D99B26', '#0077A3', '#475569'];

export function ResearchPage() {
  const { moduleSlug } = useParams<{ moduleSlug?: string }>();
  const navigate = useNavigate();
  const { notify } = useToast();

  const activeFeature =
    RESEARCH_FEATURES.find((f) => f.slug === moduleSlug) ?? RESEARCH_FEATURES[0];

  usePageMeta(
    activeFeature.title,
    'Screen mutual fund schemes using real public AMFI NAV data, compare up to 5 funds side-by-side, inspect SIP, SWP, and rolling returns.'
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [liveSearchResults, setLiveSearchResults] = useState<
    Array<{ schemeCode: number; schemeName: string }>
  >([]);
  const [searchingAmfi, setSearchingAmfi] = useState(false);

  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [amcFilter, setAmcFilter] = useState<string>('All');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'name' | 'y1' | 'y3' | 'y5' | 'sharpe' | 'sip3Y'>('y3');
  const [rollingWindow, setRollingWindow] = useState<'1Y' | '3Y'>('3Y');

  const [schemeData, setSchemeData] = useState<Record<number, LiveSchemePayload>>({});
  const [loadingCodes, setLoadingCodes] = useState<Record<number, boolean>>({});
  const [feedUnavailable, setFeedUnavailable] = useState<string | null>(null);

  const [compareCodes, setCompareCodes] = useState<number[]>([122639, 120716]);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>(() => storage.getWatchlist());

  const fetchScheme = async (code: number) => {
    setLoadingCodes((prev) => ({ ...prev, [code]: true }));
    try {
      const res = await fetch(`/api/mf/scheme/${code}`);
      const json = (await res.json()) as LiveSchemePayload;
      setSchemeData((prev) => ({ ...prev, [code]: json }));
      if (!json.available) {
        setFeedUnavailable(json.error || 'Public AMFI NAV feed could not be reached.');
      } else {
        setFeedUnavailable(null);
      }
    } catch {
      setSchemeData((prev) => ({
        ...prev,
        [code]: { available: false, error: 'Network error fetching public AMFI NAV data.' },
      }));
      setFeedUnavailable('Network error contacting /api/mf/scheme endpoint.');
    } finally {
      setLoadingCodes((prev) => ({ ...prev, [code]: false }));
    }
  };

  useEffect(() => {
    // Load curated AMFI schemes on mount (staggered gracefully)
    const toLoad = CURATED_SCHEMES.filter((s) => !schemeData[s.schemeCode]);
    toLoad.forEach((s) => {
      void fetchScheme(s.schemeCode);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAmfiSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim().length < 2) return;
    setSearchingAmfi(true);
    try {
      const res = await fetch(`/api/mf/search?q=${encodeURIComponent(searchQuery.trim())}`);
      const json = await res.json();
      if (json.available) {
        setLiveSearchResults(json.results || []);
        if ((json.results || []).length === 0) {
          notify('No matching schemes found in AMFI registry.', 'info');
        }
      } else {
        notify(json.error || 'AMFI search feed unavailable.', 'error');
      }
    } catch {
      notify('Unable to reach AMFI search service.', 'error');
    } finally {
      setSearchingAmfi(false);
    }
  };

  const toggleCompare = (code: number) => {
    setCompareCodes((prev) => {
      if (prev.includes(code)) return prev.filter((c) => c !== code);
      if (prev.length >= 5) {
        notify('You can compare up to 5 mutual fund schemes side by side.', 'info');
        return prev;
      }
      if (!schemeData[code]) {
        void fetchScheme(code);
      }
      return [...prev, code];
    });
  };

  const toggleWatchlist = (scheme: CuratedSchemeMeta) => {
    const exists = watchlist.some((w) => w.schemeCode === scheme.schemeCode);
    const next = exists
      ? watchlist.filter((w) => w.schemeCode !== scheme.schemeCode)
      : [
          {
            schemeCode: scheme.schemeCode,
            name: scheme.name,
            category: scheme.category,
            addedAt: new Date().toISOString(),
          },
          ...watchlist,
        ];
    setWatchlist(next);
    storage.setWatchlist(next);
    notify(exists ? 'Removed from Watchlist' : 'Added to Watchlist');
  };

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(CURATED_SCHEMES.map((s) => s.category)))],
    []
  );
  const amcs = useMemo(
    () => ['All', ...Array.from(new Set(CURATED_SCHEMES.map((s) => s.amc)))],
    []
  );

  const filteredSchemes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = CURATED_SCHEMES.filter((s) => {
      if (categoryFilter !== 'All' && s.category !== categoryFilter) return false;
      if (amcFilter !== 'All' && s.amc !== amcFilter) return false;
      if (typeFilter !== 'All' && s.investmentType !== typeFilter) return false;
      if (q && !s.name.toLowerCase().includes(q) && !s.amc.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const da = schemeData[a.schemeCode];
      const db = schemeData[b.schemeCode];
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'y1') return (db?.returns?.y1 ?? -999) - (da?.returns?.y1 ?? -999);
      if (sortBy === 'y3') return (db?.returns?.y3 ?? -999) - (da?.returns?.y3 ?? -999);
      if (sortBy === 'y5') return (db?.returns?.y5 ?? -999) - (da?.returns?.y5 ?? -999);
      if (sortBy === 'sharpe')
        return (db?.risk?.sharpeRatio ?? -999) - (da?.risk?.sharpeRatio ?? -999);
      if (sortBy === 'sip3Y')
        return (db?.sip3Y?.xirr ?? -999) - (da?.sip3Y?.xirr ?? -999);
      return 0;
    });
  }, [categoryFilter, amcFilter, typeFilter, searchQuery, sortBy, schemeData]);

  // Normalized indexed-to-100 comparison chart
  const comparisonChartData = useMemo(() => {
    const activeCodes = compareCodes.filter(
      (c) => schemeData[c]?.available && (schemeData[c].navHistory?.length ?? 0) > 1
    );
    if (activeCodes.length === 0) return [];

    const dateMaps: Record<number, Map<string, number>> = {};
    const allDatesSet = new Set<string>();
    activeCodes.forEach((c) => {
      const map = new Map<string, number>();
      schemeData[c].navHistory?.forEach((pt) => {
        const key = pt.date.slice(0, 7);
        map.set(key, pt.nav);
        allDatesSet.add(key);
      });
      dateMaps[c] = map;
    });

    const sortedMonths = Array.from(allDatesSet).sort();
    const baseNav: Record<number, number> = {};
    activeCodes.forEach((c) => {
      for (const m of sortedMonths) {
        const val = dateMaps[c].get(m);
        if (val !== undefined) {
          baseNav[c] = val;
          break;
        }
      }
    });

    return sortedMonths.map((month) => {
      const row: Record<string, string | number> = { date: month };
      activeCodes.forEach((c) => {
        const val = dateMaps[c].get(month);
        if (val !== undefined && baseNav[c]) {
          row[`s_${c}`] = Number(((val / baseNav[c]) * 100).toFixed(1));
        }
      });
      return row;
    });
  }, [compareCodes, schemeData]);

  // Rolling returns chart data for selected comparison/first scheme
  const rollingChartData = useMemo(() => {
    const activeCodes = compareCodes.filter((c) => schemeData[c]?.available);
    if (activeCodes.length === 0) return [];
    const monthSet = new Set<string>();
    const maps: Record<number, Map<string, number>> = {};
    activeCodes.forEach((c) => {
      const series =
        rollingWindow === '1Y' ? schemeData[c].rolling1Y : schemeData[c].rolling3Y;
      const m = new Map<string, number>();
      series?.forEach((pt) => {
        m.set(pt.date, pt.rollingReturn);
        monthSet.add(pt.date);
      });
      maps[c] = m;
    });
    return Array.from(monthSet)
      .sort()
      .map((date) => {
        const row: Record<string, string | number> = { date };
        activeCodes.forEach((c) => {
          const val = maps[c].get(date);
          if (val !== undefined) row[`s_${c}`] = val;
        });
        return row;
      });
  }, [compareCodes, schemeData, rollingWindow]);

  const getSchemeLabel = (code: number) => {
    const curated = CURATED_SCHEMES.find((s) => s.schemeCode === code);
    if (curated) return curated.name.split(' - ')[0];
    return schemeData[code]?.meta?.schemeName?.split(' - ')[0] || `Scheme ${code}`;
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-10 md:py-12">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl mfd-surface-navy-3d text-white mb-8">
        <div className="h-1 w-full bg-[#08B4D2]" aria-hidden="true" />
        <NetworkBackdrop density="low" interactive={false} />
        <div className="relative z-10 p-6 md:p-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-[#7DDDF4] tracking-wide mb-2">
              MF Research Terminal · Source: Public AMFI NAV Registry (api.mfapi.in)
            </div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
              {activeFeature.title}
            </h1>
            <p className="mt-2 text-sm md:text-base text-slate-300 max-w-3xl leading-relaxed">
              {activeFeature.description}
            </p>
          </div>
          <button
            type="button"
            onClick={() => CURATED_SCHEMES.forEach((s) => void fetchScheme(s.schemeCode))}
            className="mfd-btn-ghost-dark inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium shrink-0 self-start cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh NAV Data</span>
          </button>
        </div>
      </div>

      {/* Research Module Tabs (preserving all 6 exact names) */}
      <div className="flex overflow-x-auto md:flex-wrap mfd-scroll gap-1.5 p-1.5 bg-white border border-[#DCEBF0] rounded-xl mb-6">
        {RESEARCH_FEATURES.map((feat) => {
          const active = feat.id === activeFeature.id;
          return (
            <button
              key={feat.id}
              type="button"
              onClick={() => navigate(`/mf-research/${feat.slug}`)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#073B82] text-white'
                  : 'text-[#536579] hover:text-[#092D55] hover:bg-[#E4F3F8]'
              }`}
            >
              {feat.title}
            </button>
          );
        })}
      </div>

      {/* Methodology Note */}
      <div className="flex items-start gap-3 p-4 rounded-xl bg-white border border-[#DCEBF0] mb-6 text-xs md:text-sm text-[#536579] leading-relaxed">
        <Info className="w-4 h-4 text-[#0077A3] shrink-0 mt-0.5" />
        <div>
          <strong className="text-[#092D55]">Methodology:</strong> {activeFeature.methodology}{' '}
          Metrics not supplied by the public AMFI NAV feed (such as live AUM, Expense Ratio, or Fund Manager names) are intentionally omitted rather than fabricated.
        </div>
      </div>

      {/* Feed Unavailable Honest Notice */}
      {feedUnavailable && (
        <div className="mb-6 p-4 rounded-xl bg-[#FFFBEB] border border-[#D99B26]/60 text-sm text-[#092D55]">
          <div className="font-semibold">Live AMFI Public NAV Feed Notice</div>
          <p className="mt-1 text-xs md:text-sm text-[#536579]">
            {feedUnavailable} No mock NAVs or simulated performance figures are substituted. You can still inspect real AMFI scheme profiles, benchmarks, risk categories, and use our mathematical calculators and Goal Planner offline.
          </p>
        </div>
      )}

      {/* Search & Filters */}
      <div className="bg-white border border-[#DCEBF0] rounded-xl p-4 md:p-5 mb-6 space-y-4">
        <form onSubmit={handleAmfiSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#536579] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search scheme name, AMC, or query the full AMFI registry..."
              aria-label="Search mutual fund schemes"
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#DCEBF0] text-sm text-[#092D55] bg-[#E4F3F8]/60 focus:bg-white focus:border-[#092D55] outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={searchingAmfi}
            className="px-5 py-2.5 rounded-lg bg-[#073B82] text-white text-sm font-semibold hover:bg-[#0A4BA6] disabled:opacity-60 transition-colors whitespace-nowrap"
          >
            {searchingAmfi ? 'Searching...' : 'Search AMFI Registry'}
          </button>
        </form>

        {liveSearchResults.length > 0 && (
          <div className="pt-3 border-t border-[#DCEBF0]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#092D55]">
                AMFI Search Results ({liveSearchResults.length})
              </span>
              <button
                type="button"
                onClick={() => setLiveSearchResults([])}
                className="text-xs text-[#536579] hover:text-[#092D55] inline-flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" /> Clear
              </button>
            </div>
            <div className="max-h-48 overflow-y-auto divide-y divide-[#DCEBF0] border border-[#DCEBF0] rounded-lg">
              {liveSearchResults.map((item) => (
                <div
                  key={item.schemeCode}
                  className="flex items-center justify-between gap-3 px-3 py-2 text-xs md:text-sm hover:bg-[#E4F3F8]"
                >
                  <Link
                    to={`/mf-research/scheme/${item.schemeCode}`}
                    className="text-[#092D55] hover:text-[#0077A3] font-medium truncate"
                  >
                    {item.schemeName}
                  </Link>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleCompare(item.schemeCode)}
                      className="text-xs font-semibold text-[#0077A3] hover:underline whitespace-nowrap"
                    >
                      {compareCodes.includes(item.schemeCode) ? 'In Compare' : '+ Compare'}
                    </button>
                    <Link
                      to={`/mf-research/scheme/${item.schemeCode}`}
                      className="text-xs font-semibold text-[#092D55] hover:underline"
                    >
                      Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          <label className="text-xs text-[#536579]">
            <span className="block mb-1 font-medium">Category</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#DCEBF0] text-sm text-[#092D55] bg-white"
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="text-xs text-[#536579]">
            <span className="block mb-1 font-medium">AMC</span>
            <select
              value={amcFilter}
              onChange={(e) => setAmcFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#DCEBF0] text-sm text-[#092D55] bg-white"
            >
              {amcs.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </label>
          <label className="text-xs text-[#536579]">
            <span className="block mb-1 font-medium">Investment Type</span>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#DCEBF0] text-sm text-[#092D55] bg-white"
            >
              <option value="All">All Types</option>
              <option value="Equity">Equity</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Debt">Debt</option>
            </select>
          </label>
          <label className="text-xs text-[#536579]">
            <span className="block mb-1 font-medium">Sort By</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full px-3 py-2 rounded-lg border border-[#DCEBF0] text-sm text-[#092D55] bg-white"
            >
              <option value="y3">3-Year Return (CAGR)</option>
              <option value="y5">5-Year Return (CAGR)</option>
              <option value="y1">1-Year Return</option>
              <option value="sharpe">Sharpe Ratio (3Y)</option>
              <option value="sip3Y">3Y SIP XIRR</option>
              <option value="name">Scheme Name</option>
            </select>
          </label>
        </div>
      </div>

      {/* Comparison Module Panel */}
      {activeFeature.id === 'comparison' && (
        <div className="bg-white border border-[#DCEBF0] rounded-2xl p-6 mb-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[#092D55]">
                Side-by-Side Comparison ({compareCodes.length} / 5 Schemes)
              </h2>
              <p className="text-xs text-[#536579] mt-0.5">
                Indexed to 100 at the earliest common overlapping month. Select schemes from the table below.
              </p>
            </div>
            {compareCodes.length > 0 && (
              <button
                type="button"
                onClick={() => setCompareCodes([])}
                className="text-xs font-semibold text-[#536579] hover:text-[#092D55]"
              >
                Clear comparison
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {compareCodes.map((code, idx) => (
              <span
                key={code}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#E4F3F8] border border-[#DCEBF0] text-xs font-medium text-[#092D55]"
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: COMPARE_COLORS[idx % COMPARE_COLORS.length] }}
                />
                <span className="truncate max-w-[200px]">{getSchemeLabel(code)}</span>
                <button
                  type="button"
                  aria-label={`Remove ${getSchemeLabel(code)}`}
                  onClick={() => toggleCompare(code)}
                  className="text-[#536579] hover:text-[#092D55]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>

          {comparisonChartData.length > 0 ? (
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={comparisonChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#DCEBF0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#536579' }} minTickGap={30} />
                  <YAxis tick={{ fontSize: 11, fill: '#536579' }} domain={['auto', 'auto']} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #DCEBF0',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  {compareCodes.map((code, idx) => (
                    <Line
                      key={code}
                      type="monotone"
                      dataKey={`s_${code}`}
                      name={getSchemeLabel(code)}
                      stroke={COMPARE_COLORS[idx % COMPARE_COLORS.length]}
                      strokeWidth={2}
                      dot={false}
                      connectNulls
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="py-12 text-center text-sm text-[#536579] bg-[#E4F3F8] rounded-xl">
              {compareCodes.length === 0
                ? 'Click "Compare" on any scheme below to plot side-by-side performance.'
                : 'Waiting for public AMFI NAV history to render normalized comparison chart.'}
            </div>
          )}

          {/* Side-by-side metrics matrix */}
          {compareCodes.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-[#DCEBF0] text-left text-xs text-[#536579]">
                    <th className="py-3 pr-4 font-semibold">Metric</th>
                    {compareCodes.map((c) => (
                      <th key={c} className="py-3 px-3 font-semibold text-right min-w-[140px]">
                        {getSchemeLabel(c)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCEBF0] tabular-nums">
                  {[
                    { label: 'Latest NAV (INR)', fn: (d?: LiveSchemePayload) => (d?.latestNav ? `₹${d.latestNav.toFixed(2)}` : '—') },
                    { label: '1-Year Return', fn: (d?: LiveSchemePayload) => formatPercent(d?.returns?.y1) },
                    { label: '3-Year CAGR', fn: (d?: LiveSchemePayload) => formatPercent(d?.returns?.y3) },
                    { label: '5-Year CAGR', fn: (d?: LiveSchemePayload) => formatPercent(d?.returns?.y5) },
                    { label: '10-Year CAGR', fn: (d?: LiveSchemePayload) => formatPercent(d?.returns?.y10) },
                    { label: 'Annualized Std Dev (3Y)', fn: (d?: LiveSchemePayload) => formatPercent(d?.risk?.annualizedStdDev) },
                    { label: 'Sharpe Ratio (3Y, Rf=6.5%)', fn: (d?: LiveSchemePayload) => (d?.risk?.sharpeRatio !== null && d?.risk?.sharpeRatio !== undefined ? d.risk.sharpeRatio.toFixed(2) : '—') },
                    { label: 'Max Drawdown (3Y)', fn: (d?: LiveSchemePayload) => formatPercent(d?.risk?.maxDrawdown) },
                    { label: '3Y SIP XIRR (₹10k/mo)', fn: (d?: LiveSchemePayload) => formatPercent(d?.sip3Y?.xirr) },
                  ].map((row) => (
                    <tr key={row.label} className="hover:bg-[#E4F3F8]/60">
                      <td className="py-3 pr-4 font-medium text-[#092D55]">{row.label}</td>
                      {compareCodes.map((c) => (
                        <td key={c} className="py-3 px-3 text-right font-mono text-xs md:text-sm text-[#092D55]">
                          {row.fn(schemeData[c])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Rolling Returns Panel */}
      {activeFeature.id === 'rolling-returns' && (
        <div className="bg-white border border-[#DCEBF0] rounded-2xl p-6 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-xl font-bold text-[#092D55]">
                Rolling Returns Analysis ({rollingWindow} Window)
              </h2>
              <p className="text-xs text-[#536579] mt-1">
                Monthly overlapping rolling CAGR across selected schemes. Sensex &amp; Gold benchmark overlays require an authorised index feed.
              </p>
            </div>
            <div className="inline-flex p-1 bg-[#E4F3F8] rounded-lg border border-[#DCEBF0]">
              {(['1Y', '3Y'] as const).map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setRollingWindow(w)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    rollingWindow === w ? 'bg-[#073B82] text-white' : 'text-[#536579] hover:text-[#092D55]'
                  }`}
                >
                  {w} Rolling
                </button>
              ))}
            </div>
          </div>

          {rollingChartData.length > 0 ? (
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={rollingChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#DCEBF0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#536579' }} minTickGap={30} />
                  <YAxis tick={{ fontSize: 11, fill: '#536579' }} unit="%" />
                  <Tooltip
                    formatter={(val: unknown) => `${Number(val).toFixed(2)}%`}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #DCEBF0',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  {compareCodes.map((code, idx) => (
                    <Line
                      key={code}
                      type="monotone"
                      dataKey={`s_${code}`}
                      name={getSchemeLabel(code)}
                      stroke={COMPARE_COLORS[idx % COMPARE_COLORS.length]}
                      strokeWidth={2}
                      dot={false}
                      connectNulls
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="py-12 text-center text-sm text-[#536579] bg-[#E4F3F8] rounded-xl">
              Waiting for overlapping AMFI NAV history to compute rolling return curves.
            </div>
          )}
        </div>
      )}

      {/* Main Responsive Mutual Fund Table */}
      <div className="bg-white border border-[#DCEBF0] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[920px]">
            <thead>
              <tr className="bg-[#E4F3F8] border-b border-[#DCEBF0] text-left text-xs font-semibold text-[#536579]">
                <th className="py-3.5 px-4">Fund Name &amp; Benchmark</th>
                <th className="py-3.5 px-3">Category / Risk</th>
                <th className="py-3.5 px-3 text-right">NAV</th>
                {activeFeature.id === 'top-sip' ? (
                  <>
                    <th className="py-3.5 px-3 text-right">3Y SIP Value (₹10k)</th>
                    <th className="py-3.5 px-3 text-right">3Y SIP XIRR</th>
                    <th className="py-3.5 px-3 text-right">5Y SIP XIRR</th>
                  </>
                ) : activeFeature.id === 'top-swp' ? (
                  <>
                    <th className="py-3.5 px-3 text-right">3Y Withdrawn</th>
                    <th className="py-3.5 px-3 text-right">Ending Corpus</th>
                    <th className="py-3.5 px-3 text-right">Net Gain</th>
                  </>
                ) : (
                  <>
                    <th className="py-3.5 px-3 text-right">1Y</th>
                    <th className="py-3.5 px-3 text-right">3Y CAGR</th>
                    <th className="py-3.5 px-3 text-right">5Y CAGR</th>
                    <th className="py-3.5 px-3 text-right">10Y CAGR</th>
                  </>
                )}
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCEBF0]">
              {filteredSchemes.map((s) => {
                const d = schemeData[s.schemeCode];
                const isLoading = loadingCodes[s.schemeCode];
                const inCompare = compareCodes.includes(s.schemeCode);
                const saved = watchlist.some((w) => w.schemeCode === s.schemeCode);

                return (
                  <tr key={s.schemeCode} className="hover:bg-[#E4F3F8]/60 transition-colors">
                    <td className="py-4 px-4 max-w-[320px]">
                      <Link
                        to={`/mf-research/scheme/${s.schemeCode}`}
                        className="font-semibold text-[#092D55] hover:text-[#0077A3] transition-colors leading-snug block"
                      >
                        {s.name}
                      </Link>
                      <div className="text-xs text-[#536579] mt-1">
                        {s.amc} · Benchmark: {s.benchmark}
                      </div>
                    </td>
                    <td className="py-4 px-3 whitespace-nowrap">
                      <div className="text-xs font-medium text-[#092D55]">{s.category}</div>
                      <div className="text-xs text-[#536579] mt-0.5">{s.riskLevel}</div>
                    </td>
                    <td className="py-4 px-3 text-right font-mono tabular-nums text-xs md:text-sm whitespace-nowrap">
                      {isLoading ? (
                        <span className="text-[#536579]">Loading...</span>
                      ) : d?.available && d.latestNav ? (
                        <div>
                          <div className="font-medium text-[#092D55]">₹{d.latestNav.toFixed(2)}</div>
                          <div className="text-[11px] text-[#536579]">{d.latestNavDate}</div>
                        </div>
                      ) : (
                        <span className="text-[#536579]">—</span>
                      )}
                    </td>

                    {activeFeature.id === 'top-sip' ? (
                      <>
                        <td className="py-4 px-3 text-right font-mono tabular-nums text-xs md:text-sm text-[#092D55]">
                          {d?.sip3Y ? formatINR(d.sip3Y.currentValue) : '—'}
                        </td>
                        <td className="py-4 px-3 text-right font-mono tabular-nums text-xs md:text-sm font-semibold text-[#0077A3]">
                          {formatPercent(d?.sip3Y?.xirr)}
                        </td>
                        <td className="py-4 px-3 text-right font-mono tabular-nums text-xs md:text-sm text-[#092D55]">
                          {formatPercent(d?.sip5Y?.xirr)}
                        </td>
                      </>
                    ) : activeFeature.id === 'top-swp' ? (
                      <>
                        <td className="py-4 px-3 text-right font-mono tabular-nums text-xs md:text-sm text-[#092D55]">
                          {d?.swp3Y ? formatINR(d.swp3Y.withdrawn) : '—'}
                        </td>
                        <td className="py-4 px-3 text-right font-mono tabular-nums text-xs md:text-sm text-[#092D55]">
                          {d?.swp3Y ? formatINR(d.swp3Y.endingValue) : '—'}
                        </td>
                        <td className="py-4 px-3 text-right font-mono tabular-nums text-xs md:text-sm font-semibold text-[#0077A3]">
                          {d?.swp3Y ? formatINR(d.swp3Y.netGain) : '—'}
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="py-4 px-3 text-right font-mono tabular-nums text-xs md:text-sm text-[#092D55]">
                          {formatPercent(d?.returns?.y1)}
                        </td>
                        <td className="py-4 px-3 text-right font-mono tabular-nums text-xs md:text-sm font-semibold text-[#0077A3]">
                          {formatPercent(d?.returns?.y3)}
                        </td>
                        <td className="py-4 px-3 text-right font-mono tabular-nums text-xs md:text-sm text-[#092D55]">
                          {formatPercent(d?.returns?.y5)}
                        </td>
                        <td className="py-4 px-3 text-right font-mono tabular-nums text-xs md:text-sm text-[#092D55]">
                          {formatPercent(d?.returns?.y10)}
                        </td>
                      </>
                    )}

                    <td className="py-4 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleCompare(s.schemeCode)}
                          aria-label={inCompare ? `Remove ${s.name} from compare` : `Compare ${s.name}`}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                            inCompare
                              ? 'bg-[#073B82] text-white border-[#092D55]'
                              : 'bg-white text-[#092D55] border-[#DCEBF0] hover:bg-[#E4F3F8]'
                          }`}
                        >
                          <GitCompareArrows className="w-3.5 h-3.5" />
                          <span>{inCompare ? 'Added' : 'Compare'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleWatchlist(s)}
                          aria-label={saved ? `Remove ${s.name} from watchlist` : `Save ${s.name} to watchlist`}
                          className="p-1.5 rounded-lg border border-[#DCEBF0] hover:bg-[#E4F3F8] text-[#092D55] cursor-pointer"
                        >
                          {saved ? (
                            <BookmarkCheck className="w-4 h-4 text-[#0077A3]" />
                          ) : (
                            <Bookmark className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredSchemes.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-sm text-[#536579]">
                    No curated schemes match your current filters. Try resetting filters or using the AMFI Registry search above.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Compare Bar CTA */}
      {compareCodes.length > 0 && activeFeature.id !== 'comparison' && (
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-[#073B82] text-white">
          <div className="text-sm">
            <strong>{compareCodes.length} scheme{compareCodes.length > 1 ? 's' : ''}</strong> selected for side-by-side comparison.
          </div>
          <Link
            to="/mf-research/comparison"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0077A3] text-white text-sm font-semibold hover:bg-[#006086] transition-colors self-start sm:self-auto"
          >
            <span>Open Comparison View</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* Disclaimer */}
      <p className="mt-8 text-xs text-[#536579] leading-relaxed">
        Past performance may or may not be sustained in the future and does not guarantee future returns. Mutual Fund investments are subject to market risks. Read all scheme related documents carefully. Data retrieved from public AMFI NAV feed (api.mfapi.in) where reachable; metrics like AUM, live Expense Ratio, and Fund Manager names are omitted when unavailable from the public endpoint.
      </p>
    </div>
  );
}
