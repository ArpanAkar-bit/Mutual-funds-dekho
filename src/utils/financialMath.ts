/**
 * Pure financial mathematics module for Mutual Funds Dekho.
 * Zero DOM or framework dependencies — fully unit-tested via node:test.
 */

export interface YearlyPoint {
  year: number;
  label: string;
  invested: number;
  returns: number;
  totalValue: number;
  realValue?: number;
  withdrawn?: number;
  sourceBalance?: number;
  targetBalance?: number;
  principalPaid?: number;
  interestPaid?: number;
  remainingLoan?: number;
}

export interface CalcResult {
  investedAmount: number;
  estimatedReturns: number;
  totalValue: number;
  realValue?: number;
  primaryMetricLabel?: string;
  primaryMetricValue?: number;
  secondaryNote?: string;
  schedule: YearlyPoint[];
}

export interface CashFlow {
  amount: number; // negative for outflow (investment), positive for inflow (redemption / current value)
  date: Date;
}

export function formatINR(value: number, compact = false): string {
  if (!Number.isFinite(value)) return '₹0';
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);

  if (compact) {
    if (abs >= 1e7) {
      return `${sign}₹${(abs / 1e7).toFixed(2)} Cr`;
    }
    if (abs >= 1e5) {
      return `${sign}₹${(abs / 1e5).toFixed(2)} L`;
    }
    if (abs >= 1e3) {
      return `${sign}₹${(abs / 1e3).toFixed(1)} K`;
    }
  }

  return (
    sign +
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(Math.round(abs))
  );
}

export function formatPercent(value: number | null | undefined, digits = 2): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  return `${value >= 0 ? '' : ''}${value.toFixed(digits)}%`;
}

/**
 * Adjust a nominal future value to today's purchasing power.
 */
export function adjustForInflation(nominalValue: number, inflationRatePct: number, years: number): number {
  if (inflationRatePct <= 0 || years <= 0) return nominalValue;
  return nominalValue / Math.pow(1 + inflationRatePct / 100, years);
}

/**
 * 1. SIP Return Calculator (annuity due — investment at start of each month).
 */
export function calculateSIP(
  monthlyInvestment: number,
  annualReturnPct: number,
  years: number,
  inflationPct = 0
): CalcResult {
  const months = Math.max(1, Math.round(years * 12));
  const r = annualReturnPct / 100 / 12;
  let balance = 0;
  let invested = 0;
  const schedule: YearlyPoint[] = [];

  for (let m = 1; m <= months; m++) {
    invested += monthlyInvestment;
    balance = (balance + monthlyInvestment) * (1 + r);
    if (m % 12 === 0 || m === months) {
      const y = m / 12;
      schedule.push({
        year: Number(y.toFixed(1)),
        label: `Yr ${Math.ceil(y)}`,
        invested: Math.round(invested),
        returns: Math.round(balance - invested),
        totalValue: Math.round(balance),
        realValue: inflationPct > 0 ? Math.round(adjustForInflation(balance, inflationPct, y)) : undefined,
      });
    }
  }

  return {
    investedAmount: Math.round(invested),
    estimatedReturns: Math.round(balance - invested),
    totalValue: Math.round(balance),
    realValue: inflationPct > 0 ? Math.round(adjustForInflation(balance, inflationPct, years)) : undefined,
    schedule,
  };
}

/**
 * 2. Top-up SIP Calculator (annual percentage step-up).
 */
