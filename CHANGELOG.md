# Changelog

All updates to the Australian Cheaper Home Batteries Program (SRES) dataset and calculation rules are logged here.

> **Dual-Repo Sync Discipline:** Whenever the Clean Energy Regulator (CER) / DCCEEW publishes final 2027 regulations, update `rulesVersion` simultaneously in this dataset (`data/2027-stc-schedule.json`) and in SolarCostIQ (`https://www.solarcostiq.com/methodology`), regenerate `data/2027-rebate-comparison.csv` via `npm run generate:csv`, run `npm test`, and publish a new GitHub Release tag.

## `v1.0.1` — Rules `2026-12-11-v1` (2026-12-29)
- Added `.zenodo.json` (`upload_type: "dataset"`, `access_right: "open"`, MIT license, structured `related_identifiers` linking SolarCostIQ and the companion Kaggle dataset) for permanent CERN Zenodo DOI archiving.
- Synchronised `CITATION.cff` author, version (`1.0.1`), and release date metadata. No changes to 2027 CER STC rules or calculation outputs.

## `v1.0.0` — Rules `2026-12-11-v1` (2026-12-26)
- Initial open-data release modelled on the 11 December 2026 federal Cheaper Home Batteries Program reforms (subject to final regulations).
- Includes machine-readable JSON (`data/2027-stc-schedule.json`) and Excel/Sheets-ready CSV (`data/2027-rebate-comparison.csv`) across `1 Jan – 28 Feb 2027`, `1 Mar 2027` (`>14–28 kWh` tier halving 60% → 30%), `1 Apr 2027 Q2` (`5.0` base factor + `25 kWh` hard cap), `1 Jul 2027 Q3` (`4.4`), and indicative quarterly taper through `31 Dec 2029`.
- Structured `waStateOverlay` (WA Residential Battery Scheme Synergy/Horizon Power caps & VPP rule), `referenceBatteries` (10 popular AU models), `officialReferences` (DCCEEW, CER, WA Energy Policy), and all 8 state electrical compliance certificates.
- Zero-dependency ESM calculator (`src/calculate.mjs`) with strict `stcPriceAud` clamping, `tierBreakdown` & `uncappedExcessKwh`, TypeScript definitions (`src/calculate.d.ts`), CLI (`src/cli.mjs`), and GitHub Actions CI (`Node 20` & `Node 22`).
