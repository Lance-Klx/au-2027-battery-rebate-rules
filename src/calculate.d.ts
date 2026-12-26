export interface CapacityTier {
  fromKwh: number;
  toKwh: number;
  weight: number;
}

export interface RebatePeriod {
  id: string;
  label: string;
  startDate: string;
  endDate: string;
  baseFactor: number;
  hardCapKwh: number;
  isIndicative: boolean;
  tiers: CapacityTier[];
}

export interface TierBreakdown {
  fromKwh: number;
  toKwh: number;
  weight: number;
  kwhInTier: number;
  weightedKwh: number;
}

export interface FederalRebateResult {
  periodId: string;
  periodLabel: string;
  usableKwh: number;
  eligibleUsableKwh: number;
  uncappedExcessKwh: number;
  weightedKwh: number;
  stcCount: number;
  stcPriceAud: number;
  rebateAud: number;
  isEligible: boolean;
  reason: string | null;
  tierBreakdown: TierBreakdown[];
}

export interface StepDownComparison {
  usableKwh: number;
  stcPriceAud: number;
  janFeb: FederalRebateResult;
  march: FederalRebateResult;
  q2: FederalRebateResult;
  q3: FederalRebateResult;
  lossJanFebToMarchAud: number;
  lossJanFebToQ2Aud: number;
  lossJanFebToQ3Aud: number;
}

export const SCHEDULE: {
  rulesVersion: string;
  lastUpdated: string;
  source: string;
  officialReferences: Array<{ authority: string; topic: string; url: string }>;
  disclaimer: string;
  stcConfig: {
    defaultNetPriceAud: number;
    minPriceAud: number;
    maxPriceAud: number;
    clearingHouseCapAud: number;
    typicalFairPassThroughRangeAud: [number, number];
    minEligibleUsableKwh: number;
  };
  waStateOverlay: {
    schemeName: string;
    stackableWithFederalStc: boolean;
    vppEnrolmentRequired: boolean;
    synergyMaxRebateAud: number;
    horizonPowerMaxRebateAud: number;
    zeroInterestLoanMaxAud: number;
    notes: string;
  };
  referenceBatteries: Array<{
    id: string;
    brand: string;
    model: string;
    usableKwh: number;
    nominalKwh: number;
    architecture: string;
  }>;
  periods: RebatePeriod[];
  stateComplianceCertificates: Array<{
    code: string;
    name: string;
    shortCode: string;
    certificateName: string;
    notes: string;
  }>;
};

export function clampStcPrice(stcPriceAudInput: number): number;
export function resolvePeriod(dateOrMonth: string): RebatePeriod;
export function getPeriodById(periodId: string): RebatePeriod;
export function calculateFederalRebateForPeriod(
  usableKwhInput: number,
  period: RebatePeriod,
  stcPriceAudInput?: number,
): FederalRebateResult;
export function calculateFederalRebate(
  usableKwh: number,
  dateOrMonth: string,
  stcPriceAud?: number,
): FederalRebateResult;
export function compare2027StepDowns(
  usableKwh: number,
  stcPriceAudInput?: number,
): StepDownComparison;
