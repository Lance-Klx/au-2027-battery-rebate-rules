import { writeFileSync } from 'node:fs';
import { SCHEDULE, compare2027StepDowns } from '../src/calculate.mjs';

const STANDARD_SIZES = [5, 10, 13.5, 14, 15, 16, 20, 24, 25, 30, 40, 50];
const MODEL_BY_KWH = new Map(
  SCHEDULE.referenceBatteries.map((b) => [b.usableKwh, `${b.brand} ${b.model}`]),
);

const allKwh = Array.from(
  new Set([...STANDARD_SIZES, ...SCHEDULE.referenceBatteries.map((b) => b.usableKwh)]),
).sort((a, b) => a - b);

const headers = [
  'usable_kwh',
  'example_model',
  'stc_price_aud',
  'jan_feb_2027_stcs',
  'jan_feb_2027_rebate_aud',
  'mar_2027_stcs',
  'mar_2027_rebate_aud',
  'drop_1_mar_aud',
  'q2_apr_2027_stcs',
  'q2_apr_2027_rebate_aud',
  'drop_1_apr_vs_feb_aud',
  'q3_jul_2027_stcs',
  'q3_jul_2027_rebate_aud',
  'drop_1_jul_vs_feb_aud',
];

const lines = [headers.join(',')];
for (const kwh of allKwh) {
  const c = compare2027StepDowns(kwh, 38);
  const example = MODEL_BY_KWH.get(kwh) ?? (kwh > 25 ? 'Above 25 kWh Q2 hard cap' : 'Standard usable size');
  lines.push(
    [
      kwh.toFixed(1),
      `"${example}"`,
      38,
      c.janFeb.stcCount,
      c.janFeb.rebateAud,
      c.march.stcCount,
      c.march.rebateAud,
      c.lossJanFebToMarchAud,
      c.q2.stcCount,
      c.q2.rebateAud,
      c.lossJanFebToQ2Aud,
      c.q3.stcCount,
      c.q3.rebateAud,
      c.lossJanFebToQ3Aud,
    ].join(','),
  );
}

const outPath = new URL('../data/2027-rebate-comparison.csv', import.meta.url);
writeFileSync(outPath, lines.join('\n') + '\n', 'utf8');
console.log(`Generated ${lines.length - 1} rows -> data/2027-rebate-comparison.csv`);