export function calculateTopUpSIP(
  initialMonthlySip: number,
  annualStepUpPct: number,
  annualReturnPct: number,
  years: number,
  inflationPct = 0
): CalcResult {
  const totalYears = Math.max(1, Math.round(years));
  const r = annualReturnPct / 100 / 12;
  let currentMonthly = initialMonthlySip;
  let balance = 0;
  let invested = 0;
  const schedule: YearlyPoint[] = [];

  for (let y = 1; y <= totalYears; y++) {
    for (let m = 1; m <= 12; m++) {
      invested += currentMonthly;
      balance = (balance + currentMonthly) * (1 + r);
    }
    schedule.push({
      year: y,
      label: `Yr ${y}`,
      invested: Math.round(invested),
      returns: Math.round(balance - invested),
      totalValue: Math.round(balance),
      realValue: inflationPct > 0 ? Math.round(adjustForInflation(balance, inflationPct, y)) : undefined,
    });
    currentMonthly *= 1 + annualStepUpPct / 100;
  }

  return {
    investedAmount: Math.round(invested),
    estimatedReturns: Math.round(balance - invested),
    totalValue: Math.round(balance),
    realValue: inflationPct > 0 ? Math.round(adjustForInflation(balance, inflationPct, totalYears)) : undefined,
    primaryMetricLabel: 'Final Year Monthly SIP',
    primaryMetricValue: Math.round(currentMonthly / (1 + annualStepUpPct / 100)),
    schedule,
  };
}

/**
 * 3. Target Amount SIP Calculator (required monthly SIP to reach target).
 */
export function calculateTargetAmountSIP(
  targetAmount: number,
  annualReturnPct: number,
  years: number,
  inflationPct = 0
): CalcResult {
  const months = Math.max(1, Math.round(years * 12));
  const r = annualReturnPct / 100 / 12;
  const inflationAdjustedTarget = inflationPct > 0 ? targetAmount * Math.pow(1 + inflationPct / 100, years) : targetAmount;

  let requiredMonthly = 0;
  if (r === 0) {
    requiredMonthly = inflationAdjustedTarget / months;
  } else {
    // FV = P * ((1+r)^n - 1)/r * (1+r)
    const factor = ((Math.pow(1 + r, months) - 1) / r) * (1 + r);
    requiredMonthly = inflationAdjustedTarget / factor;
  }

  const sipResult = calculateSIP(requiredMonthly, annualReturnPct, years, inflationPct);
  return {
    ...sipResult,
    totalValue: Math.round(inflationAdjustedTarget),
    estimatedReturns: Math.round(inflationAdjustedTarget - sipResult.investedAmount),
    primaryMetricLabel: 'Required Monthly SIP',
    primaryMetricValue: Math.round(requiredMonthly),
    secondaryNote:
      inflationPct > 0
        ? `Inflation-adjusted target: ${formatINR(inflationAdjustedTarget)}`
        : undefined,
  };
}

/**
 * 4. Target SIP with Existing Corpus.
 */
export function calculateTargetSipWithCorpus(
  targetAmount: number,
  existingCorpus: number,
  annualReturnPct: number,
  years: number,
  inflationPct = 0
): CalcResult {
  const months = Math.max(1, Math.round(years * 12));
  const r = annualReturnPct / 100 / 12;
  const adjustedTarget = inflationPct > 0 ? targetAmount * Math.pow(1 + inflationPct / 100, years) : targetAmount;
  const futureCorpus = existingCorpus * Math.pow(1 + r, months);
  const gap = Math.max(0, adjustedTarget - futureCorpus);

  let requiredMonthly = 0;
  if (gap > 0) {
    if (r === 0) {
      requiredMonthly = gap / months;
    } else {
      const factor = ((Math.pow(1 + r, months) - 1) / r) * (1 + r);
      requiredMonthly = gap / factor;
    }
  }

  let balance = existingCorpus;
  let invested = existingCorpus;
  const schedule: YearlyPoint[] = [];

  for (let m = 1; m <= months; m++) {
    invested += requiredMonthly;
    balance = (balance + requiredMonthly) * (1 + r);
    if (m % 12 === 0 || m === months) {
      const y = m / 12;
      schedule.push({
        year: Number(y.toFixed(1)),
        label: `Yr ${Math.ceil(y)}`,
        invested: Math.round(invested),
        returns: Math.round(balance - invested),
        totalValue: Math.round(balance),
      });
    }
  }

  return {
    investedAmount: Math.round(invested),
    estimatedReturns: Math.round(balance - invested),
    totalValue: Math.round(balance),
    primaryMetricLabel: 'Required Monthly SIP',
    primaryMetricValue: Math.round(requiredMonthly),
    secondaryNote:
      gap === 0
        ? `Your existing corpus alone grows to ${formatINR(futureCorpus)}, exceeding the target.`
        : `Existing corpus grows to ${formatINR(futureCorpus)}; SIP covers ${formatINR(gap)}.`,
    schedule,
  };
}

