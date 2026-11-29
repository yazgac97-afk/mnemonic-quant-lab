# Validation report — Mnemonic Quant Lab 2.0

Date: 2026-11-28. Every statement below comes from a command that was actually run in the build
environment (Linux, Node 22, headless Chromium via Playwright). Nothing here was run on a physical
Android device or on Windows.

## 1. Automated tests

`npx vitest run` → **14 files, 239 tests, 239 passed, 0 failed.**

| File | Tests | What it proves |
|---|---|---|
| `fin.test.ts` | 60 | ISDA day-count examples, 4 annualisations (and their inverses), FX inversion/crosses/CIP/no-arbitrage carry, futures fair value and executable carry, BSM against Hull's reference (call 4.7594, put 0.8086), parity, Greeks vs finite differences, IV round-trip, CRR→BSM, MC within 4 SE, strategies, bonds/curves/swaps, PSD check, VaR/ES z-values, Kelly, performance, GBM, index divisor, Excel/Python bridge strings evaluate to the engine value |
| `math.test.ts` | 45 | all 42 v0.2 generators × 10 levels × 60 seeds: truth accepted, wrong answer rejected, exact = numeric; checker semantics |
| `math2.test.ts` | 26 | all 22 v2 families × 10 levels × 80 seeds; determinism; percent answers are not accepted as decimals; the spec's 67.15 / 69.65 / 43-day example = 31.6 % |
| `probability2.test.ts` | 12 | pattern waits vs Markov-chain solve (all patterns of length 2–4); repeat probability vs enumeration; gambler's ruin satisfies the first-step recurrence exactly; coupon collector d6 = 147/10; every family × 10 levels × 60 seeds |
| `memory.test.ts` | 27 | Major decoding of every default peg, recall analysis, MM simulator accounting, arena/adv-math generators |
| `core.test.ts` | 17 | Fraction exactness, RNG determinism, expression parser (no eval), FSRS invariants, adaptive levels, edition switching |
| `finance.test.ts` | 12 | textbook values; every Formula Vault expression parses and evaluates |
| `sync.test.ts` | 11 | schema v2→v3 and pre-2.0-v3 migrations keep progress; merge never drops data and is idempotent; ciphertext contains no plaintext; raw token never sent; 409 on stale write |
| `stoch.test.ts` | 6 | six Brownian identities within 4 SE over 3 seeds; Stratonovich sum telescopes exactly; MC call SE ∝ 1/√n; interval score and Brier definitions |
| `lob.test.ts` | 6 | price-time priority, partial fills, sweeps, cancels; AC endpoints, monotonicity, λ→0 = TWAP, AC minimises E+λV; simulation reproduces model mean and SD |
| `planner.test.ts` | 5 | plan length exact for 6 profiles × 7 lengths × 3 due-card levels; reasons present in EN and TR |
| `systems.test.ts` | 5 | palace JSON validation, CSV round-trip (quotes, newlines, `;`), Major/PAO CSV, recall normalisation |
| `server.test.ts` | 4 | AI disabled without server key; never asks the client for a key; CORS only for local origins |
| `ai.test.ts` | 4 | numeric safety layer re-computes model claims; unverifiable exercises discarded |

`npx tsc --noEmit` → no errors.

## 2. UI sweep (production build, CSP active)

Script: every route (26) × EN and TR × widths 1366, 884 (Fold, unfolded) and 360 px, with a demo profile
loaded. Checks: page errors, CSP violations, horizontal overflow, literal `NaN` / `undefined` /
`[object Object]` in visible text. **Result: no issues.** Pages were confirmed to render content (not a
blank shell) and KaTeX formulas render under the CSP.

Interactive smoke tests (Playwright) passed for: Quick Math new modes; mistake logging → notebook →
exact replay; Command Center widget hiding (persisted) and weak-point deep link; Probability Gym run;
Calibration lock-in; Stochastic Studio tabs; palace create/reorder/room/walk test (4/5 scored correctly
with one deliberate error); Major 3-digit entry; Execution Lab order → passive fills from market flow;
PWA update notice appears after a new shell is published and clears after reload.

## 3. Builds

Local production web build succeeds (`vite build`). Android APKs and Windows EXEs are built only by
GitHub Actions. Run #17 (commit `73ea232`): jobs test, prepare, android TR/EN, windows TR/EN and release
all **succeeded**; release **v2.0.17** is published with four assets:

| Asset | Size (bytes) |
|---|---|
| MnemonicQuantLab-TR-2.0.17.apk | 6 230 725 |
| MnemonicQuantLab-EN-2.0.17.apk | 6 230 653 |
| MnemonicQuantLab-TR-2.0.17-Windows.exe | 120 725 670 |
| MnemonicQuantLab-EN-2.0.17-Windows.exe | 120 724 824 |

The TR APK was downloaded and unpacked: it contains the CSP'd `index.html`, the new screen chunks
(Calibration, ExecLab, MethodAcademy, Mistakes, ProbabilityGym, StochasticStudio), the update notice
text, `webContentsDebuggingEnabled: false`, and `usesCleartextTraffic` in the binary manifest.
Run #18 (commit `51a14bb`) added the Windows installers: all jobs **succeeded**, release **v2.0.18**
is published with six assets — TR/EN APK (6 230 725 / 6 230 653 bytes), TR/EN portable EXE
(120 727 211 / 120 726 799) and TR/EN Setup EXE (133 525 379 / 133 525 532). The TR Setup was downloaded:
it is a Windows PE file with the Nullsoft (NSIS) installer signature and the product name
"Mnemonic Quant Lab TR". Its Turkish installer texts sit inside the compressed NSIS data and were not inspected.
**No APK was installed on a device and no EXE or Setup was launched on Windows.**

## 4. Game engine update (2026-11-29)
* `npx vitest run` → **428 tests passed** (adds games20 157, memory/MM 22, progress & multi-stage 10).
* Every 20-level game: 20 levels × 60 seeds — truth accepted, a wrong value rejected, no NaN/undefined,
  order books uncrossed, adjacent levels produce different content (< 50 % shape overlap); multiplication
  products re-checked with BigInt; probability answers checked against closed forms (14/3, 17/4, 161/36, 102/11).
* Browser (production build, CSP on): tutorial records nothing and stores completion; the first real
  answer is on disk immediately; How to Play pauses and keeps the typed answer; resizing to the Fold cover
  width and back keeps answer, score and level; reloading mid-session keeps the answers and marks the
  session incomplete (initially failed — fixed and re-verified); two-venue order book renders without
  overflow at 344 px; reverse span L15 shows group reversal and an 8-second interference task.
* Sweep: 35 routes (incl. 7 game pages) × EN/TR × 1366/884/360 px — no page errors, CSP violations,
  overflow or NaN/undefined text.
