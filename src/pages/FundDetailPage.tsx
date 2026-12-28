import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { ArrowLeft, Bookmark, BookmarkCheck, ShieldAlert } from 'lucide-react';
import { CURATED_SCHEMES } from '../data/siteData';
import { formatINR, formatPercent } from '../utils/financialMath';
import { storage } from '../utils/storage';
import { useToast } from '../components/ToastContext';
import { usePageMeta } from '../hooks/usePageMeta';
import type { LiveSchemePayload } from './ResearchPage';

export function FundDetailPage() {
  const { schemeCode } = useParams<{ schemeCode: string }>();
  const code = Number(schemeCode);
  const curated = CURATED_SCHEMES.find((s) => s.schemeCode === code);
  const { notify } = useToast();

  const [data, setData] = useState<LiveSchemePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [rollingView, setRollingView] = useState<'1Y' | '3Y'>('3Y');
  const [inWatchlist, setInWatchlist] = useState(() =>
    storage.getWatchlist().some((w) => w.schemeCode === code)
  );

  const schemeTitle = data?.meta?.schemeName || curated?.name || `AMFI Scheme ${schemeCode}`;

  usePageMeta(
    schemeTitle,
    `Inspect scheme details, historical NAV chart, trailing CAGR, Sharpe ratio, maximum drawdown, and rolling returns for ${schemeTitle}.`
  );

  useEffect(() => {
    setLoading(true);
    fetch(`/api/mf/scheme/${code}`)
      .then((r) => r.json())
      .then((json: LiveSchemePayload) => setData(json))
      .catch(() =>
        setData({ available: false, error: 'Unable to fetch scheme NAV history from server.' })
      )
      .finally(() => setLoading(false));
  }, [code]);

  const handleToggleWatchlist = () => {
    const list = storage.getWatchlist();
    if (inWatchlist) {
      storage.setWatchlist(list.filter((w) => w.schemeCode !== code));
      setInWatchlist(false);
      notify('Removed from Watchlist');
    } else {
      storage.setWatchlist([
        {
          schemeCode: code,
          name: schemeTitle,
          category: data?.meta?.schemeCategory || curated?.category || 'Mutual Fund',
          addedAt: new Date().toISOString(),
        },
        ...list,
      ]);
      setInWatchlist(true);
      notify('Added to Watchlist');
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-10">
      <Link
        to="/mf-research"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#536579] hover:text-[#092D55] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Research Terminal</span>
      </Link>

      <div className="bg-white border border-[#DCEBF0] rounded-2xl p-6 md:p-8 mb-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div>
            <div className="text-xs text-[#536579] mb-2">
              {data?.meta?.fundHouse || curated?.amc || 'AMFI Scheme'}{' '}
              <span aria-hidden="true">·</span>{' '}
              {data?.meta?.schemeCategory || curated?.category || 'Mutual Fund'}{' '}
              <span aria-hidden="true">·</span> Code {code}
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#092D55]">
              {schemeTitle}
            </h1>
            {curated && (
              <div className="mt-2 text-xs text-[#536579]">
                Benchmark: {curated.benchmark} <span aria-hidden="true">·</span> Riskometer: {curated.riskLevel}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {data?.available && data.latestNav && (
              <div className="text-right">
                <div className="text-xs text-[#536579]">Latest NAV ({data.latestNavDate})</div>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#092D55]">
                  ₹{data.latestNav.toFixed(4)}
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={handleToggleWatchlist}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#DCEBF0] text-sm font-semibold text-[#092D55] hover:bg-[#E4F3F8] cursor-pointer"
            >
              {inWatchlist ? (
                <>
                  <BookmarkCheck className="w-4 h-4 text-[#0077A3]" />
                  <span>Saved</span>
                </>
              ) : (
                <>
                  <Bookmark className="w-4 h-4" />
                  <span>Watchlist</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Trailing returns strip */}
        {!loading && data?.available && (
          <div className="mt-8 pt-6 border-t border-[#DCEBF0] grid grid-cols-2 md:grid-cols-4 gap-6 tabular-nums">
            {[
              { label: '1-Year Return', value: formatPercent(data.returns?.y1) },
              { label: '3-Year CAGR', value: formatPercent(data.returns?.y3) },
              { label: '5-Year CAGR', value: formatPercent(data.returns?.y5) },
              { label: '10-Year CAGR', value: formatPercent(data.returns?.y10) },
            ].map((item) => (
              <div key={item.label}>
                <div className="text-xs text-[#536579]">{item.label}</div>
                <div className="mt-1 text-xl font-bold font-mono text-[#0077A3]">{item.value}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <div className="h-80 rounded-2xl bg-white border border-[#DCEBF0] animate-pulse" />
      ) : !data?.available ? (
        <div className="p-8 rounded-2xl bg-white border border-[#DCEBF0] text-center">
          <ShieldAlert className="w-8 h-8 text-[#D99B26] mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-[#092D55]">
            Public AMFI NAV History Unavailable
          </h2>
          <p className="mt-2 text-sm text-[#536579] max-w-lg mx-auto">
            {data?.error || 'Could not reach api.mfapi.in at this moment.'} We do not substitute mock performance figures.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* NAV History Chart */}
          <div className="bg-white border border-[#DCEBF0] rounded-2xl p-6">
            <h2 className="text-lg font-bold text-[#092D55] mb-1">Historical NAV Trend (Up to 5 Years)</h2>
            <p className="text-xs text-[#536579] mb-5">Source: {data.source}</p>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.navHistory || []}>
                  <defs>
                    <linearGradient id="navFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#08B4D2" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#08B4D2" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#DCEBF0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#536579' }} minTickGap={40} />
                  <YAxis tick={{ fontSize: 11, fill: '#536579' }} domain={['auto', 'auto']} />
                  <Tooltip
                    formatter={(val: unknown) => `₹${Number(val).toFixed(2)}`}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #DCEBF0',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="nav"
                    name="NAV (INR)"
                    stroke="#08B4D2"
                    strokeWidth={2}
                    fill="url(#navFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Risk & Simulation Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-[#DCEBF0] rounded-2xl p-6">
              <h2 className="text-lg font-bold text-[#092D55] mb-4">Risk Metrics (Trailing 3Y)</h2>
              <div className="divide-y divide-[#DCEBF0] text-sm tabular-nums">
                <div className="py-3 flex justify-between">
                  <span className="text-[#536579]">Annualized Volatility (Std Dev)</span>
                  <span className="font-mono font-semibold text-[#092D55]">
                    {formatPercent(data.risk?.annualizedStdDev)}
                  </span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#536579]">Sharpe Ratio (Rf = 6.5% p.a.)</span>
                  <span className="font-mono font-semibold text-[#092D55]">
                    {data.risk?.sharpeRatio !== null && data.risk?.sharpeRatio !== undefined
                      ? data.risk.sharpeRatio.toFixed(2)
                      : '—'}
                  </span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#536579]">Maximum Drawdown (Peak-to-Trough)</span>
                  <span className="font-mono font-semibold text-[#092D55]">
                    {formatPercent(data.risk?.maxDrawdown)}
                  </span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#536579]">AUM / Expense Ratio / Fund Manager</span>
                  <span className="text-xs text-[#536579] text-right">
                    Refer SID/KIM (not in public AMFI feed)
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white border border-[#DCEBF0] rounded-2xl p-6">
              <h2 className="text-lg font-bold text-[#092D55] mb-4">Historical SIP &amp; SWP Simulation</h2>
              <div className="divide-y divide-[#DCEBF0] text-sm tabular-nums">
                <div className="py-3 flex justify-between">
                  <span className="text-[#536579]">3Y Monthly SIP (₹10,000/mo)</span>
                  <span className="font-mono font-semibold text-[#0077A3]">
                    {data.sip3Y ? `${formatINR(data.sip3Y.currentValue)} (${formatPercent(data.sip3Y.xirr)} XIRR)` : '—'}
                  </span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#536579]">5Y Monthly SIP (₹10,000/mo)</span>
                  <span className="font-mono font-semibold text-[#0077A3]">
                    {data.sip5Y ? `${formatINR(data.sip5Y.currentValue)} (${formatPercent(data.sip5Y.xirr)} XIRR)` : '—'}
                  </span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#536579]">3Y SWP (₹10L, ₹6k/mo withdrawal)</span>
                  <span className="font-mono font-semibold text-[#092D55]">
                    {data.swp3Y
                      ? `End: ${formatINR(data.swp3Y.endingValue)} · Drawn: ${formatINR(data.swp3Y.withdrawn)}`
                      : '—'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Rolling Returns */}
          <div className="bg-white border border-[#DCEBF0] rounded-2xl p-6">
            <div className="flex items-center justify-between gap-4 mb-5">
              <h2 className="text-lg font-bold text-[#092D55]">Rolling Return History</h2>
              <div className="inline-flex p-1 bg-[#E4F3F8] rounded-lg border border-[#DCEBF0]">
                {(['1Y', '3Y'] as const).map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setRollingView(w)}
                    className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                      rollingView === w ? 'bg-[#073B82] text-white' : 'text-[#536579]'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={rollingView === '1Y' ? data.rolling1Y || [] : data.rolling3Y || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#DCEBF0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#536579' }} minTickGap={30} />
                  <YAxis tick={{ fontSize: 11, fill: '#536579' }} unit="%" />
                  <Tooltip formatter={(val: unknown) => `${Number(val).toFixed(2)}%`} />
                  <Line type="monotone" dataKey="rollingReturn" name={`${rollingView} Rolling CAGR`} stroke="#092D55" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      <p className="mt-8 text-xs text-[#536579] leading-relaxed">
        Past performance does not guarantee future returns. Scheme Information Documents (SID), Key Information Memorandum (KIM), and Statement of Additional Information (SAI) are published by the respective AMC on amfiindia.com. Mutual Funds Dekho (ARN-347083) is an AMFI-Registered Distributor.
      </p>
    </div>
  );
}
