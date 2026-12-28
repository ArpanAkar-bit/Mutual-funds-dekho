import { useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { BookmarkPlus, Download, Trash2 } from 'lucide-react';
import { calculateTargetSipWithCorpus, formatINR } from '../utils/financialMath';
import { downloadCalculatorPDF } from '../utils/pdfReport';
import { SavedGoal, storage } from '../utils/storage';
import { useToast } from '../components/ToastContext';
import { usePageMeta } from '../hooks/usePageMeta';

const PRESETS: Record<
  string,
  { name: string; category: SavedGoal['category']; amount: number; years: number; inflation: number; returnRate: number }
> = {
  retirement: { name: 'Comfortable Retirement Corpus', category: 'Retirement', amount: 25000000, years: 25, inflation: 6, returnRate: 11 },
  home: { name: 'Dream Home Down Payment', category: 'Dream Home', amount: 4000000, years: 7, inflation: 6, returnRate: 10 },
  education: { name: "Children's Higher Education", category: "Children's Education", amount: 3500000, years: 14, inflation: 8, returnRate: 12 },
  wedding: { name: "Child's Wedding Milestone", category: "Child's Wedding", amount: 2000000, years: 16, inflation: 7, returnRate: 12 },
  wealth: { name: 'Long-Term Wealth Creation', category: 'Wealth Creation', amount: 15000000, years: 18, inflation: 6, returnRate: 12 },
};

export function GoalPlannerPage() {
  usePageMeta(
    'Goal Planner',
    'Plan retirement, dream home, children’s education, wedding, and long-term wealth goals with inflation adjustments and required monthly SIP.'
  );

  const [params] = useSearchParams();
  const presetKey = params.get('preset') || 'retirement';
  const preset = PRESETS[presetKey] || PRESETS.retirement;
  const { notify } = useToast();

  const [goalName, setGoalName] = useState(preset.name);
  const [category, setCategory] = useState<SavedGoal['category']>(preset.category);
  const [targetToday, setTargetToday] = useState(preset.amount);
  const [existingCorpus, setExistingCorpus] = useState(250000);
  const [years, setYears] = useState(preset.years);
  const [inflation, setInflation] = useState(preset.inflation);
  const [expectedReturn, setExpectedReturn] = useState(preset.returnRate);
  const [savedGoals, setSavedGoals] = useState<SavedGoal[]>(() => storage.getGoals());

  const result = useMemo(
    () => calculateTargetSipWithCorpus(targetToday, existingCorpus, expectedReturn, years, inflation),
    [targetToday, existingCorpus, expectedReturn, years, inflation]
  );

  const applyPreset = (key: string) => {
    const p = PRESETS[key];
    if (!p) return;
    setGoalName(p.name);
    setCategory(p.category);
    setTargetToday(p.amount);
    setYears(p.years);
    setInflation(p.inflation);
    setExpectedReturn(p.returnRate);
  };

  const handleSaveGoal = () => {
    const trimmed = goalName.trim();
    if (!trimmed) {
      notify('Please enter a name for your financial goal.', 'error');
      return;
    }
    const goal: SavedGoal = {
      id: `goal-${Date.now()}`,
      name: trimmed,
      category,
      targetAmountToday: targetToday,
      existingCorpus,
      targetYears: years,
      inflationPct: inflation,
      expectedReturnPct: expectedReturn,
      requiredMonthlySip: result.primaryMetricValue ?? 0,
      futureTargetAmount: result.totalValue,
      createdAt: new Date().toISOString(),
    };
    const next = [goal, ...savedGoals];
    setSavedGoals(next);
    storage.setGoals(next);
    notify(`Saved "${trimmed}" to your Goal Planner & Dashboard.`);
  };

  const handleDeleteGoal = (id: string) => {
    const next = savedGoals.filter((g) => g.id !== id);
    setSavedGoals(next);
    storage.setGoals(next);
    notify('Goal removed.', 'info');
  };

  const handleDownload = () => {
    downloadCalculatorPDF(
      `Goal Plan — ${goalName}`,
      [
        { label: 'Category', value: category },
        { label: 'Target Amount (Today’s INR)', value: formatINR(targetToday) },
        { label: 'Existing Corpus', value: formatINR(existingCorpus) },
        { label: 'Time Horizon', value: `${years} years` },
        { label: 'Inflation Rate', value: `${inflation}%` },
        { label: 'Expected Annual Return', value: `${expectedReturn}%` },
      ],
      result
    );
    notify('Goal PDF report downloaded.');
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-10 md:py-12">
      <div className="mb-8">
        <div className="text-xs font-semibold text-[#00658F] mb-2">
          Goal Planner · Saved Locally in Your Browser
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[#092D55]">
          Turn Life Milestones Into Actionable Monthly Plans
        </h1>
        <p className="mt-2 text-sm md:text-base text-[#536579] max-w-2xl">
          Start with a preset or customize your own target. Inflation adjustment translates today’s cost into the realistic future corpus required.
        </p>
      </div>

      {/* Goal Preset Selector */}
      <div className="flex flex-wrap gap-2.5 mb-8">
        {Object.entries(PRESETS).map(([key, p]) => (
          <button
            key={key}
            type="button"
            onClick={() => applyPreset(key)}
            className={`px-4 py-2 rounded-lg text-xs md:text-sm font-semibold cursor-pointer ${
              category === p.category
                ? 'mfd-btn-3d text-white'
                : 'mfd-btn-secondary-3d text-[#092D55]'
            }`}
          >
            {p.category}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Form Inputs */}
        <div className="lg:col-span-5 mfd-surface-3d rounded-2xl p-6 space-y-5">
          <label className="block text-sm">
            <span className="font-semibold text-[#092D55]">Goal Name</span>
            <input
              type="text"
              value={goalName}
              onChange={(e) => setGoalName(e.target.value)}
              className="mt-1.5 w-full px-3.5 py-2.5 rounded-lg border border-[#B6D4DE] bg-white text-sm text-[#092D55] focus:border-[#092D55] outline-none"
            />
          </label>

          <label className="block text-sm">
            <span className="font-semibold text-[#092D55]">Category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as SavedGoal['category'])}
              className="mt-1.5 w-full px-3.5 py-2.5 rounded-lg border border-[#B6D4DE] text-sm text-[#092D55] bg-white"
            >
              <option value="Retirement">Retirement</option>
              <option value="Dream Home">Dream Home</option>
              <option value="Children's Education">Children's Education</option>
              <option value="Child's Wedding">Child's Wedding</option>
              <option value="Wealth Creation">Wealth Creation</option>
              <option value="Custom">Custom</option>
            </select>
          </label>

          <div className="space-y-1.5">
            <div className="flex justify-between text-sm">
              <span className="font-semibold text-[#092D55]">Target Cost (Today’s INR)</span>
              <span className="font-mono font-bold text-[#00658F]">{formatINR(targetToday, true)}</span>
            </div>
            <input
              type="range"
              className="mfd-slider"
              min={200000}
              max={100000000}
              step={200000}
              value={targetToday}
              onChange={(e) => setTargetToday(Number(e.target.value))}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-sm">
              <span className="font-semibold text-[#092D55]">Existing Corpus Allocated</span>
              <span className="font-mono font-bold text-[#00658F]">{formatINR(existingCorpus, true)}</span>
            </div>
            <input
              type="range"
              className="mfd-slider"
              min={0}
              max={20000000}
              step={100000}
              value={existingCorpus}
              onChange={(e) => setExistingCorpus(Number(e.target.value))}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
            <label className="block text-xs text-[#536579]">
              <span className="font-semibold text-[#092D55]">Years Away</span>
              <input
                type="number"
                min={1}
                max={45}
                value={years}
                onChange={(e) => setYears(Math.max(1, Math.min(45, Number(e.target.value) || 1)))}
                className="mt-1 w-full px-3 py-2 rounded-lg border border-[#B6D4DE] bg-white text-sm font-mono text-[#092D55]"
              />
            </label>
            <label className="block text-xs text-[#536579]">
              <span className="font-semibold text-[#092D55]">Inflation %</span>
              <input
                type="number"
                min={0}
                max={15}
                step={0.5}
                value={inflation}
                onChange={(e) => setInflation(Math.max(0, Math.min(15, Number(e.target.value) || 0)))}
                className="mt-1 w-full px-3 py-2 rounded-lg border border-[#B6D4DE] bg-white text-sm font-mono text-[#092D55]"
              />
            </label>
            <label className="block text-xs text-[#536579]">
              <span className="font-semibold text-[#092D55]">Exp. Return %</span>
              <input
                type="number"
                min={4}
                max={20}
                step={0.5}
                value={expectedReturn}
                onChange={(e) => setExpectedReturn(Math.max(4, Math.min(20, Number(e.target.value) || 4)))}
                className="mt-1 w-full px-3 py-2 rounded-lg border border-[#B6D4DE] bg-white text-sm font-mono text-[#092D55]"
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-3 pt-4 border-t border-[#DCEBF0]">
            <button
              type="button"
              onClick={handleSaveGoal}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-white text-sm font-semibold mfd-btn-3d cursor-pointer"
            >
              <BookmarkPlus className="w-4 h-4" />
              <span>Save Goal</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-[#092D55] mfd-btn-secondary-3d cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Report</span>
            </button>
          </div>
        </div>

        {/* Outcome & Chart */}
        <div className="lg:col-span-7 space-y-6">
          <div className="mfd-surface-navy-3d text-white rounded-2xl p-6 md:p-8 grid grid-cols-1 sm:grid-cols-3 gap-6 tabular-nums">
            <div>
              <div className="text-xs text-slate-300">Required Monthly SIP</div>
              <div className="mt-1 text-3xl font-bold font-mono text-[#4AD2F0]">
                {formatINR(result.primaryMetricValue ?? 0)}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-300">Inflation-Adjusted Goal</div>
              <div className="mt-1 text-2xl font-bold font-mono">
                {formatINR(result.totalValue, true)}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-300">Est. Wealth Created</div>
              <div className="mt-1 text-2xl font-bold font-mono text-[#7DDDF4]">
                {formatINR(result.estimatedReturns, true)}
              </div>
            </div>
          </div>

          <div className="mfd-surface-3d rounded-2xl p-6">
            <h2 className="text-base font-bold text-[#092D55] mb-1">Goal Accumulation Path</h2>
            <p className="text-xs text-[#536579] mb-5">{result.secondaryNote}</p>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={result.schedule}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#DCEBF0" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#536579' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#536579' }} tickFormatter={(v) => formatINR(Number(v), true)} />
                  <Tooltip formatter={(val: unknown) => formatINR(Number(val))} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Area type="monotone" dataKey="invested" name="Contributions + Existing" stroke="#092D55" fill="#092D55" fillOpacity={0.14} strokeWidth={2} />
                  <Area type="monotone" dataKey="totalValue" name="Projected Corpus" stroke="#08B4D2" fill="#08B4D2" fillOpacity={0.18} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Saved Goals List */}
      <section className="mt-12">
        <div className="flex items-center justify-between gap-4 mb-4">
          <h2 className="text-xl font-bold text-[#092D55]">Saved Goals ({savedGoals.length})</h2>
          <Link to="/dashboard" className="text-sm font-semibold text-[#0077A3] hover:underline">
            View in Dashboard
          </Link>
        </div>

        {savedGoals.length === 0 ? (
          <div className="p-8 rounded-2xl mfd-surface-3d text-center text-sm text-[#536579]">
            No goals saved yet. Configure a target above and click “Save Goal” to track it locally in your browser.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {savedGoals.map((g) => (
              <div key={g.id} className="p-5 rounded-xl mfd-surface-3d mfd-card-lift flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs text-[#536579]">{g.category} · {g.targetYears} yrs</div>
                    <button
                      type="button"
                      onClick={() => handleDeleteGoal(g.id)}
                      aria-label={`Delete goal ${g.name}`}
                      className="text-[#536579] hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <h3 className="mt-1 text-base font-semibold text-[#092D55]">{g.name}</h3>
                </div>
                <div className="mt-4 pt-3 border-t border-[#DCEBF0] flex justify-between items-end tabular-nums">
                  <div>
                    <div className="text-[11px] text-[#536579]">Monthly SIP</div>
                    <div className="text-base font-bold font-mono text-[#0077A3]">
                      {formatINR(g.requiredMonthlySip)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-[#536579]">Future Goal</div>
                    <div className="text-sm font-semibold font-mono text-[#092D55]">
                      {formatINR(g.futureTargetAmount, true)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
