import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { BookmarkPlus, Download } from 'lucide-react';
import { CALCULATORS, CalculatorId } from '../data/siteData';
import {
  calculateSIP,
  calculateTopUpSIP,
  calculateTargetAmountSIP,
  calculateTargetSipWithCorpus,
  calculateTargetLumpSumWithExistingSIP,
  calculateTargetLumpSum,
  calculateLumpSum,
  calculateLoanEMI,
  calculateCrorepati,
  calculateSWP,
  calculateSTP,
  formatINR,
  CalcResult,
} from '../utils/financialMath';
import { downloadCalculatorPDF } from '../utils/pdfReport';
import { storage } from '../utils/storage';
import { useToast } from '../components/ToastContext';
import { usePageMeta } from '../hooks/usePageMeta';

function SliderField({
  label,
  value,
  min,
  max,
  step,
  onChange,
  display,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (val: number) => void;
  display: string;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2 text-sm">
        <label className="font-medium text-[#092D55]">{label}</label>
        <span className="font-mono font-semibold tabular-nums text-[#0077A3]">{display}</span>
      </div>
      <input
        type="range"
        className="mfd-slider"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <div className="flex justify-between text-[11px] text-[#536579] font-mono tabular-nums">
        <span>{min.toLocaleString('en-IN')}</span>
        <span>{max.toLocaleString('en-IN')}</span>
      </div>
    </div>
  );
}