/**
 * 5. Target Lump Sum with Existing SIP.
 */
export function calculateTargetLumpSumWithExistingSIP(
  targetAmount: number,
  existingMonthlySip: number,
  annualReturnPct: number,
  years: number,
  inflationPct = 0
): CalcResult {
  const months = Math.max(1, Math.round(years * 12));
  const r = annualReturnPct / 100 / 12;
  const adjustedTarget = inflationPct > 0 ? targetAmount * Math.pow(1 + inflationPct / 100, years) : targetAmount;

  const sipOnlyFV =
    r === 0
      ? existingMonthlySip * months
      : existingMonthlySip * ((Math.pow(1 + r, months) - 1) / r) * (1 + r);

  const gap = Math.max(0, adjustedTarget - sipOnlyFV);
  const requiredLumpSum = gap > 0 ? gap / Math.pow(1 + r, months) : 0;

  let balance = requiredLumpSum;
  let invested = requiredLumpSum;
  const schedule: YearlyPoint[] = [];

  for (let m = 1; m <= months; m++) {
    invested += existingMonthlySip;
    balance = (balance + existingMonthlySip) * (1 + r);
    if (m % 12 === 0 || m === months) {
      const y = m / 12;
      schedule.push({
        year: Number(y.toFixed(1)),
        label: `Yr ${Math.ceil(y)}`,
        invested: Math.round(invested),
        returns: Math.round(balance - invested),
        totalValue: Math.round(balance),
      });
    }
  }

  return {
    investedAmount: Math.round(invested),
    estimatedReturns: Math.round(balance - invested),
    totalValue: Math.round(balance),
    primaryMetricLabel: 'Required Lump Sum Today',
    primaryMetricValue: Math.round(requiredLumpSum),
    secondaryNote:
      gap === 0
        ? `Your ongoing SIP alone reaches ${formatINR(sipOnlyFV)}, meeting the goal.`
        : `Ongoing SIP contributes ${formatINR(sipOnlyFV)}; Lump sum bridges ${formatINR(gap)}.`,
    schedule,
  };
}

/**
 * 6. Target Lump Sum Calculator.
 */
export function calculateTargetLumpSum(
  targetAmount: number,
  annualReturnPct: number,
  years: number,
  inflationPct = 0
): CalcResult {
  const adjustedTarget = inflationPct > 0 ? targetAmount * Math.pow(1 + inflationPct / 100, years) : targetAmount;
  const requiredLumpSum = adjustedTarget / Math.pow(1 + annualReturnPct / 100, years);
  const lumpRes = calculateLumpSum(requiredLumpSum, annualReturnPct, years, inflationPct);

  return {
    ...lumpRes,
    totalValue: Math.round(adjustedTarget),
    estimatedReturns: Math.round(adjustedTarget - requiredLumpSum),
    primaryMetricLabel: 'Required Lump Sum Today',
    primaryMetricValue: Math.round(requiredLumpSum),
    secondaryNote:
      inflationPct > 0 ? `Inflation-adjusted target: ${formatINR(adjustedTarget)}` : undefined,
  };
}

/**
 * 7. Lump Sum Calculator.
 */
