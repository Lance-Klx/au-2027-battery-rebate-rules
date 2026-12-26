import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import {
  SCHEDULE,
  calculateFederalRebate,
  clampStcPrice,
  compare2027StepDowns,
  resolvePeriod,
} from '../src/calculate.mjs';

test('rulesVersion and official references metadata are present and synced', () => {
  assert.equal(SCHEDULE.rulesVersion, '2026-12-11-v1');
  assert.ok(SCHEDULE.officialReferences.length >= 3);
  assert.equal(SCHEDULE.waStateOverlay.synergyMaxRebateAud, 1300);
  assert.equal(SCHEDULE.waStateOverlay.horizonPowerMaxRebateAud, 3800);
  assert.equal(SCHEDULE.waStateOverlay.vppEnrolmentRequired, true);
  assert.equal(SCHEDULE.referenceBatteries.length, 10);
});

test('stcPriceAud clamping protects against NaN, negative, and out-of-range inputs', () => {
  assert.equal(clampStcPrice(Number.NaN), 38);
  assert.equal(clampStcPrice(-10), 35);
  assert.equal(clampStcPrice(99), 40);
  assert.equal(clampStcPrice(37.5), 37.5);
  const c = calculateFederalRebate(24, '2027-02-15', Number.NaN);
  assert.equal(c.stcPriceAud, 38);
  assert.equal(c.rebateAud, 4332);
});

test('date boundary resolution across 1 Mar, 1 Apr, 1 Jul 2027 and 2030 closure', () => {
  assert.equal(resolvePeriod('2027-02-28').id, '2027_jan_feb');
  assert.equal(resolvePeriod('2027-03-01').id, '2027_mar');
  assert.equal(resolvePeriod('2027-03-31').id, '2027_mar');
  assert.equal(resolvePeriod('2027-04-01').id, '2027_q2');
  assert.equal(resolvePeriod('2027-07-01').id, '2027_q3');
  assert.equal(resolvePeriod('2030-01-01').id, '2030_closed');
});

test('tierBreakdown and uncappedExcessKwh expose transparent step-by-step maths', () => {
  const feb24 = calculateFederalRebate(24.0, '2027-02-15', 38);
  assert.equal(feb24.tierBreakdown.length, 3);
  assert.equal(feb24.tierBreakdown[0].kwhInTier, 14);
  assert.equal(feb24.tierBreakdown[0].weightedKwh, 14);
  assert.equal(feb24.tierBreakdown[1].kwhInTier, 10);
  assert.equal(feb24.tierBreakdown[1].weightedKwh, 6);
  assert.equal(feb24.weightedKwh, 20);
  assert.equal(feb24.uncappedExcessKwh, 0);

  const q2_30 = calculateFederalRebate(30.0, '2027-04-15', 38);
  assert.equal(q2_30.eligibleUsableKwh, 25);
  assert.equal(q2_30.uncappedExcessKwh, 5);
  assert.equal(q2_30.stcCount, 86);
});

test('13.5 kWh (Tesla Powerwall 3): A$0 drop on 1 Mar, -A$342 on 1 Apr, -A$646 on 1 Jul', () => {
  const c = compare2027StepDowns(13.5, 38);
  assert.equal(c.janFeb.stcCount, 76);
  assert.equal(c.janFeb.rebateAud, 2888);
  assert.equal(c.march.stcCount, 76);
  assert.equal(c.lossJanFebToMarchAud, 0);
  assert.equal(c.q2.stcCount, 67);
  assert.equal(c.q2.rebateAud, 2546);
  assert.equal(c.lossJanFebToQ2Aud, 342);
  assert.equal(c.q3.stcCount, 59);
  assert.equal(c.q3.rebateAud, 2242);
  assert.equal(c.lossJanFebToQ3Aud, 646);
});

test('16.0 kWh (SigenStor 16): -A$114 on 1 Mar, -A$494 on 1 Apr, -A$836 on 1 Jul', () => {
  const c = compare2027StepDowns(16.0, 38);
  assert.equal(c.janFeb.rebateAud, 3268);
  assert.equal(c.march.rebateAud, 3154);
  assert.equal(c.lossJanFebToMarchAud, 114);
  assert.equal(c.q2.rebateAud, 2774);
  assert.equal(c.lossJanFebToQ2Aud, 494);
  assert.equal(c.q3.rebateAud, 2432);
  assert.equal(c.lossJanFebToQ3Aud, 836);
});

test('24.0 kWh (SigenStor 24): -A$684 on 1 Mar, -A$1,102 on 1 Apr, -A$1,520 on 1 Jul', () => {
  const c = compare2027StepDowns(24.0, 38);
  assert.equal(c.janFeb.stcCount, 114);
  assert.equal(c.janFeb.rebateAud, 4332);
  assert.equal(c.march.stcCount, 96);
  assert.equal(c.march.rebateAud, 3648);
  assert.equal(c.lossJanFebToMarchAud, 684);
  assert.equal(c.q2.stcCount, 85);
  assert.equal(c.q2.rebateAud, 3230);
  assert.equal(c.lossJanFebToQ2Aud, 1102);
  assert.equal(c.q3.stcCount, 74);
  assert.equal(c.q3.rebateAud, 2812);
  assert.equal(c.lossJanFebToQ3Aud, 1520);
});

test('25.0 kWh (Sungrow SBH250) and 30.0 kWh (above 25 kWh Q2 hard cap)', () => {
  const c25 = compare2027StepDowns(25.0, 38);
  assert.equal(c25.janFeb.rebateAud, 4446);
  assert.equal(c25.march.rebateAud, 3724);
  assert.equal(c25.q2.rebateAud, 3268);
  assert.equal(c25.q3.rebateAud, 2888);

  const c30 = compare2027StepDowns(30.0, 38);
  assert.equal(c30.janFeb.rebateAud, 4902);
  assert.equal(c30.march.rebateAud, 3990);
  assert.equal(c30.q2.stcCount, c25.q2.stcCount);
  assert.equal(c30.q2.rebateAud, 3268);
  assert.equal(c30.lossJanFebToQ2Aud, 1634);
  assert.equal(c30.lossJanFebToQ3Aud, 2014);
});

test('ineligibility below 5.0 kWh and after 1 Jan 2030', () => {
  const small = calculateFederalRebate(4.9, '2027-02-15', 38);
  assert.equal(small.isEligible, false);
  assert.equal(small.rebateAud, 0);

  const closed = calculateFederalRebate(13.5, '2030-01-01', 38);
  assert.equal(closed.isEligible, false);
  assert.equal(closed.rebateAud, 0);
});

test('all 8 Australian states and territories have unique compliance certificate codes', () => {
  assert.equal(SCHEDULE.stateComplianceCertificates.length, 8);
  const codes = new Set(SCHEDULE.stateComplianceCertificates.map((s) => s.code));
  assert.equal(codes.size, 8);
});

test('CLI outputs verified 24 kWh step-down table and CSV matches calculator', () => {
  const out = execFileSync(process.execPath, ['src/cli.mjs', '24', '38'], { encoding: 'utf8' });
  assert.match(out, /A\$4,332/);
  assert.match(out, /-A\$1,102/);

  const csv = readFileSync(new URL('../data/2027-rebate-comparison.csv', import.meta.url), 'utf8');
  assert.match(csv, /24\.0,"Sigenergy SigenStor 24 \(3-module\)",38,114,4332,96,3648,684,85,3230,1102,74,2812,1520/);
});