export function CalculatorsPage() {
  const { calcSlug } = useParams<{ calcSlug?: string }>();
  const navigate = useNavigate();
  const { notify } = useToast();

  const activeCalc =
    CALCULATORS.find((c) => c.slug === calcSlug) ?? CALCULATORS[0];

  usePageMeta(
    activeCalc.name,
    'Use mathematically accurate SIP, Top-up SIP, Target Amount, Lump Sum, Loan EMI, Crorepati, SWP, and STP calculators with PDF export.'
  );

  // Shared validated parameters
  const [monthly, setMonthly] = useState(15000);
  const [lumpSum, setLumpSum] = useState(1000000);
  const [target, setTarget] = useState(10000000);
  const [existingCorpus, setExistingCorpus] = useState(500000);
  const [stepUp, setStepUp] = useState(10);
  const [rate, setRate] = useState(12);
  const [sourceRate, setSourceRate] = useState(6.5);
  const [years, setYears] = useState(15);
  const [inflation, setInflation] = useState(6);
  const [currentAge, setCurrentAge] = useState(30);
  const [targetAge, setTargetAge] = useState(50);
  const [targetCrores, setTargetCrores] = useState(2);
  const [loanAmount, setLoanAmount] = useState(5000000);
  const [loanRate, setLoanRate] = useState(8.5);
  const [loanYears, setLoanYears] = useState(20);
  const [monthlyWithdrawal, setMonthlyWithdrawal] = useState(50000);
  const [swpIncrease, setSwpIncrease] = useState(6);
  const [monthlyTransfer, setMonthlyTransfer] = useState(50000);

  const { result, inputSummary } = useMemo<{
    result: CalcResult;
    inputSummary: Array<{ label: string; value: string }>;
  }>(() => {
    const id: CalculatorId = activeCalc.id;
    switch (id) {
      case 'sip-return':
        return {
          result: calculateSIP(monthly, rate, years, inflation),
          inputSummary: [
            { label: 'Monthly SIP', value: formatINR(monthly) },
            { label: 'Expected Annual Return', value: `${rate}%` },
            { label: 'Duration', value: `${years} years` },
            { label: 'Inflation Assumption', value: `${inflation}%` },
          ],
        };
      case 'top-up-sip':
        return {
          result: calculateTopUpSIP(monthly, stepUp, rate, years, inflation),
          inputSummary: [
            { label: 'Starting Monthly SIP', value: formatINR(monthly) },
            { label: 'Annual Top-up Rate', value: `${stepUp}%` },
            { label: 'Expected Annual Return', value: `${rate}%` },
            { label: 'Duration', value: `${years} years` },
            { label: 'Inflation Assumption', value: `${inflation}%` },
          ],
        };
      case 'target-amount-sip':
        return {
          result: calculateTargetAmountSIP(target, rate, years, inflation),
          inputSummary: [
            { label: 'Target Amount (Today)', value: formatINR(target) },
            { label: 'Expected Annual Return', value: `${rate}%` },
            { label: 'Duration', value: `${years} years` },
            { label: 'Inflation Assumption', value: `${inflation}%` },
          ],
        };
      case 'target-sip-corpus':
        return {
          result: calculateTargetSipWithCorpus(target, existingCorpus, rate, years, inflation),
          inputSummary: [
            { label: 'Target Amount (Today)', value: formatINR(target) },
            { label: 'Existing Corpus', value: formatINR(existingCorpus) },
            { label: 'Expected Annual Return', value: `${rate}%` },
            { label: 'Duration', value: `${years} years` },
            { label: 'Inflation Assumption', value: `${inflation}%` },
          ],
        };
      case 'target-lump-sum-sip':
        return {
          result: calculateTargetLumpSumWithExistingSIP(target, monthly, rate, years, inflation),
          inputSummary: [
            { label: 'Target Amount (Today)', value: formatINR(target) },
            { label: 'Existing Monthly SIP', value: formatINR(monthly) },
            { label: 'Expected Annual Return', value: `${rate}%` },
            { label: 'Duration', value: `${years} years` },
            { label: 'Inflation Assumption', value: `${inflation}%` },
          ],
        };
      case 'target-lump-sum':
        return {
          result: calculateTargetLumpSum(target, rate, years, inflation),
          inputSummary: [
            { label: 'Target Amount (Today)', value: formatINR(target) },
            { label: 'Expected Annual Return', value: `${rate}%` },
            { label: 'Duration', value: `${years} years` },
            { label: 'Inflation Assumption', value: `${inflation}%` },
          ],
        };
      case 'lump-sum':
        return {
          result: calculateLumpSum(lumpSum, rate, years, inflation),
          inputSummary: [
            { label: 'One-Time Investment', value: formatINR(lumpSum) },
            { label: 'Expected Annual Return', value: `${rate}%` },
            { label: 'Duration', value: `${years} years` },
            { label: 'Inflation Assumption', value: `${inflation}%` },
          ],
        };
      case 'loan':
        return {
          result: calculateLoanEMI(loanAmount, loanRate, loanYears),
          inputSummary: [
            { label: 'Loan Principal', value: formatINR(loanAmount) },
            { label: 'Annual Interest Rate', value: `${loanRate}%` },
            { label: 'Tenure', value: `${loanYears} years` },
          ],
        };
      case 'crorepati':
        return {
          result: calculateCrorepati(
            currentAge,
            Math.max(currentAge + 1, targetAge),
            targetCrores,
            existingCorpus,
            rate,
            inflation
          ),
          inputSummary: [
            { label: 'Current Age', value: `${currentAge} years` },
            { label: 'Target Age', value: `${Math.max(currentAge + 1, targetAge)} years` },
            { label: 'Goal (Today’s INR)', value: `₹${targetCrores} Cr` },
            { label: 'Existing Savings', value: formatINR(existingCorpus) },
            { label: 'Expected Annual Return', value: `${rate}%` },
            { label: 'Inflation Assumption', value: `${inflation}%` },
          ],
        };
      case 'swp-return':
        return {
          result: calculateSWP(lumpSum * 5, monthlyWithdrawal, rate, years, 0),
          inputSummary: [
            { label: 'Initial Corpus', value: formatINR(lumpSum * 5) },
            { label: 'Monthly Withdrawal', value: formatINR(monthlyWithdrawal) },
            { label: 'Expected Annual Return', value: `${rate}%` },
            { label: 'Duration', value: `${years} years` },
          ],
        };
      case 'swp-annual-increase':
        return {
          result: calculateSWP(lumpSum * 5, monthlyWithdrawal, rate, years, swpIncrease),
          inputSummary: [
            { label: 'Initial Corpus', value: formatINR(lumpSum * 5) },
            { label: 'Starting Monthly Withdrawal', value: formatINR(monthlyWithdrawal) },
            { label: 'Annual Withdrawal Increase', value: `${swpIncrease}%` },
            { label: 'Expected Annual Return', value: `${rate}%` },
            { label: 'Duration', value: `${years} years` },
          ],
        };
      case 'stp-return':
        return {
          result: calculateSTP(lumpSum, monthlyTransfer, sourceRate, rate, years, false),
          inputSummary: [
            { label: 'Initial Source Corpus', value: formatINR(lumpSum) },
            { label: 'Monthly Transfer', value: formatINR(monthlyTransfer) },
            { label: 'Source Fund Return', value: `${sourceRate}%` },
            { label: 'Target Fund Return', value: `${rate}%` },
            { label: 'Duration', value: `${years} years` },
          ],
        };
      case 'stp-profit-transfer':
        return {
          result: calculateSTP(lumpSum, 0, sourceRate, rate, years, true),
          inputSummary: [
            { label: 'Initial Source Corpus', value: formatINR(lumpSum) },
            { label: 'Mode', value: 'Profit-Only Transfer' },
            { label: 'Source Fund Return', value: `${sourceRate}%` },
            { label: 'Target Fund Return', value: `${rate}%` },
            { label: 'Duration', value: `${years} years` },
          ],
        };
    }
  }, [
    activeCalc.id,
    monthly,
    lumpSum,
    target,
    existingCorpus,
    stepUp,
    rate,
    sourceRate,
    years,
    inflation,
    currentAge,
    targetAge,
    targetCrores,
    loanAmount,
    loanRate,
    loanYears,
    monthlyWithdrawal,
    swpIncrease,
    monthlyTransfer,
  ]);

  const handleSave = () => {
    const existing = storage.getSavedCalcs();
    storage.setSavedCalcs([
      {
        id: `calc-${Date.now()}`,
        calculatorName: activeCalc.name,
        summary: inputSummary.map((i) => `${i.label}: ${i.value}`).join(' · '),
        investedAmount: result.investedAmount,
        totalValue: result.totalValue,
        createdAt: new Date().toISOString(),
      },
      ...existing,
    ]);
    notify('Saved calculation to your Dashboard.');
  };

  const handleDownloadPDF = () => {
    downloadCalculatorPDF(activeCalc.name, inputSummary, result);
    notify('PDF report downloaded.');
  };

  const isSwp = activeCalc.id === 'swp-return' || activeCalc.id === 'swp-annual-increase';
  const isStp = activeCalc.id === 'stp-return' || activeCalc.id === 'stp-profit-transfer';
  const isLoan = activeCalc.id === 'loan';

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-10 md:py-12">
      <div className="mb-8">
        <div className="text-xs font-semibold text-[#00658F] mb-2">
          Calculator Centre · 13 Financial Tools
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[#092D55]">
          {activeCalc.name}
        </h1>
        <p className="mt-2 text-sm md:text-base text-[#536579] max-w-2xl">
          {activeCalc.summary} All calculations run transparently in real time.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar list of all 13 calculators */}
        <aside className="lg:col-span-3 mfd-surface-3d rounded-2xl p-3 space-y-4">
          {(['SIP & Wealth', 'Target Planning', 'Lump Sum & Loan', 'SWP & STP'] as const).map(
            (group) => (
              <div key={group}>
                <div className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#536579]">{group}</div>
                <div className="space-y-0.5">
                  {CALCULATORS.filter((c) => c.group === group).map((c) => {
                    const active = c.id === activeCalc.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => navigate(`/calculators/${c.slug}`)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                          active
                            ? 'mfd-btn-3d text-white font-semibold'
                            : 'text-[#092D55] hover:bg-[#E4F3F8]'
                        }`}
                      >
                        {c.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )
          )}
        </aside>

        {/* Main Interactive Calculator Canvas */}
        <div className="lg:col-span-9 space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* Inputs */}
            <div className="xl:col-span-5 mfd-surface-3d rounded-2xl p-6 space-y-5">
              <h2 className="text-base font-bold text-[#092D55]">Inputs &amp; Assumptions</h2>

              {(activeCalc.id === 'sip-return' ||
                activeCalc.id === 'top-up-sip' ||
                activeCalc.id === 'target-lump-sum-sip') && (
                <SliderField
                  label="Monthly SIP Amount"
                  value={monthly}
                  min={1000}
                  max={250000}
                  step={1000}
                  onChange={setMonthly}
                  display={formatINR(monthly)}
                />
              )}

              {activeCalc.id === 'top-up-sip' && (
                <SliderField
                  label="Annual Step-Up (%)"
                  value={stepUp}
                  min={0}
                  max={30}
                  step={1}
                  onChange={setStepUp}
                  display={`${stepUp}%`}
                />
              )}

              {(activeCalc.id === 'target-amount-sip' ||
                activeCalc.id === 'target-sip-corpus' ||
                activeCalc.id === 'target-lump-sum-sip' ||
                activeCalc.id === 'target-lump-sum') && (
                <SliderField
                  label="Target Goal Amount (Today's Value)"
                  value={target}
                  min={500000}
                  max={100000000}
                  step={500000}
                  onChange={setTarget}
                  display={formatINR(target, true)}
                />
              )}

              {(activeCalc.id === 'target-sip-corpus' || activeCalc.id === 'crorepati') && (
                <SliderField
                  label="Existing Corpus / Savings"
                  value={existingCorpus}
                  min={0}
                  max={20000000}
                  step={100000}
                  onChange={setExistingCorpus}
                  display={formatINR(existingCorpus, true)}
                />
              )}

              {(activeCalc.id === 'lump-sum' || isStp || isSwp) && (
                <SliderField
                  label={isSwp ? 'Initial Corpus (₹)' : 'Investment Amount (₹)'}
                  value={isSwp ? lumpSum * 5 : lumpSum}
                  min={isSwp ? 500000 : 50000}
                  max={isSwp ? 50000000 : 20000000}
                  step={isSwp ? 500000 : 50000}
                  onChange={(v) => setLumpSum(isSwp ? v / 5 : v)}
                  display={formatINR(isSwp ? lumpSum * 5 : lumpSum, true)}
                />
              )}

              {isSwp && (
                <SliderField
                  label="Monthly Withdrawal"
                  value={monthlyWithdrawal}
                  min={5000}
                  max={500000}
                  step={5000}
                  onChange={setMonthlyWithdrawal}
                  display={formatINR(monthlyWithdrawal)}
                />
              )}

              {activeCalc.id === 'swp-annual-increase' && (
                <SliderField
                  label="Annual Withdrawal Increase (%)"
                  value={swpIncrease}
                  min={0}
                  max={15}
                  step={0.5}
                  onChange={setSwpIncrease}
                  display={`${swpIncrease}%`}
                />
              )}

              {activeCalc.id === 'stp-return' && (
                <SliderField
                  label="Monthly Transfer Amount"
                  value={monthlyTransfer}
                  min={5000}
                  max={500000}
                  step={5000}
                  onChange={setMonthlyTransfer}
                  display={formatINR(monthlyTransfer)}
                />
              )}

              {isStp && (
                <SliderField
                  label="Source Fund Return (% p.a.)"
                  value={sourceRate}
                  min={3}
                  max={10}
                  step={0.25}
                  onChange={setSourceRate}
                  display={`${sourceRate}%`}
                />
              )}

              {activeCalc.id === 'crorepati' && (
                <>
                  <SliderField
                    label="Current Age"
                    value={currentAge}
                    min={18}
                    max={60}
                    step={1}
                    onChange={setCurrentAge}
                    display={`${currentAge} yrs`}
                  />
                  <SliderField
                    label="Target Age"
                    value={Math.max(currentAge + 1, targetAge)}
                    min={currentAge + 1}
                    max={75}
                    step={1}
                    onChange={setTargetAge}
                    display={`${Math.max(currentAge + 1, targetAge)} yrs`}
                  />
                  <SliderField
                    label="Target Wealth (Crores)"
                    value={targetCrores}
                    min={1}
                    max={25}
                    step={0.5}
                    onChange={setTargetCrores}
                    display={`₹${targetCrores} Cr`}
                  />
                </>
              )}

              {isLoan ? (
                <>
                  <SliderField
                    label="Loan Amount"
                    value={loanAmount}
                    min={100000}
                    max={50000000}
                    step={100000}
                    onChange={setLoanAmount}
                    display={formatINR(loanAmount, true)}
                  />
                  <SliderField
                    label="Annual Interest Rate (%)"
                    value={loanRate}
                    min={5}
                    max={18}
                    step={0.1}
                    onChange={setLoanRate}
                    display={`${loanRate}%`}
                  />
                  <SliderField
                    label="Loan Tenure (Years)"
                    value={loanYears}
                    min={1}
                    max={30}
                    step={1}
                    onChange={setLoanYears}
                    display={`${loanYears} yrs`}
                  />
                </>
              ) : (
                <>
                  <SliderField
                    label={isStp ? 'Target Fund Expected Return (% p.a.)' : 'Expected Annual Return (% p.a.)'}
                    value={rate}
                    min={4}
                    max={20}
                    step={0.5}
                    onChange={setRate}
                    display={`${rate}%`}
                  />
                  {activeCalc.id !== 'crorepati' && (
                    <SliderField
                      label="Investment Duration (Years)"
                      value={years}
                      min={1}
                      max={40}
                      step={1}
                      onChange={setYears}
                      display={`${years} yrs`}
                    />
                  )}
                  {!isSwp && !isStp && (
                    <SliderField
                      label="Inflation Assumption (% p.a.)"
                      value={inflation}
                      min={0}
                      max={12}
                      step={0.5}
                      onChange={setInflation}
                      display={`${inflation}%`}
                    />
                  )}
                </>
              )}

              <div className="flex flex-col gap-2.5 pt-4 border-t border-[#DCEBF0]">
                <button
                  type="button"
                  onClick={handleSave}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-white text-sm font-semibold mfd-btn-3d cursor-pointer"
                >
                  <BookmarkPlus className="w-4 h-4" />
                  <span>Save to Dashboard</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPDF}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-[#092D55] text-sm font-semibold mfd-btn-secondary-3d cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download PDF Report</span>
                </button>
              </div>
            </div>

            {/* Summary Metrics + Chart visible together above the fold */}
            <div className="xl:col-span-7 space-y-5">
              <div className="mfd-surface-3d rounded-2xl p-5 space-y-4">
                {result.primaryMetricLabel && result.primaryMetricValue !== undefined && (
                  <div className="p-4 rounded-xl mfd-surface-navy-3d text-white flex items-center justify-between gap-4">
                    <span className="text-sm text-slate-200">{result.primaryMetricLabel}</span>
                    <span className="text-2xl font-bold font-mono tabular-nums text-[#7DDDF4]">
                      {formatINR(result.primaryMetricValue)}
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-3 tabular-nums">
                  <div className="p-3.5 rounded-xl mfd-recessed">
                    <div className="text-xs font-semibold text-[#536579] whitespace-nowrap">
                      {isLoan ? 'Principal' : isSwp ? 'Initial Corpus' : 'Invested Amount'}
                    </div>
                    <div className="mt-1 text-base md:text-lg font-bold font-mono text-[#092D55] whitespace-nowrap">
                      {formatINR(result.investedAmount, true)}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl mfd-recessed">
                    <div className="text-xs font-semibold text-[#536579] whitespace-nowrap">
                      {isLoan ? 'Total Interest' : isSwp ? 'Withdrawn' : 'Est. Returns'}
                    </div>
                    <div className="mt-1 text-base md:text-lg font-bold font-mono text-[#00658F] whitespace-nowrap">
                      {formatINR(result.estimatedReturns, true)}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl mfd-recessed">
                    <div className="text-xs font-semibold text-[#536579] whitespace-nowrap">
                      {isLoan ? 'Total Payment' : isSwp ? 'Ending Corpus' : 'Total Value'}
                    </div>
                    <div className="mt-1 text-base md:text-lg font-bold font-mono text-[#092D55] whitespace-nowrap">
                      {formatINR(result.totalValue, true)}
                    </div>
                  </div>
                </div>

                {((result.realValue !== undefined && inflation > 0) || result.secondaryNote) && (
                  <div className="text-xs font-medium text-[#536579] pt-2 border-t border-[#DCEBF0] flex flex-wrap gap-x-4 gap-y-1 tabular-nums">
                    {result.realValue !== undefined && inflation > 0 && (
                      <span>
                        Today’s purchasing power ({inflation}% inflation):{' '}
                        <strong className="text-[#092D55] font-mono">{formatINR(result.realValue)}</strong>
                      </span>
                    )}
                    {result.secondaryNote && <span>{result.secondaryNote}</span>}
                  </div>
                )}
              </div>

              <div className="mfd-surface-3d rounded-2xl p-5">
                <h2 className="text-sm font-bold text-[#092D55] mb-4">
                  Year-by-Year Illustrative Projection
                </h2>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    {isStp ? (
                      <BarChart data={result.schedule}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#DCEBF0" />
                        <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#536579' }} />
                        <YAxis
                          tick={{ fontSize: 11, fill: '#536579' }}
                          tickFormatter={(v) => formatINR(Number(v), true)}
                          width={72}
                        />
                        <Tooltip formatter={(val: unknown) => formatINR(Number(val))} />
                        <Legend wrapperStyle={{ fontSize: '12px' }} />
                        <Bar dataKey="sourceBalance" name="Source Fund" stackId="a" fill="#092D55" />
                        <Bar dataKey="targetBalance" name="Target Fund" stackId="a" fill="#08B4D2" />
                      </BarChart>
                    ) : (
                      <AreaChart data={result.schedule}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#DCEBF0" />
                        <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#536579' }} />
                        <YAxis
                          tick={{ fontSize: 11, fill: '#536579' }}
                          tickFormatter={(v) => formatINR(Number(v), true)}
                          width={72}
                        />
                        <Tooltip formatter={(val: unknown) => formatINR(Number(val))} />
                        <Legend wrapperStyle={{ fontSize: '12px' }} />
                        <Area
                          type="monotone"
                          dataKey={isSwp ? 'withdrawn' : 'invested'}
                          name={isLoan ? 'Principal Paid' : isSwp ? 'Cumulative Withdrawn' : 'Invested Amount'}
                          stroke="#092D55"
                          fill="#092D55"
                          fillOpacity={0.14}
                          strokeWidth={2}
                        />
                        <Area
                          type="monotone"
                          dataKey={isLoan ? 'remainingLoan' : 'totalValue'}
                          name={isLoan ? 'Remaining Loan' : isSwp ? 'Remaining Corpus' : 'Projected Value'}
                          stroke="#08B4D2"
                          fill="#08B4D2"
                          fillOpacity={0.18}
                          strokeWidth={2}
                        />
                      </AreaChart>
                    )}
                  </ResponsiveContainer>
                </div>
                <p className="mt-3 text-[11px] text-[#536579] leading-relaxed">
                  Illustrative calculation only — mutual fund returns are market-linked and not guaranteed. Past performance may or may not be sustained in the future.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