export function calculateLumpSum(
  principal: number,
  annualReturnPct: number,
  years: number,
  inflationPct = 0
): CalcResult {
  const totalYears = Math.max(1, Math.round(years));
  const rate = annualReturnPct / 100;
  const schedule: YearlyPoint[] = [];

  for (let y = 1; y <= totalYears; y++) {
    const val = principal * Math.pow(1 + rate, y);
    schedule.push({
      year: y,
      label: `Yr ${y}`,
      invested: Math.round(principal),
      returns: Math.round(val - principal),
      totalValue: Math.round(val),
      realValue: inflationPct > 0 ? Math.round(adjustForInflation(val, inflationPct, y)) : undefined,
    });
  }

  const finalVal = principal * Math.pow(1 + rate, years);
  return {
    investedAmount: Math.round(principal),
    estimatedReturns: Math.round(finalVal - principal),
    totalValue: Math.round(finalVal),
    realValue: inflationPct > 0 ? Math.round(adjustForInflation(finalVal, inflationPct, years)) : undefined,
    schedule,
  };
}

/**
 * 8. Loan EMI Calculator.
 */
export function calculateLoanEMI(
  loanAmount: number,
  annualInterestPct: number,
  years: number
): CalcResult {
  const months = Math.max(1, Math.round(years * 12));
  const r = annualInterestPct / 100 / 12;
  const emi =
    r === 0
      ? loanAmount / months
      : (loanAmount * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);

  let remaining = loanAmount;
  let totalInterest = 0;
  let totalPrincipal = 0;
  const schedule: YearlyPoint[] = [];

  for (let m = 1; m <= months; m++) {
    const interest = remaining * r;
    const principal = Math.min(remaining, emi - interest);
    remaining = Math.max(0, remaining - principal);
    totalInterest += interest;
    totalPrincipal += principal;

    if (m % 12 === 0 || m === months) {
      const y = m / 12;
      schedule.push({
        year: Number(y.toFixed(1)),
        label: `Yr ${Math.ceil(y)}`,
        invested: Math.round(totalPrincipal),
        returns: Math.round(totalInterest),
        totalValue: Math.round(totalPrincipal + totalInterest),
        principalPaid: Math.round(totalPrincipal),
        interestPaid: Math.round(totalInterest),
        remainingLoan: Math.round(remaining),
      });
    }
  }

  return {
    investedAmount: Math.round(loanAmount),
    estimatedReturns: Math.round(totalInterest),
    totalValue: Math.round(loanAmount + totalInterest),
    primaryMetricLabel: 'Monthly EMI',
    primaryMetricValue: Math.round(emi),
    secondaryNote: 'Estimated Returns field displays Total Interest Payable.',
    schedule,
  };
}

/**
 * 9. Become a Crorepati Calculator.
 */
export function calculateCrorepati(
  currentAge: number,
  targetAge: number,
  targetCrores: number,
  existingSavings: number,
  annualReturnPct: number,
  inflationPct = 0
): CalcResult {
  const years = Math.max(1, targetAge - currentAge);
  const targetAmount = targetCrores * 1e7;
  const res = calculateTargetSipWithCorpus(targetAmount, existingSavings, annualReturnPct, years, inflationPct);
  return {
    ...res,
    secondaryNote:
      inflationPct > 0
        ? `To retain today's ₹${targetCrores} Cr purchasing power in ${years} years (${inflationPct}% inflation), nominal goal is ${formatINR(res.totalValue)}.`
        : `Time horizon: ${years} years to reach ${formatINR(targetAmount)}.`,
  };
}

/**
 * 10. SWP Return Calculator (with optional annual withdrawal increase).
 */
