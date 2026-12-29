import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShieldCheck, Target, TrendingUp } from 'lucide-react';
import {
  calculateLumpSum,
  calculateSIP,
  calculateSWP,
  calculateTopUpSIP,
  formatINR,
} from '../utils/financialMath';

type CalcMode = 'sip' | 'lumpsum' | 'topup' | 'swp';
type GoalTab = 'wealth' | 'retirement' | 'education';

const GOAL_TABS: Record<
  GoalTab,
  {
    label: string;
    title: string;
    tagline: string;
    preset: string;
    points: string[];
  }
> = {
  wealth: {
    label: 'Wealth',
    title: 'Build Long-Term Wealth',
    tagline: 'Combine disciplined monthly SIPs with annual step-ups tailored to your horizon.',
    preset: 'wealth',
    points: [
      'Inflation-adjusted corpus targeting',
      'Compare trailing & rolling fund consistency',
      'Track holdings & XIRR in your dashboard',
    ],
  },
  retirement: {
    label: 'Retirement',
    title: 'Plan a Calm Retirement',
    tagline: 'Estimate your post-retirement corpus and sustainable monthly SWP withdrawals.',
    preset: 'retirement',
    points: [
      'Model rising household costs with inflation',
      'Simulate SWP payouts & longevity curves',
      'Balance equity, hybrid, and NPS frameworks',
    ],
  },
  education: {
    label: 'Education',
    title: "Children's Higher Education",
    tagline: 'Prepare steadily for future university fees without straining family cash flow.',
    preset: 'education',
    points: [
      'Adjust target fees for education inflation',
      'Factor in existing savings & lump-sum deposits',
      'Clear year-by-year SIP accumulation roadmap',
    ],
  },
};

const TENURE_OPTIONS = [5, 10, 15, 20];

