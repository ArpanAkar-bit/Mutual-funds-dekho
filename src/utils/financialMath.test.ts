import test from 'node:test';
import assert from 'node:assert/strict';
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
  calculateXIRR,
  calculateCAGR,
  calculateRiskMetrics,
  formatINR,
} from './financialMath';

test('calculateSIP computes accurate annuity-due future value', () => {
  const res = calculateSIP(10000, 12, 10, 0);
  assert.equal(res.investedAmount, 1200000);
  // Annuity due: 10000 * (((1.01)^120 - 1) / 0.01) * 1.01 ≈ 23,23,391
  assert.ok(Math.abs(res.totalValue - 2323391) < 200, `Expected ~2323391 got ${res.totalValue}`);
  assert.equal(res.schedule.length, 10);
});

test('calculateTopUpSIP exceeds flat SIP when step-up > 0', () => {
  const flat = calculateSIP(10000, 12, 10);
  const topUp = calculateTopUpSIP(10000, 10, 12, 10);
  assert.ok(topUp.investedAmount > flat.investedAmount);
  assert.ok(topUp.totalValue > flat.totalValue);
});

test('calculateTargetAmountSIP round-trips back to target amount', () => {
  const target = 5000000;
  const t = calculateTargetAmountSIP(target, 12, 10, 0);
  const verify = calculateSIP(t.primaryMetricValue!, 12, 10, 0);
  assert.ok(Math.abs(verify.totalValue - target) < 1500);
});

test('calculateTargetSipWithCorpus handles fully funded corpus', () => {
  const res = calculateTargetSipWithCorpus(2000000, 1500000, 12, 10, 0);
  assert.equal(res.primaryMetricValue, 0);
});

test('calculateTargetLumpSumWithExistingSIP computes accurate bridge lump sum', () => {
  const res = calculateTargetLumpSumWithExistingSIP(5000000, 10000, 12, 10, 0);
  assert.ok((res.primaryMetricValue ?? 0) > 0);
  assert.ok(Math.abs(res.totalValue - 5000000) < 2000);
});

test('calculateLumpSum and calculateTargetLumpSum invert cleanly', () => {
  const res = calculateLumpSum(100000, 10, 5, 0);
  assert.equal(res.totalValue, 161051);
  const inv = calculateTargetLumpSum(161051, 10, 5, 0);
  assert.ok(Math.abs((inv.primaryMetricValue ?? 0) - 100000) < 5);
});

test('calculateLoanEMI computes standard mortgage EMI', () => {
  const res = calculateLoanEMI(5000000, 8.5, 20);
  // Standard EMI for 50L @ 8.5% for 20 yrs ≈ ₹43,391
  assert.ok(Math.abs((res.primaryMetricValue ?? 0) - 43391) < 10);
  assert.equal(res.schedule[res.schedule.length - 1].remainingLoan, 0);
});

test('calculateCrorepati calculates monthly SIP toward ₹1 Cr goal', () => {
  const res = calculateCrorepati(30, 45, 1, 0, 12, 0);
  assert.ok((res.primaryMetricValue ?? 0) > 19000 && (res.primaryMetricValue ?? 0) < 21000);
});

test('calculateSWP tracks withdrawals and exhaustion', () => {
  const sustainable = calculateSWP(10000000, 50000, 10, 10, 0);
  assert.ok(sustainable.totalValue > 0);
  assert.equal(sustainable.primaryMetricValue, 6000000);

  const depleting = calculateSWP(1000000, 50000, 6, 5, 0);
  assert.equal(depleting.totalValue, 0);
  assert.ok(depleting.secondaryNote?.includes('exhausted'));
});

test('calculateSTP transfers capital correctly in both fixed and profit-only modes', () => {
  const fixed = calculateSTP(1200000, 50000, 6, 12, 3, false);
  assert.ok((fixed.primaryMetricValue ?? 0) > 1000000);
  assert.ok(fixed.totalValue > 1200000);

  const profit = calculateSTP(1200000, 0, 7, 12, 3, true);
  assert.ok((profit.primaryMetricValue ?? 0) > 0);
  assert.ok(profit.totalValue > 1200000);
});

test('calculateXIRR returns accurate annualized rate', () => {
  const xirr = calculateXIRR([
    { amount: -100000, date: new Date('2024-01-01') },
    { amount: 112000, date: new Date('2025-01-01') },
  ]);
  assert.ok(xirr !== null && Math.abs(xirr - 12.0) < 0.2);
});

test('calculateCAGR and calculateRiskMetrics compute valid analytics', () => {
  assert.equal(calculateCAGR(100, 121, 2), 10);
  const series = Array.from({ length: 60 }, (_, i) => 100 + i * 0.5 + (i % 2 === 0 ? 1 : -1));
  const risk = calculateRiskMetrics(series);
  assert.ok(risk.annualizedStdDev !== null && risk.annualizedStdDev > 0);
  assert.ok(risk.maxDrawdown !== null && risk.maxDrawdown <= 0);
});

test('formatINR formats Indian lakh and crore notation', () => {
  assert.equal(formatINR(12500000, true), '₹1.25 Cr');
  assert.equal(formatINR(450000, true), '₹4.50 L');
  assert.ok(formatINR(100000).includes('1,00,000'));
});