export function calculateSWP(
  initialCorpus: number,
  monthlyWithdrawal: number,
  annualReturnPct: number,
  years: number,
  annualIncreasePct = 0
): CalcResult {
  const totalYears = Math.max(1, Math.round(years));
  const r = annualReturnPct / 100 / 12;
  let balance = initialCorpus;
  let totalWithdrawn = 0;
  let currentWithdrawal = monthlyWithdrawal;
  let depletedAtMonth: number | null = null;
  const schedule: YearlyPoint[] = [];

  for (let y = 1; y <= totalYears; y++) {
    for (let m = 1; m <= 12; m++) {
      balance = balance * (1 + r);
      const payout = Math.min(Math.max(0, balance), currentWithdrawal);
      balance = Math.max(0, balance - payout);
      totalWithdrawn += payout;
      if (balance <= 0 && depletedAtMonth === null) {
        depletedAtMonth = (y - 1) * 12 + m;
      }
    }
    schedule.push({
      year: y,
      label: `Yr ${y}`,
      invested: Math.round(initialCorpus),
      returns: Math.round(totalWithdrawn),
      totalValue: Math.round(balance),
      withdrawn: Math.round(totalWithdrawn),
    });
    currentWithdrawal *= 1 + annualIncreasePct / 100;
  }

  return {
    investedAmount: Math.round(initialCorpus),
    estimatedReturns: Math.round(totalWithdrawn),
    totalValue: Math.round(balance),
    primaryMetricLabel: 'Total Amount Withdrawn',
    primaryMetricValue: Math.round(totalWithdrawn),
    secondaryNote: depletedAtMonth
      ? `Corpus exhausted after ${(depletedAtMonth / 12).toFixed(1)} years.`
      : `Final remaining corpus after ${totalYears} years: ${formatINR(balance)}.`,
    schedule,
  };
}

/**
 * 11. STP Return Calculator (fixed monthly transfer OR profit-only transfer).
 */
export function calculateSTP(
  initialSourceCorpus: number,
  monthlyTransfer: number,
  sourceReturnPct: number,
  targetReturnPct: number,
  years: number,
  profitOnly = false
): CalcResult {
  const totalYears = Math.max(1, Math.round(years));
  const rSource = sourceReturnPct / 100 / 12;
  const rTarget = targetReturnPct / 100 / 12;
  let sourceBal = initialSourceCorpus;
  let targetBal = 0;
  let totalTransferred = 0;
  const schedule: YearlyPoint[] = [];

  for (let y = 1; y <= totalYears; y++) {
    for (let m = 1; m <= 12; m++) {
      const sourceBeforeGrowth = sourceBal;
      sourceBal *= 1 + rSource;
      targetBal *= 1 + rTarget;

      let transfer = 0;
      if (profitOnly) {
        const profit = Math.max(0, sourceBal - initialSourceCorpus);
        transfer = Math.min(sourceBal, profit);
      } else {
        transfer = Math.min(sourceBal, monthlyTransfer);
      }

      if (sourceBeforeGrowth > 0 && transfer > 0) {
        sourceBal -= transfer;
        targetBal += transfer;
        totalTransferred += transfer;
      }
    }

    const totalCombined = sourceBal + targetBal;
    schedule.push({
      year: y,
      label: `Yr ${y}`,
      invested: Math.round(initialSourceCorpus),
      returns: Math.round(totalCombined - initialSourceCorpus),
      totalValue: Math.round(totalCombined),
      sourceBalance: Math.round(sourceBal),
      targetBalance: Math.round(targetBal),
    });
  }

  const finalTotal = sourceBal + targetBal;
  return {
    investedAmount: Math.round(initialSourceCorpus),
    estimatedReturns: Math.round(finalTotal - initialSourceCorpus),
    totalValue: Math.round(finalTotal),
    primaryMetricLabel: 'Total Transferred to Target',
    primaryMetricValue: Math.round(totalTransferred),
    secondaryNote: `Ending split — Source: ${formatINR(sourceBal)} · Target: ${formatINR(targetBal)}.`,
    schedule,
  };
}

/**
 * XIRR solver using Newton-Raphson with fallback bisection.
 * Returns annualized percentage (e.g., 14.25 for 14.25%) or null if unsolvable.
 */
