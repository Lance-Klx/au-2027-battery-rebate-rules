#!/usr/bin/env node
import { SCHEDULE, compare2027StepDowns } from './calculate.mjs';

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  console.log('Usage: npx au-2027-battery-rebate-rules [usableKwh=24] [stcPriceAud=38]');
  console.log('Example: npx au-2027-battery-rebate-rules 24 38');
  process.exit(0);
}

const usableKwh = args[0] !== undefined ? Number(args[0]) : 24;
const stcPrice = args[1] !== undefined ? Number(args[1]) : SCHEDULE.stcConfig.defaultNetPriceAud;
const res = compare2027StepDowns(usableKwh, stcPrice);

const fmtAud = (n) => `A$${Math.round(n).toLocaleString('en-AU')}`;

console.log(
  `\nAustralia 2027 Federal Battery Rebate (Rules ${SCHEDULE.rulesVersion}) — ${res.usableKwh} kWh usable @ A$${res.stcPriceAud}/STC`,
);
console.log('─'.repeat(84));
console.log(
  `${'Period'.padEnd(28)}${'Weighted kWh'.padStart(14)}${'Whole STCs'.padStart(12)}${'Rebate'.padStart(13)}${'Drop vs Feb'.padStart(15)}`,
);
console.log('─'.repeat(84));

const rows = [
  { item: res.janFeb, drop: 0 },
  { item: res.march, drop: res.lossJanFebToMarchAud },
  { item: res.q2, drop: res.lossJanFebToQ2Aud },
  { item: res.q3, drop: res.lossJanFebToQ3Aud },
];

for (const { item, drop } of rows) {
  const dropStr = drop === 0 ? 'A$0' : `-${fmtAud(drop)}`;
  console.log(
    `${item.periodLabel.padEnd(28)}${item.weightedKwh.toFixed(2).padStart(14)}${String(item.stcCount).padStart(12)}${fmtAud(item.rebateAud).padStart(13)}${dropStr.padStart(15)}`,
  );
}

console.log('─'.repeat(84));
console.log('Lock-in date: state electrical compliance certificate (CCEW/COES/CTC/ESC/eCoC/CEC/CES/CoC), NOT deposit date.');
console.log('Interactive calculator & quote auditor: https://www.solarcostiq.com/\n');
