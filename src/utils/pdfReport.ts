import { jsPDF } from 'jspdf';
import { formatINR, CalcResult } from './financialMath';

export function downloadCalculatorPDF(
  title: string,
  inputs: Array<{ label: string; value: string }>,
  result: CalcResult
): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });

  doc.setFillColor(1, 41, 105);
  doc.rect(0, 0, 595, 76, 'F');
  doc.setFillColor(1, 179, 219);
  doc.rect(0, 72, 595, 4, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text('Mutual Funds Dekho', 40, 36);
  doc.setFontSize(10);
  doc.setTextColor(203, 219, 235);
  doc.text('The Stotram Moneymart  |  AMFI-Registered Distributor (ARN-347083)', 40, 56);

  doc.setTextColor(1, 41, 105);
  doc.setFontSize(16);
  doc.text(title, 40, 114);

  doc.setFontSize(9);
  doc.setTextColor(90, 107, 130);
  doc.text(`Generated on: ${new Date().toLocaleDateString('en-IN', { dateStyle: 'long' })}`, 40, 132);

  let y = 162;
  doc.setDrawColor(220, 229, 239);
  doc.line(40, y - 10, 555, y - 10);

  doc.setFontSize(11);
  doc.setTextColor(1, 41, 105);
  doc.text('Assumptions', 40, y);
  y += 18;

  doc.setFontSize(10);
  inputs.forEach((inp) => {
    doc.setTextColor(90, 107, 130);
    doc.text(inp.label, 40, y);
    doc.setTextColor(1, 41, 105);
    doc.text(inp.value, 320, y);
    y += 18;
  });

  y += 10;
  doc.line(40, y - 10, 555, y - 10);
  doc.setFontSize(11);
  doc.setTextColor(1, 41, 105);
  doc.text('Illustrative Projection Summary', 40, y);
  y += 22;

  const summaryRows = [
    { label: 'Total Invested / Principal', value: formatINR(result.investedAmount) },
    { label: 'Estimated Returns / Payout', value: formatINR(result.estimatedReturns) },
    { label: 'Projected Ending Value', value: formatINR(result.totalValue) },
  ];
  if (result.primaryMetricLabel && result.primaryMetricValue !== undefined) {
    summaryRows.unshift({
      label: result.primaryMetricLabel,
      value: formatINR(result.primaryMetricValue),
    });
  }
  if (result.realValue !== undefined) {
    summaryRows.push({
      label: 'Inflation-Adjusted Value (Today’s INR)',
      value: formatINR(result.realValue),
    });
  }

  summaryRows.forEach((row) => {
    doc.setFontSize(10);
    doc.setTextColor(90, 107, 130);
    doc.text(row.label, 40, y);
    doc.setTextColor(0, 119, 163);
    doc.text(row.value, 320, y);
    y += 20;
  });

  y += 16;
  doc.line(40, y - 10, 555, y - 10);
  doc.setFontSize(11);
  doc.setTextColor(1, 41, 105);
  doc.text('Year-by-Year Schedule', 40, y);
  y += 18;

  doc.setFontSize(9);
  doc.setTextColor(90, 107, 130);
  doc.text('Period', 40, y);
  doc.text('Invested / Principal', 140, y);
  doc.text('Returns / Payout', 290, y);
  doc.text('Total / Balance', 430, y);
  y += 14;

  result.schedule.slice(0, 22).forEach((pt) => {
    if (y > 740) return;
    doc.setTextColor(1, 41, 105);
    doc.text(pt.label, 40, y);
    doc.text(formatINR(pt.invested), 140, y);
    doc.text(formatINR(pt.returns), 290, y);
    doc.text(formatINR(pt.totalValue), 430, y);
    y += 15;
  });

  doc.setFontSize(8);
  doc.setTextColor(90, 107, 130);
  const disclaimer =
    'Disclaimer: Figures shown above are purely illustrative mathematical projections based on assumed rates of return and are not guaranteed. Mutual Fund and SIF investments are subject to market risks. Read all scheme related documents carefully. Mutual Funds Dekho (The Stotram Moneymart) is an AMFI-Registered Distributor (ARN-347083), not a SEBI-registered Investment Adviser.';
  const lines = doc.splitTextToSize(disclaimer, 515);
  doc.text(lines, 40, 780);

  doc.save(`${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`);
}
