import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';
import { LogOut, Plus, Trash2, UserCheck } from 'lucide-react';
import {
  calculateXIRR,
  CashFlow,
  formatINR,
  formatPercent,
} from '../utils/financialMath';
import {
  ManualHolding,
  SavedCalculation,
  SavedGoal,
  storage,
  UserProfile,
  WatchlistItem,
} from '../utils/storage';
import { useToast } from '../components/ToastContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { NetworkBackdrop } from '../components/NetworkBackdrop';

const ALLOC_COLORS = ['#092D55', '#08B4D2', '#0077A3', '#D99B26', '#64748B', '#0A4BA6'];

export function DashboardPage() {
  usePageMeta(
    'Personal Dashboard',
    'Track your manually entered mutual fund holdings, asset allocation, XIRR, goals, watchlist, and saved calculations locally in your browser.'
  );

  const { notify } = useToast();
  const [profile, setProfile] = useState<UserProfile | null>(() => storage.getProfile());
  const [activeTab, setActiveTab] = useState<
    'overview' | 'goals' | 'watchlist' | 'calculations' | 'settings'
  >('overview');

  // Local auth prototype inputs
  const [loginName, setLoginName] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPhone, setLoginPhone] = useState('');
  const [riskProfile, setRiskProfile] = useState<UserProfile['riskProfile']>('Moderate');

  // Local persisted records (zero fake balances seeded)
  const [holdings, setHoldings] = useState<ManualHolding[]>(() => storage.getHoldings());
  const [goals, setGoals] = useState<SavedGoal[]>(() => storage.getGoals());
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>(() => storage.getWatchlist());
  const [savedCalcs, setSavedCalcs] = useState<SavedCalculation[]>(() => storage.getSavedCalcs());

  // Manual holding form
  const [hName, setHName] = useState('');
  const [hCategory, setHCategory] = useState<ManualHolding['category']>('Equity');
  const [hInvested, setHInvested] = useState('');
  const [hCurrent, setHCurrent] = useState('');
  const [hDate, setHDate] = useState('2024-01-15');

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginName.trim().length < 2 || !loginEmail.includes('@')) {
      notify('Please enter your full name and a valid email address.', 'error');
      return;
    }
    const next: UserProfile = {
      name: loginName.trim(),
      email: loginEmail.trim(),
      phone: loginPhone.trim(),
      riskProfile,
      signedInAt: new Date().toISOString(),
    };
    setProfile(next);
    storage.setProfile(next);
    notify(`Welcome, ${next.name}. Local prototype session started.`);
  };

  const handleSignOut = () => {
    setProfile(null);
    storage.setProfile(null);
    notify('Signed out of local browser session.', 'info');
  };

  const handleAddHolding = (e: React.FormEvent) => {
    e.preventDefault();
    const inv = Number(hInvested);
    const cur = Number(hCurrent);
    if (!hName.trim() || !Number.isFinite(inv) || inv <= 0 || !Number.isFinite(cur) || cur < 0) {
      notify('Enter a valid scheme name, invested amount (> 0), and current value.', 'error');
      return;
    }
    const next: ManualHolding[] = [
      {
        id: `h-${Date.now()}`,
        schemeName: hName.trim(),
        category: hCategory,
        investedAmount: inv,
        currentValue: cur,
        purchaseDate: hDate || new Date().toISOString().slice(0, 10),
      },
      ...holdings,
    ];
    setHoldings(next);
    storage.setHoldings(next);
    setHName('');
    setHInvested('');
    setHCurrent('');
    notify('Holding added to your local portfolio summary.');
  };

  const removeHolding = (id: string) => {
    const next = holdings.filter((h) => h.id !== id);
    setHoldings(next);
    storage.setHoldings(next);
    notify('Holding removed.', 'info');
  };

  const summary = useMemo(() => {
    const totalInvested = holdings.reduce((s, h) => s + h.investedAmount, 0);
    const currentValue = holdings.reduce((s, h) => s + h.currentValue, 0);
    const gain = currentValue - totalInvested;
    const absReturnPct = totalInvested > 0 ? (gain / totalInvested) * 100 : null;

    let xirr: number | null = null;
    if (holdings.length > 0 && currentValue > 0) {
      const flows: CashFlow[] = holdings.map((h) => ({
        amount: -h.investedAmount,
        date: new Date(h.purchaseDate),
      }));
      flows.push({ amount: currentValue, date: new Date() });
      xirr = calculateXIRR(flows);
    }

    const allocMap = new Map<string, number>();
    holdings.forEach((h) => {
      allocMap.set(h.category, (allocMap.get(h.category) ?? 0) + h.currentValue);
    });
    const allocation = Array.from(allocMap.entries()).map(([name, value]) => ({
      name,
      value: Math.round(value),
    }));

    return { totalInvested, currentValue, gain, absReturnPct, xirr, allocation };
  }, [holdings]);

  if (!profile) {
    return (
      <div className="max-w-xl mx-auto px-4 md:px-6 py-16">
        <div className="bg-white border border-[#DCEBF0] rounded-2xl p-8">
          <div className="text-xs text-[#536579] mb-2">
            Login / Sign Up · Frontend Prototype (Local Browser Storage)
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#092D55]">
            Access Your Personal Dashboard
          </h1>
          <p className="mt-2 text-sm text-[#536579] leading-relaxed">
            No live backend account server is linked yet. Sign in locally to track your own manual holdings, saved goals, watchlist, and calculations inside this browser. Zero fake portfolio balances are displayed.
          </p>

          <form onSubmit={handleSignIn} className="mt-6 space-y-4">
            <label className="block text-sm">
              <span className="font-medium text-[#092D55]">Full Name</span>
              <input
                type="text"
                required
                value={loginName}
                onChange={(e) => setLoginName(e.target.value)}
                placeholder="e.g., Arjun Sharma"
                className="mt-1 w-full px-3.5 py-2.5 rounded-lg border border-[#DCEBF0] text-sm outline-none focus:border-[#092D55]"
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-[#092D55]">Email Address</span>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full px-3.5 py-2.5 rounded-lg border border-[#DCEBF0] text-sm outline-none focus:border-[#092D55]"
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-[#092D55]">Phone (Optional)</span>
              <input
                type="tel"
                value={loginPhone}
                onChange={(e) => setLoginPhone(e.target.value)}
                placeholder="+91"
                className="mt-1 w-full px-3.5 py-2.5 rounded-lg border border-[#DCEBF0] text-sm outline-none focus:border-[#092D55]"
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-[#092D55]">Self-Assessed Risk Profile</span>
              <select
                value={riskProfile}
                onChange={(e) => setRiskProfile(e.target.value as UserProfile['riskProfile'])}
                className="mt-1 w-full px-3.5 py-2.5 rounded-lg border border-[#DCEBF0] text-sm bg-white"
              >
                <option value="Conservative">Conservative</option>
                <option value="Moderate">Moderate</option>
                <option value="Moderately Aggressive">Moderately Aggressive</option>
                <option value="Aggressive">Aggressive</option>
              </select>
            </label>
            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-[#073B82] text-white text-sm font-semibold hover:bg-[#0A4BA6] transition-colors cursor-pointer"
            >
              Continue to Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-10 md:py-12">
      <div className="relative overflow-hidden rounded-2xl mfd-surface-navy-3d text-white mb-8">
        <div className="h-1 w-full bg-[#08B4D2]" aria-hidden="true" />
        <NetworkBackdrop density="low" interactive={false} />
        <div className="relative z-10 p-6 md:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-[#7DDDF4] mb-1.5 inline-flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-[#08B4D2]" />
              <span>Local Browser Session (Prototype) · {profile.email}</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
              Welcome, {profile.name}
            </h1>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="mfd-btn-ghost-dark inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium self-start sm:self-auto cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Dashboard Tabs */}
      <div className="flex overflow-x-auto mfd-scroll gap-1.5 p-1.5 bg-white border border-[#DCEBF0] rounded-xl mb-8">
        {[
          { id: 'overview', label: 'Portfolio Overview' },
          { id: 'goals', label: `My Goals (${goals.length})` },
          { id: 'watchlist', label: `My Watchlist (${watchlist.length})` },
          { id: 'calculations', label: `Saved Calculations (${savedCalcs.length})` },
          { id: 'settings', label: 'Profile Settings' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id as typeof activeTab)}
            className={`px-4 py-2 text-xs md:text-sm font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === t.id
                ? 'bg-[#073B82] text-white'
                : 'text-[#536579] hover:text-[#092D55] hover:bg-[#E4F3F8]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Summary KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
            <div className="p-5 rounded-xl bg-white border border-[#DCEBF0]">
              <div className="text-xs text-[#536579]">Total Invested</div>
              <div className="mt-1.5 text-2xl font-bold font-mono text-[#092D55]">
                {formatINR(summary.totalInvested, true)}
              </div>
            </div>
            <div className="p-5 rounded-xl bg-white border border-[#DCEBF0]">
              <div className="text-xs text-[#536579]">Current Portfolio Value</div>
              <div className="mt-1.5 text-2xl font-bold font-mono text-[#092D55]">
                {formatINR(summary.currentValue, true)}
              </div>
            </div>
            <div className="p-5 rounded-xl bg-white border border-[#DCEBF0]">
              <div className="text-xs text-[#536579]">Absolute Returns</div>
              <div className={`mt-1.5 text-2xl font-bold font-mono ${summary.gain >= 0 ? 'text-[#0077A3]' : 'text-red-600'}`}>
                {summary.absReturnPct !== null ? formatPercent(summary.absReturnPct) : '—'}
              </div>
            </div>
            <div className="p-5 rounded-xl bg-white border border-[#DCEBF0]">
              <div className="text-xs text-[#536579]">Portfolio XIRR</div>
              <div className="mt-1.5 text-2xl font-bold font-mono text-[#0077A3]">
                {summary.xirr !== null ? formatPercent(summary.xirr) : '—'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Manual Entry Form */}
            <form
              onSubmit={handleAddHolding}
              className="lg:col-span-5 bg-white border border-[#DCEBF0] rounded-2xl p-6 space-y-4"
            >
              <h2 className="text-base font-bold text-[#092D55]">Add Manual Holding</h2>
              <p className="text-xs text-[#536579]">
                Enter your real holdings manually to compute live asset allocation and XIRR locally.
              </p>
              <label className="block text-xs">
                <span className="font-medium text-[#092D55]">Scheme / Asset Name</span>
                <input
                  type="text"
                  value={hName}
                  onChange={(e) => setHName(e.target.value)}
                  placeholder="e.g., HDFC Mid-Cap Opportunities"
                  className="mt-1 w-full px-3 py-2 rounded-lg border border-[#DCEBF0] text-sm"
                />
              </label>
              <label className="block text-xs">
                <span className="font-medium text-[#092D55]">Asset Category</span>
                <select
                  value={hCategory}
                  onChange={(e) => setHCategory(e.target.value as ManualHolding['category'])}
                  className="mt-1 w-full px-3 py-2 rounded-lg border border-[#DCEBF0] text-sm bg-white"
                >
                  <option value="Equity">Equity</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Debt">Debt</option>
                  <option value="Gold / SGB">Gold / SGB</option>
                  <option value="NPS">NPS</option>
                  <option value="Other">Other</option>
                </select>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs">
                  <span className="font-medium text-[#092D55]">Invested (₹)</span>
                  <input
                    type="number"
                    min="1"
                    value={hInvested}
                    onChange={(e) => setHInvested(e.target.value)}
                    placeholder="100000"
                    className="mt-1 w-full px-3 py-2 rounded-lg border border-[#DCEBF0] text-sm font-mono"
                  />
                </label>
                <label className="block text-xs">
                  <span className="font-medium text-[#092D55]">Current Value (₹)</span>
                  <input
                    type="number"
                    min="0"
                    value={hCurrent}
                    onChange={(e) => setHCurrent(e.target.value)}
                    placeholder="118000"
                    className="mt-1 w-full px-3 py-2 rounded-lg border border-[#DCEBF0] text-sm font-mono"
                  />
                </label>
              </div>
              <label className="block text-xs">
                <span className="font-medium text-[#092D55]">Purchase Date</span>
                <input
                  type="date"
                  value={hDate}
                  onChange={(e) => setHDate(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-lg border border-[#DCEBF0] text-sm"
                />
              </label>
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#0077A3] text-white text-sm font-semibold hover:bg-[#006086] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Holding</span>
              </button>
            </form>

            {/* Asset Allocation */}
            <div className="lg:col-span-7 bg-white border border-[#DCEBF0] rounded-2xl p-6">
              <h2 className="text-base font-bold text-[#092D55] mb-4">Asset Allocation</h2>
              {summary.allocation.length === 0 ? (
                <div className="h-64 flex items-center justify-center text-sm text-[#536579] bg-[#E4F3F8] rounded-xl text-center px-6">
                  No portfolio entries yet. Add your real holdings on the left to visualize allocation and compute XIRR.
                </div>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={summary.allocation}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={56}
                        outerRadius={92}
                        paddingAngle={2}
                      >
                        {summary.allocation.map((entry, idx) => (
                          <Cell
                            key={entry.name}
                            fill={ALLOC_COLORS[idx % ALLOC_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip formatter={(val: unknown) => formatINR(Number(val))} />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {/* Holdings Table */}
          {holdings.length > 0 && (
            <div className="bg-white border border-[#DCEBF0] rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse min-w-[640px]">
                  <thead>
                    <tr className="bg-[#E4F3F8] border-b border-[#DCEBF0] text-left text-xs font-semibold text-[#536579]">
                      <th className="py-3 px-4">Scheme</th>
                      <th className="py-3 px-3">Category</th>
                      <th className="py-3 px-3">Purchase Date</th>
                      <th className="py-3 px-3 text-right">Invested</th>
                      <th className="py-3 px-3 text-right">Current Value</th>
                      <th className="py-3 px-3 text-right">Gain</th>
                      <th className="py-3 px-4 text-right">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCEBF0] tabular-nums">
                    {holdings.map((h) => {
                      const g = h.currentValue - h.investedAmount;
                      return (
                        <tr key={h.id}>
                          <td className="py-3 px-4 font-medium text-[#092D55]">{h.schemeName}</td>
                          <td className="py-3 px-3 text-[#536579]">{h.category}</td>
                          <td className="py-3 px-3 font-mono text-xs text-[#536579]">{h.purchaseDate}</td>
                          <td className="py-3 px-3 text-right font-mono">{formatINR(h.investedAmount)}</td>
                          <td className="py-3 px-3 text-right font-mono">{formatINR(h.currentValue)}</td>
                          <td className={`py-3 px-3 text-right font-mono font-semibold ${g >= 0 ? 'text-[#0077A3]' : 'text-red-600'}`}>
                            {formatINR(g)}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => removeHolding(h.id)}
                              aria-label={`Delete ${h.schemeName}`}
                              className="text-[#536579] hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'goals' && (
        <div className="space-y-4">
          {goals.length === 0 ? (
            <div className="p-10 bg-white border border-[#DCEBF0] rounded-2xl text-center">
              <p className="text-sm text-[#536579] mb-4">No financial goals saved yet.</p>
              <Link to="/goal-planner" className="px-5 py-2.5 rounded-lg bg-[#073B82] text-white text-sm font-semibold">
                Create Your First Goal
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {goals.map((g) => (
                <div key={g.id} className="p-5 bg-white border border-[#DCEBF0] rounded-xl">
                  <div className="flex justify-between items-start gap-2">
                    <div className="text-xs text-[#536579]">{g.category} · {g.targetYears} yrs</div>
                    <button
                      type="button"
                      onClick={() => {
                        const next = goals.filter((item) => item.id !== g.id);
                        setGoals(next);
                        storage.setGoals(next);
                      }}
                      aria-label={`Remove ${g.name}`}
                      className="text-[#536579] hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <h3 className="mt-1 font-semibold text-[#092D55]">{g.name}</h3>
                  <div className="mt-4 pt-3 border-t border-[#DCEBF0] flex justify-between tabular-nums text-sm">
                    <span className="text-[#536579]">SIP Needed</span>
                    <span className="font-mono font-bold text-[#0077A3]">{formatINR(g.requiredMonthlySip)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'watchlist' && (
        <div className="bg-white border border-[#DCEBF0] rounded-2xl p-6">
          {watchlist.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-[#536579] mb-4">Your mutual fund watchlist is empty.</p>
              <Link to="/mf-research" className="px-5 py-2.5 rounded-lg bg-[#073B82] text-white text-sm font-semibold">
                Browse Research Terminal
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#DCEBF0]">
              {watchlist.map((item) => (
                <div key={item.schemeCode} className="py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <Link to={`/mf-research/scheme/${item.schemeCode}`} className="font-semibold text-[#092D55] hover:text-[#0077A3]">
                      {item.name}
                    </Link>
                    <div className="text-xs text-[#536579]">{item.category} · AMFI Code {item.schemeCode}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = watchlist.filter((w) => w.schemeCode !== item.schemeCode);
                      setWatchlist(next);
                      storage.setWatchlist(next);
                    }}
                    aria-label={`Remove ${item.name} from watchlist`}
                    className="text-[#536579] hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'calculations' && (
        <div className="bg-white border border-[#DCEBF0] rounded-2xl p-6">
          {savedCalcs.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-[#536579] mb-4">No saved calculations or reports yet.</p>
              <Link to="/calculators" className="px-5 py-2.5 rounded-lg bg-[#073B82] text-white text-sm font-semibold">
                Open Calculator Centre
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#DCEBF0]">
              {savedCalcs.map((c) => (
                <div key={c.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-[#092D55]">{c.calculatorName}</div>
                    <div className="text-xs text-[#536579] mt-1">{c.summary}</div>
                  </div>
                  <div className="flex items-center gap-4 tabular-nums shrink-0">
                    <div className="text-right">
                      <div className="text-[11px] text-[#536579]">Projected Total</div>
                      <div className="font-mono font-bold text-[#0077A3]">{formatINR(c.totalValue, true)}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const next = savedCalcs.filter((item) => item.id !== c.id);
                        setSavedCalcs(next);
                        storage.setSavedCalcs(next);
                      }}
                      aria-label={`Delete saved calculation ${c.calculatorName}`}
                      className="text-[#536579] hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="bg-white border border-[#DCEBF0] rounded-2xl p-6 max-w-xl space-y-4">
          <h2 className="text-base font-bold text-[#092D55]">Profile Settings</h2>
          <div className="text-sm divide-y divide-[#DCEBF0]">
            <div className="py-3 flex justify-between"><span className="text-[#536579]">Name</span><span className="font-medium text-[#092D55]">{profile.name}</span></div>
            <div className="py-3 flex justify-between"><span className="text-[#536579]">Email</span><span className="font-medium text-[#092D55]">{profile.email}</span></div>
            <div className="py-3 flex justify-between"><span className="text-[#536579]">Phone</span><span className="font-medium text-[#092D55]">{profile.phone || '—'}</span></div>
            <div className="py-3 flex justify-between"><span className="text-[#536579]">Risk Profile</span><span className="font-medium text-[#092D55]">{profile.riskProfile}</span></div>
          </div>
          <p className="text-xs text-[#536579] leading-relaxed">
            All records in this dashboard prototype are stored solely in your local browser storage and are not transmitted to any third-party database.
          </p>
        </div>
      )}
    </div>
  );
}