export function calculateXIRR(cashFlows: CashFlow[]): number | null {
  if (cashFlows.length < 2) return null;
  const hasPos = cashFlows.some((cf) => cf.amount > 0);
  const hasNeg = cashFlows.some((cf) => cf.amount < 0);
  if (!hasPos || !hasNeg) return null;

  const sorted = [...cashFlows].sort((a, b) => a.date.getTime() - b.date.getTime());
  const t0 = sorted[0].date.getTime();
  const msPerYear = 365.25 * 24 * 60 * 60 * 1000;

  const npv = (rate: number): number =>
    sorted.reduce((sum, cf) => {
      const yrs = (cf.date.getTime() - t0) / msPerYear;
      return sum + cf.amount / Math.pow(1 + rate, yrs);
    }, 0);

  const dNpv = (rate: number): number =>
    sorted.reduce((sum, cf) => {
      const yrs = (cf.date.getTime() - t0) / msPerYear;
      if (yrs === 0) return sum;
      return sum - (yrs * cf.amount) / Math.pow(1 + rate, yrs + 1);
    }, 0);

  let rate = 0.12;
  for (let i = 0; i < 60; i++) {
    const f = npv(rate);
    const df = dNpv(rate);
    if (!Number.isFinite(f) || !Number.isFinite(df) || Math.abs(df) < 1e-12) break;
    const next = rate - f / df;
    if (next <= -0.99 || next > 10) break;
    if (Math.abs(next - rate) < 1e-7) {
      return Number((next * 100).toFixed(2));
    }
    rate = next;
  }

  // Fallback bisection in [-0.95, 5.0]
  let low = -0.95;
  let high = 5.0;
  let fLow = npv(low);
  let fHigh = npv(high);
  if (fLow * fHigh > 0) return null;

  for (let i = 0; i < 100; i++) {
    const mid = (low + high) / 2;
    const fMid = npv(mid);
    if (Math.abs(fMid) < 1e-6) return Number((mid * 100).toFixed(2));
    if (fLow * fMid < 0) {
      high = mid;
      fHigh = fMid;
    } else {
      low = mid;
      fLow = fMid;
    }
  }

  return Number((((low + high) / 2) * 100).toFixed(2));
}

/**
 * Compute CAGR from start/end values and years.
 */
export function calculateCAGR(startVal: number, endVal: number, years: number): number | null {
  if (startVal <= 0 || endVal <= 0 || years <= 0) return null;
  return Number(((Math.pow(endVal / startVal, 1 / years) - 1) * 100).toFixed(2));
}

/**
 * Compute annualized volatility, Sharpe ratio, and max drawdown from NAV series (chronological ascending).
 */
export function calculateRiskMetrics(
  navs: number[],
  riskFreeRatePct = 6.5,
  tradingDaysPerYear = 252
): {
  annualizedStdDev: number | null;
  sharpeRatio: number | null;
  maxDrawdown: number | null;
} {
  if (navs.length < 30) {
    return { annualizedStdDev: null, sharpeRatio: null, maxDrawdown: null };
  }

  const dailyReturns: number[] = [];
  let peak = navs[0];
  let maxDrawdown = 0;

  for (let i = 1; i < navs.length; i++) {
    const prev = navs[i - 1];
    const curr = navs[i];
    if (prev > 0 && curr > 0) {
      dailyReturns.push((curr - prev) / prev);
    }
    if (curr > peak) peak = curr;
    if (peak > 0) {
      const dd = ((curr - peak) / peak) * 100;
      if (dd < maxDrawdown) maxDrawdown = dd;
    }
  }

  if (dailyReturns.length < 20) {
    return { annualizedStdDev: null, sharpeRatio: null, maxDrawdown: Number(maxDrawdown.toFixed(2)) };
  }

  const mean = dailyReturns.reduce((s, x) => s + x, 0) / dailyReturns.length;
  const variance =
    dailyReturns.reduce((s, x) => s + Math.pow(x - mean, 2), 0) / (dailyReturns.length - 1);
  const stdDaily = Math.sqrt(variance);
  const annualizedStdDev = stdDaily * Math.sqrt(tradingDaysPerYear) * 100;
  const annualizedReturn = mean * tradingDaysPerYear * 100;
  const sharpeRatio =
    annualizedStdDev > 0 ? (annualizedReturn - riskFreeRatePct) / annualizedStdDev : null;

  return {
    annualizedStdDev: Number(annualizedStdDev.toFixed(2)),
    sharpeRatio: sharpeRatio !== null ? Number(sharpeRatio.toFixed(2)) : null,
    maxDrawdown: Number(maxDrawdown.toFixed(2)),
  };
}
