# Australia 2027 Home Battery Rebate Rules (Cheaper Home Batteries Program / SRES)

Open, machine-readable JSON dataset (`data/2027-stc-schedule.json`) and zero-dependency ESM reference calculator (`src/calculate.mjs`) for Australia's **2027 Cheaper Home Batteries Program** federal Small-scale Technology Certificate (STC) step-downs (modelled on the 11 December 2026 announcement; subject to final regulations).

Maintained by **[SolarCostIQ](https://www.solarcostiq.com/)** — independent Australian home battery rebate calculator, [Live AU Battery Price Index](https://www.solarcostiq.com/au-battery-price-index), and [methodology documentation](https://www.solarcostiq.com/methodology).

![Australia 2027 Home Battery Rebate Step-Down Cliff Chart](https://www.solarcostiq.com/images/au-2027-battery-rebate-cliff-chart.png)

## Quick Start (Zero Dependencies, Node 18+)

```js
import { compare2027StepDowns, calculateFederalRebate } from './src/calculate.mjs';

// Compare 1 Jan-Feb vs 1 Mar vs 1 Apr (Q2) vs 1 Jul (Q3) 2027 for a 24 kWh battery at A$38/STC
const result = compare2027StepDowns(24.0, 38);
console.log({
  janFebAud: result.janFeb.rebateAud,       // 4332 (114 STCs)
  marchAud: result.march.rebateAud,         // 3648 (96 STCs)
  q2AprAud: result.q2.rebateAud,            // 3230 (85 STCs)
  dropFebToAprAud: result.lossJanFebToQ2Aud // 1102
});

// Check an exact state compliance certificate issue date
console.log(calculateFederalRebate(13.5, '2027-04-01', 38));
```

Run the test suite:

```bash
npm test
```

## Core CER Whole-STC Formula

```text
Weighted Usable kWh = Sum(Eligible kWh in Tier * Tier Weight)
STC Count           = floor(Weighted Usable kWh * Quarterly Base Factor)
Estimated Rebate    = STC Count * Net STC Price (typically A$36-A$38.50/STC; clearing house cap A$40)
```

- **Minimum eligible capacity:** `5.0 kWh` CEC-listed usable capacity (never nominal kWh).
- **Legal lock-in date:** Eligibility locks strictly on installation commissioning and the issue date of the state electrical compliance certificate (**not** the quote signing or deposit date).

## 2027 Federal Step-Down Schedule

| Period | Base Factor | Usable Cap | Tier Weights (Usable kWh) | Key Change |
| :--- | :---: | :---: | :--- | :--- |
| **1 Jan – 28 Feb 2027** | `5.7` | `50 kWh` | `0–14`: 100% · `>14–28`: 60% · `>28–50`: 15% | Last pre-step-down window |
| **1 Mar – 31 Mar 2027** | `5.7` | `50 kWh` | `0–14`: 100% · `>14–28`: **30%** · `>28–50`: 15% | `>14–28 kWh` tier halves (`<=14 kWh` loses A$0) |
| **1 Apr – 30 Jun 2027 (Q2)** | **`5.0`** | **`25 kWh`** | `0–14`: 100% · `>14–25`: 30% · `>25`: **0%** | Base factor drops + 25 kWh hard cap |
| **1 Jul – 30 Sep 2027 (Q3)** | **`4.4`** | `25 kWh` | `0–14`: 100% · `>14–25`: 30% · `>25`: 0% | Quarterly taper continues |

## Verified Reference Outputs (at A$38/STC)

| Usable kWh | Jan–Feb 2027 | Mar 2027 (Drop) | Q2: 1 Apr 2027 (Drop vs Feb) | Q3: 1 Jul 2027 (Drop vs Feb) |
| ---: | ---: | ---: | ---: | ---: |
| **13.5 kWh** | 76 STCs (A$2,888) | 76 STCs (A$0) | 67 STCs (-A$342) | 59 STCs (-A$646) |
| **14.0 kWh** | 79 STCs (A$3,002) | 79 STCs (A$0) | 70 STCs (-A$342) | 61 STCs (-A$684) |
| **16.0 kWh** | 86 STCs (A$3,268) | 83 STCs (-A$114) | 73 STCs (-A$494) | 64 STCs (-A$836) |
| **24.0 kWh** | 114 STCs (A$4,332) | 96 STCs (-A$684) | 85 STCs (-A$1,102) | 74 STCs (-A$1,520) |
| **25.0 kWh** | 117 STCs (A$4,446) | 98 STCs (-A$722) | 86 STCs (-A$1,178) | 76 STCs (-A$1,558) |
| **30.0 kWh** | 129 STCs (A$4,902) | 105 STCs (-A$912) | 86 STCs (-A$1,634) | 76 STCs (-A$2,014) |

## Australian State Electrical Compliance Certificates

| State | Short Code | Official Certificate Name |
| :---: | :---: | :--- |
| **NSW** | `CCEW` | Certificate of Compliance for Electrical Work |
| **VIC** | `COES` | Certificate of Electrical Safety |
| **QLD** | `CTC` | Certificate of Testing and Compliance |
| **WA** | `ESC` | Electrical Safety Certificate |
| **SA** | `eCoC` | Electronic Certificate of Compliance |
| **TAS** | `CEC` | Certificate of Electrical Compliance |
| **ACT** | `CES` | Certificate of Electrical Safety |
| **NT** | `CoC` | Certificate of Compliance |

## Interactive Tools & Benchmarks
- **2027 Rebate Step-Down Calculator:** https://www.solarcostiq.com/
- **Privacy-First Quote PDF Auditor (Zero Phone Numbers):** https://www.solarcostiq.com/quote-audit
- **Live AU Battery Price Index (All 8 States):** https://www.solarcostiq.com/au-battery-price-index
- **4-Season Battery Sizing & 10-Year Payback Simulator:** https://www.solarcostiq.com/battery-sizing-payback-calculator
- **Printable 12-Point Quote Checklist:** https://www.solarcostiq.com/solar-battery-quote-checklist-australia

## License & Disclaimer
Released under the MIT License. General informational reference only; always verify final STC eligibility with your CEC/SAA-accredited installer.