export function InlineSipWorkbench() {
  const [goalTab, setGoalTab] = useState<GoalTab>('wealth');
  const [calcMode, setCalcMode] = useState<CalcMode>('sip');
  const [amount, setAmount] = useState(15000);
  const [lumpAmount, setLumpAmount] = useState(500000);
  const [swpCorpus, setSwpCorpus] = useState(5000000);
  const [returnRate, setReturnRate] = useState(12);
  const [years, setYears] = useState(15);

  const calc = useMemo(() => {
    if (calcMode === 'lumpsum') {
      return {
        label: 'Projected Value',
        secondaryLabel: 'One-Time Investment',
        tertiaryLabel: 'Est. Growth',
        slug: 'lump-sum-calculator',
        res: calculateLumpSum(lumpAmount, returnRate, years, 6),
      };
    }
    if (calcMode === 'topup') {
      return {
        label: 'Projected Value (10% Step-Up)',
        secondaryLabel: 'Total Invested',
        tertiaryLabel: 'Est. Returns',
        slug: 'top-up-sip-calculator',
        res: calculateTopUpSIP(amount, 10, returnRate, years, 6),
      };
    }
    if (calcMode === 'swp') {
      const monthlyDraw = Math.round(swpCorpus * 0.005); // 0.5%/mo illustrative draw
      return {
        label: 'Remaining Corpus',
        secondaryLabel: 'Monthly Withdrawal',
        tertiaryLabel: 'Total Withdrawn',
        slug: 'swp-return-calculator',
        monthlyDraw,
        res: calculateSWP(swpCorpus, monthlyDraw, Math.min(returnRate, 11), years, 0),
      };
    }
    return {
      label: 'Projected Wealth',
      secondaryLabel: 'Total Invested',
      tertiaryLabel: 'Est. Returns',
      slug: 'sip-return-calculator',
      res: calculateSIP(amount, returnRate, years, 6),
    };
  }, [calcMode, amount, lumpAmount, swpCorpus, returnRate, years]);

  const activeGoal = GOAL_TABS[goalTab];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left Card: Goal Path Selector (mirrors reference split panel) */}
      <div className="lg:col-span-5 bg-white border border-[#DCEBF0] rounded-2xl p-6 md:p-7 flex flex-col justify-between shadow-[0_14px_34px_-18px_rgba(9,45,85,0.2)]">
        <div>
          <h3 className="text-xl md:text-2xl font-bold tracking-tight text-[#092D55]">
            Plan Your Goal
          </h3>
          <p className="mt-1.5 text-sm text-[#536579]">
            Choose a life milestone to map realistic inflation-adjusted monthly savings.
          </p>

          {/* Segmented Goal Selector */}
          <div
            role="tablist"
            aria-label="Choose goal type"
            className="mt-5 grid grid-cols-3 gap-1.5 p-1 bg-[#E4F3F8] rounded-xl"
          >
            {(['wealth', 'retirement', 'education'] as GoalTab[]).map((key) => {
              const active = goalTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setGoalTab(key)}
                  className={`py-2 px-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#073B82] text-white shadow-sm'
                      : 'text-[#536579] hover:text-[#092D55]'
                  }`}
                >
                  {GOAL_TABS[key].label}
                </button>
              );
            })}
          </div>

          <div className="mt-6 rounded-xl bg-[#EFF9FC] border border-[#DCEBF0] p-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-white border border-[#DCEBF0] flex items-center justify-center shrink-0">
                <Target className="w-5 h-5 text-[#08B4D2]" strokeWidth={2} />
              </div>
              <div>
                <div className="text-base font-bold text-[#092D55]">{activeGoal.title}</div>
                <p className="mt-1 text-xs md:text-sm text-[#536579] leading-relaxed">
                  {activeGoal.tagline}
                </p>
              </div>
            </div>
            <ul className="mt-4 space-y-2.5 text-xs md:text-sm text-[#092D55]">
              {activeGoal.points.map((pt) => (
                <li key={pt} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#00658F] shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-[#DCEBF0] flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1.5 text-xs text-[#536579]">
            <ShieldCheck className="w-4 h-4 text-[#00658F]" />
            <span>Zero fees · Transparent math</span>
          </div>
          <Link
            to={`/goal-planner?preset=${activeGoal.preset}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-white text-sm font-semibold mfd-btn-3d whitespace-nowrap"
          >
            <span>Start Planning</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Right Card: Interactive Live Calculator (mirrors reference interactive calculator card) */}
      <div className="lg:col-span-7 bg-white border border-[#DCEBF0] rounded-2xl p-6 md:p-7 shadow-[0_14px_34px_-18px_rgba(9,45,85,0.2)] flex flex-col justify-between">
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="text-xl md:text-2xl font-bold tracking-tight text-[#092D55]">
              Calculate Your Returns
            </h3>
            <div className="inline-flex items-center gap-1 p-1 bg-[#E4F3F8] rounded-xl overflow-x-auto">
              {(
                [
                  { id: 'sip', label: 'SIP' },
                  { id: 'lumpsum', label: 'Lump Sum' },
                  { id: 'topup', label: 'Top-up' },
                  { id: 'swp', label: 'SWP' },
                ] as const
              ).map((t) => {
                const active = calcMode === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setCalcMode(t.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#073B82] text-white shadow-sm'
                        : 'text-[#536579] hover:text-[#092D55]'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
            {/* Controls */}
            <div className="md:col-span-7 space-y-5">
              <div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <label htmlFor="wb-amount" className="font-medium text-[#536579]">
                    {calcMode === 'lumpsum'
                      ? 'One-Time Amount'
                      : calcMode === 'swp'
                      ? 'Initial Corpus'
                      : 'Monthly SIP Amount'}
                  </label>
                  <span className="font-mono font-bold text-[#092D55] tabular-nums">
                    {calcMode === 'lumpsum'
                      ? formatINR(lumpAmount)
                      : calcMode === 'swp'
                      ? formatINR(swpCorpus)
                      : formatINR(amount)}
                  </span>
                </div>
                {calcMode === 'lumpsum' ? (
                  <input
                    id="wb-amount"
                    type="range"
                    min={50000}
                    max={5000000}
                    step={25000}
                    value={lumpAmount}
                    onChange={(e) => setLumpAmount(Number(e.target.value))}
                    className="mfd-slider"
                  />
                ) : calcMode === 'swp' ? (
                  <input
                    id="wb-amount"
                    type="range"
                    min={1000000}
                    max={25000000}
                    step={500000}
                    value={swpCorpus}
                    onChange={(e) => setSwpCorpus(Number(e.target.value))}
                    className="mfd-slider"
                  />
                ) : (
                  <input
                    id="wb-amount"
                    type="range"
                    min={1000}
                    max={150000}
                    step={1000}
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="mfd-slider"
                  />
                )}
              </div>

              <div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <label htmlFor="wb-rate" className="font-medium text-[#536579]">
                    Expected Return (% p.a.)
                  </label>
                  <span className="font-mono font-bold text-[#092D55] tabular-nums">
                    {returnRate}%
                  </span>
                </div>
                <input
                  id="wb-rate"
                  type="range"
                  min={5}
                  max={18}
                  step={0.5}
                  value={returnRate}
                  onChange={(e) => setReturnRate(Number(e.target.value))}
                  className="mfd-slider"
                />
              </div>

              <div>
                <div className="text-sm font-medium text-[#536579] mb-2">Time Horizon</div>
                <div className="flex flex-wrap gap-2">
                  {TENURE_OPTIONS.map((yr) => {
                    const active = years === yr;
                    return (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => setYears(yr)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#073B82] text-white border-[#073B82]'
                            : 'bg-[#EFF9FC] text-[#092D55] border-[#DCEBF0] hover:border-[#08B4D2]'
                        }`}
                      >
                        {yr} Years
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Live Deep Navy Readout Card */}
            <div className="md:col-span-5 rounded-2xl mfd-surface-navy-3d p-5 text-white flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-[11px] font-medium text-[#7DDDF4]">
                  <span>{calc.label}</span>
                  <TrendingUp className="w-3.5 h-3.5 text-[#08B4D2]" />
                </div>
                <div className="mt-2 text-2xl md:text-[28px] font-bold font-mono tracking-tight tabular-nums text-white">
                  {formatINR(calc.res.totalValue, true)}
                </div>
                <div className="mt-4 pt-3.5 border-t border-white/15 space-y-2 text-xs tabular-nums">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-300">{calc.secondaryLabel}</span>
                    <span className="font-mono font-semibold text-white">
                      {calcMode === 'swp' && calc.monthlyDraw
                        ? formatINR(calc.monthlyDraw)
                        : formatINR(calc.res.investedAmount, true)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-300">{calc.tertiaryLabel}</span>
                    <span className="font-mono font-semibold text-[#7DDDF4]">
                      {formatINR(calc.res.estimatedReturns, true)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-white/10">
                <Link
                  to={`/calculators/${calc.slug}`}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-white text-xs font-semibold mfd-btn-cyan-3d whitespace-nowrap"
                >
                  <span>Full Calculator</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-5 text-[11px] text-[#536579]">
          Illustrative calculation only — mutual fund returns are market-linked and not guaranteed. Read all scheme related documents carefully.
        </p>
      </div>
    </div>
  );
}
