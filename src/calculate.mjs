import { readFileSync } from 'node:fs';

const scheduleUrl = new URL('../data/2027-stc-schedule.json', import.meta.url);
export const SCHEDULE = JSON.parse(readFileSync(scheduleUrl, 'utf8'));

export function clampStcPrice(stcPriceAudInput) {
  const { defaultNetPriceAud, minPriceAud, maxPriceAud } = SCHEDULE.stcConfig;
  const num = Number(stcPriceAudInput);
  if (!Number.isFinite(num)) return defaultNetPriceAud;
  return Math.min(maxPriceAud, Math.max(minPriceAud, num));
}

function normaliseIsoDate(dateOrMonth) {
  const trimmed = String(dateOrMonth ?? '').trim();
  if (/^\d{4}-\d{2}$/.test(trimmed)) return `${trimmed}-15`;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  return '2027-01-15';
}

export function resolvePeriod(dateOrMonth) {
  const isoDate = normaliseIsoDate(dateOrMonth);
  const periods = SCHEDULE.periods;
  if (isoDate < periods[0].startDate) return periods[0];
  return (
    periods.find((p) => isoDate >= p.startDate && isoDate <= p.endDate) ??
    periods[periods.length - 1]
  );
}

export function getPeriodById(periodId) {
  const found = SCHEDULE.periods.find((p) => p.id === periodId);
  if (!found) throw new Error(`Unknown rebate period id: ${periodId}`);
  return found;
}

export function calculateFederalRebateForPeriod(
  usableKwhInput,
  period,
  stcPriceAudInput = SCHEDULE.stcConfig.defaultNetPriceAud,
) {
  const stcPriceAud = clampStcPrice(stcPriceAudInput);
  const parsedKwh = Number(usableKwhInput);
  const usableKwh = Number.isFinite(parsedKwh) ? Math.max(0, parsedKwh) : 0;
  const minKwh = SCHEDULE.stcConfig.minEligibleUsableKwh;

  if (period.baseFactor <= 0 || period.hardCapKwh <= 0) {
    return {
      periodId: period.id,
      periodLabel: period.label,
      usableKwh,
      eligibleUsableKwh: 0,
      uncappedExcessKwh: usableKwh,
      weightedKwh: 0,
      stcCount: 0,
      stcPriceAud,
      rebateAud: 0,
      isEligible: false,
      reason: 'Program closed from 1 January 2030.',
      tierBreakdown: [],
    };
  }

  if (usableKwh < minKwh) {
    return {
      periodId: period.id,
      periodLabel: period.label,
      usableKwh,
      eligibleUsableKwh: 0,
      uncappedExcessKwh: 0,
      weightedKwh: 0,
      stcCount: 0,
      stcPriceAud,
      rebateAud: 0,
      isEligible: false,
      reason: `Minimum eligible usable capacity is ${minKwh} kWh.`,
      tierBreakdown: [],
    };
  }

  const eligibleUsableKwh = Math.min(usableKwh, period.hardCapKwh);
  const uncappedExcessKwh = Math.max(0, Number((usableKwh - period.hardCapKwh).toFixed(4)));

  const tierBreakdown = period.tiers.map((tier) => {
    const kwhInTier = Math.max(0, Math.min(eligibleUsableKwh, tier.toKwh) - tier.fromKwh);
    const weightedKwh = Number((kwhInTier * tier.weight).toFixed(6));
    return {
      fromKwh: tier.fromKwh,
      toKwh: tier.toKwh,
      weight: tier.weight,
      kwhInTier: Number(kwhInTier.toFixed(4)),
      weightedKwh,
    };
  });

  const weightedKwh = Number(
    tierBreakdown.reduce((acc, item) => acc + item.weightedKwh, 0).toFixed(6),
  );

  // CER SRES rules truncate fractional certificates down to whole STCs
  const stcCount = Math.floor(weightedKwh * period.baseFactor + 1e-9);
  const rebateAud = Math.round(stcCount * stcPriceAud);

  return {
    periodId: period.id,
    periodLabel: period.label,
    usableKwh,
    eligibleUsableKwh,
    uncappedExcessKwh,
    weightedKwh,
    stcCount,
    stcPriceAud,
    rebateAud,
    isEligible: true,
    reason: null,
    tierBreakdown,
  };
}

export function calculateFederalRebate(
  usableKwh,
  dateOrMonth,
  stcPriceAud = SCHEDULE.stcConfig.defaultNetPriceAud,
) {
  return calculateFederalRebateForPeriod(usableKwh, resolvePeriod(dateOrMonth), stcPriceAud);
}

export function compare2027StepDowns(
  usableKwh,
  stcPriceAudInput = SCHEDULE.stcConfig.defaultNetPriceAud,
) {
  const stcPriceAud = clampStcPrice(stcPriceAudInput);
  const janFeb = calculateFederalRebateForPeriod(usableKwh, getPeriodById('2027_jan_feb'), stcPriceAud);
  const march = calculateFederalRebateForPeriod(usableKwh, getPeriodById('2027_mar'), stcPriceAud);
  const q2 = calculateFederalRebateForPeriod(usableKwh, getPeriodById('2027_q2'), stcPriceAud);
  const q3 = calculateFederalRebateForPeriod(usableKwh, getPeriodById('2027_q3'), stcPriceAud);

  return {
    usableKwh: janFeb.usableKwh,
    stcPriceAud,
    janFeb,
    march,
    q2,
    q3,
    lossJanFebToMarchAud: janFeb.rebateAud - march.rebateAud,
    lossJanFebToQ2Aud: janFeb.rebateAud - q2.rebateAud,
    lossJanFebToQ3Aud: janFeb.rebateAud - q3.rebateAud,
  };
}
