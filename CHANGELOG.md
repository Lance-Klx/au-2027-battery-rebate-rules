# Changelog

All updates to the Australian Cheaper Home Batteries Program (SRES) dataset and calculation rules are logged here.

## `2026-12-11-v1` (2026-12-26)
- Initial open-data release modelled on the 11 December 2026 federal Cheaper Home Batteries Program reforms (subject to final regulations).
- Includes deterministic whole-STC tier schedule across `1 Jan - 28 Feb 2027`, `1 Mar 2027` (`>14-28 kWh` tier halving 60% -> 30%), `1 Apr 2027 Q2` (`5.0` base factor + `25 kWh` hard cap), `1 Jul 2027 Q3` (`4.4`), and indicative quarterly taper through `31 Dec 2029`.
- Includes all 8 Australian state & territory electrical compliance certificate references (NSW CCEW, VIC COES, QLD CTC, WA ESC, SA eCoC, TAS CEC, ACT CES, NT CoC).
- Zero-dependency ESM reference calculator (`src/calculate.mjs`) and Node built-in test suite (`test/calculate.test.mjs`).
