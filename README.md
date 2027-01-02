# Australia 2027 Home Battery Rebate Rules (Cheaper Home Batteries Program / SRES)

[![CI](https://github.com/Lance-Klx/au-2027-battery-rebate-rules/actions/workflows/ci.yml/badge.svg)](https://github.com/Lance-Klx/au-2027-battery-rebate-rules/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/au-2027-battery-rebate-rules.svg)](https://www.npmjs.com/package/au-2027-battery-rebate-rules)
[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25723779.svg)](https://doi.org/10.5281/zenodo.25723779)
[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](LICENSE)
[![Rules Version](https://img.shields.io/badge/Rules-2026--12--11--v1-blue.svg)](CHANGELOG.md)

Open, machine-readable dataset (**JSON** + **Excel/Sheets CSV**), TypeScript-typed zero-dependency ESM calculator, and CLI for Australia's **2027 Cheaper Home Batteries Program** federal Small-scale Technology Certificate (STC) step-downs (modelled on the 11 December 2026 federal announcement; subject to final regulations).

Maintained by **[SolarCostIQ](https://www.solarcostiq.com/)** — independent Australian home battery rebate calculator, [Live AU Battery Price Index](https://www.solarcostiq.com/au-battery-price-index), and [methodology documentation](https://www.solarcostiq.com/methodology).

![Australia 2027 Home Battery Rebate Step-Down Cliff Chart](https://www.solarcostiq.com/images/au-2027-battery-rebate-cliff-chart.png)

## Downloads for Journalists, Bloggers & Analysts
- **Spreadsheet CSV (5–50 kWh + 10 popular AU models):** [`data/2027-rebate-comparison.csv`](data/2027-rebate-comparison.csv)
- **Full JSON Rules Schedule (2026–2030 + 8 States + WA Overlay):** [`data/2027-stc-schedule.json`](data/2027-stc-schedule.json)
- **Free Chart Embed (HTML for WordPress / Blogs):**
```html
<figure>
  <a href="https://www.solarcostiq.com/au-battery-price-index"><img src="https://www.solarcostiq.com/images/au-2027-battery-rebate-cliff-chart.png" alt="Australia 2027 Home Battery Rebate Step-Down Cliff Chart" style="max-width:100%;height:auto;border-radius:8px;" /></a>
  <figcaption>2027 Australian federal battery STC step-downs at A$38/STC. Source: <a href="https://www.solarcostiq.com/au-battery-price-index">SolarCostIQ Live AU Battery Price Index</a>.</figcaption>
</figure>
```

## Quick Start

### 1. CLI (Node 18+, Zero Dependencies)
```bash
npx au-2027-battery-rebate-rules 24 38
```

### 2. JavaScript / TypeScript (ESM + `.d.ts` included)
```bash
npm install au-2027-battery-rebate-rules
```
```js
import { compare2027StepDowns, calculateFederalRebate } from 'au-2027-battery-rebate-rules';

const result = compare2027StepDowns(24.0, 38);
console.log({
  janFebAud: result.janFeb.rebateAud,       // 4332 (114 STCs)
  marchAud: result.march.rebateAud,         // 3648 (96 STCs)
  q2AprAud: result.q2.rebateAud,            // 3230 (85 STCs)
  dropFebToAprAud: result.lossJanFebToQ2Aud // 1102
});

// Inspect transparent tier-by-tier breakdown on an exact compliance certificate date
console.log(calculateFederalRebate(30.0, '2027-04-01', 38));
```

### 3. Python (Standard Library Only — No `pip install` Needed)
```python
import json, math
from pathlib import Path

schedule = json.loads(Path("data/2027-stc-schedule.json").read_text())
period = next(p for p in schedule["periods"] if p["id"] == "2027_q2")  # 1 Apr 2027
usable = min(24.0, period["hardCapKwh"])
weighted = sum(max(0.0, min(usable, t["toKwh"]) - t["fromKwh"]) * t["weight"] for t in period["tiers"])
stcs = math.floor(weighted * period["baseFactor"] + 1e-9)
print(f"24 kWh in Q2 2027: {stcs} STCs = A${stcs * 38:,}")  # 85 STCs = A$3,230
```

Run tests locally:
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
- **WA state stacking:** Western Australia homeowners can stack the **WA Residential Battery Scheme** (up to **A$1,300 Synergy** / **A$3,800 Horizon Power** + up to A$10,000 zero-interest loan) if enrolling in an approved VPP. Eastern states require VPP-capable hardware only (no mandatory VPP enrolment for federal STCs).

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

## Official Policy References
- [DCCEEW — Cheaper Home Batteries Program](https://www.dcceew.gov.au/energy/programs/cheaper-home-batteries)
- [Clean Energy Regulator — Small-scale Renewable Energy Scheme (SRES)](https://cer.gov.au/schemes/renewable-energy-target/small-scale-renewable-energy-scheme)
- [WA Government — WA Residential Battery Scheme](https://www.wa.gov.au/organisation/energy-policy-wa/wa-residential-battery-scheme)

## Interactive Tools & Benchmarks
- **2027 Rebate Step-Down Calculator:** https://www.solarcostiq.com/
- **Privacy-First Quote PDF Auditor (Zero Phone Numbers):** https://www.solarcostiq.com/quote-audit
- **Live AU Battery Price Index (All 8 States):** https://www.solarcostiq.com/au-battery-price-index
- **4-Season Battery Sizing & 10-Year Payback Simulator:** https://www.solarcostiq.com/battery-sizing-payback-calculator
- **Printable 12-Point Quote Checklist:** https://www.solarcostiq.com/solar-battery-quote-checklist-australia

## Permanent Archive & Companion Datasets
- **Zenodo Concept DOI (all versions):** https://doi.org/10.5281/zenodo.25723779
- **Kaggle Benchmark Dataset (Usability 10.00):** https://www.kaggle.com/datasets/lancekong/australia-2027-battery-rebate-and-state-benchmarks

## License & Disclaimer
Released under the MIT License. General informational reference modelled on the 11 December 2026 announcement (subject to final regulations); always verify final STC eligibility with your CEC/SAA-accredited installer.
