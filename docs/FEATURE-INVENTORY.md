# Feature preservation matrix — v0.2 baseline → 2.0

Baseline taken from the source code at commit `c1329f7` (counts read at runtime by a test, not copied
from the documentation). Status column: **kept** = unchanged behaviour, **kept+** = unchanged and extended,
**moved** = same feature at a new place with backward-compatible route.

| Area | v0.2 baseline (verified in code) | 2.0 status |
|---|---|---|
| Modules / routes | 12 routes: `dashboard academy memory math advmath vault arena lab coach srs analytics settings` | kept — same ids, grouped into 7 workspaces; Alt+1…0,−,= keep v0.2 order |
| Memory lessons | 11: loci, major, chunking, pao, peg, story, retrieval, spacing, names, cards, formulas | kept |
| Memory games | 16 in 5 groups: digit-span, reverse-span, binary, audio-digits, words-free, words-ordered, delayed-words, names-faces, grid, symbols, cards, major-decode, major-encode, formula-recall, orderbook, watchlist | kept |
| Mental-math modes | 10 (unlimited, sprint60, five-minute, accuracy, speed, survival, progressive, ladder, mixed, desk) | kept |
| Exercise generators | 42 in 6 categories (arithmetic 6, shortcuts 8, percent 6, fractions 5, advanced 6, financial 11) | kept (ids unchanged → stored skill levels stay valid) |
| Advanced-math topics | 9 | kept |
| Formulas | 40 in 10 groups | kept |
| Interview tracks / formats | 6 tracks · 4 formats (MM simulator, mock interview, drills, make-me-a-market) | kept |
| Lab tabs | 8 (fx, futures, options, bonds, risk, scenario, calendar, drill) | kept; now deep-linkable `#/lab/<tab>` |
| AI coach modes | 8 (tutor, socratic, examiner, memory, mentalmath, interviewer, formula, planner) + exercise generator + note extractor | kept |
| Spaced repetition | FSRS-4.5, decks: formulas, mnemonic systems, glossary (38), squares & cubes, fraction↔decimal, custom | kept |
| Analytics | volume, OLS accuracy trend, daily accuracy/median time, speed histogram, difficulty, topics, error patterns, SRS calibration, formula mastery, memory progression, records | kept |
| Settings | language, theme (dark/light), text size, reduce motion, daily routine, AI endpoint, retention, reminder, JSON/CSV export, JSON import, sync (v1), reset | kept+ (categories, search, 9 themes, typography, financial defaults, navigation) |
| Shortcuts | Alt+1…0,−,=; Ctrl+L; Enter; Esc; Space; 1–4 | kept+ (Ctrl+K, Ctrl+\, Ctrl+.) |
| Persistence | single versioned JSON document (schema v2) in localStorage | kept → schema v3 with automatic pre-migration backup (`mql.state.v1.backup.v2`) |
| Sync | v1: `PUT/GET /api/sync/:token`, plaintext snapshot, last-write-wins | v1 endpoints kept for old clients; v2 added (E2E-encrypted, revisioned, merge on conflict) |
| Packages | one bilingual APK (`com.kumcap.mnemonicquantlab`, former TR id; language chosen in the app), TR/EN Windows Setup + portable EXE, PWA | APK merged into one app (same id as TR, same signing key) |
| Tests | 108 | kept, extended → 239 tests in 14 files (all passing at commit of this document) |

## 2.0 additions (phases 1–6)

Everything below is **in addition to** the baseline above; no baseline feature was removed, no scoring
formula was changed silently (new modes have their own scores), stored progress keys are unchanged.

| Area | What exists now | Where | Verified by |
|---|---|---|---|
| Shell | 7 workspaces, collapsible groups, rail mode, favourites, recents, Ctrl+K palette, focus mode, mobile bottom tabs, 9 themes | `src/ui/App.tsx`, `routes.ts` | route sweep (26 routes × EN/TR × 3 widths) |
| Settings | 13 searchable categories incl. typography, financial conventions, planner profile | `screens/Settings.tsx` | typecheck + sweep |
| Sync v2 | E2E AES-GCM, revisioned, deterministic merge; v1 kept | `core/sync.ts`, `server/ai-proxy.mjs` | `tests/sync.test.ts` |
| Financial engines | day counts, 4 annualisations, FX/CIP/carry, futures fair value & executable carry, BSM/Black-76/CRR/MC/IV, strategies, bonds/curves/swaps, portfolio/VaR/Kelly/performance, index/basket, Excel/Python bridge | `engines/fin/*` | `tests/fin.test.ts` (60) |
| Finance labs (8) | Annualisation, FX & Carry, Equity Futures, Index, Options, Volatility, Fixed Income, Portfolio & Risk | `screens/fin/*` | sweep |
| Question runner | 9 new modes (15 s / 30 s / 2 min sprints, 5-min accuracy, speed–accuracy balance, weak-point marathon, no-timer learning, estimation, custom); paused time excluded; adaptive keypad; TR comma input | `components/QuestionRunner.tsx` | tests + smoke |
| New question families | 22 mental-math (v2) + 8 probability families | `engines/math/generators2.ts`, `engines/arena/probability2.ts` | every family × 10 levels × 60–80 seeds; brute-force / Markov / recurrence cross-checks |
| Mistake Notebook | logging, filters, exact replay, similar practice, notes, add-to-deck, auto-close after 2 correct retries | `screens/Mistakes.tsx` | smoke |
| Command Center | explainable daily plan (6 profiles), continue, queue, show/hide widgets | `core/planner.ts`, `screens/Dashboard.tsx` | `tests/planner.test.ts` |
| Probability Gym | 15 exact-answer families, 6 modes | `screens/ProbabilityGym.tsx` | tests |
| Mental Method Academy | catalogue of all 85 drills with fastest method, alternatives, worked example | `screens/MethodAcademy.tsx` | sweep |
| Estimation & Calibration | 90% intervals on computable quantities, log interval score; forecast log with Brier/reliability on resolved forecasts only | `engines/calibration.ts`, `screens/Calibration.tsx` | `tests/stoch.test.ts` |
| Stochastic Studio | GBM/ABM/OU paths vs theory, Itô/Stratonovich/QV identities, MC vs Black–Scholes convergence | `engines/stoch.ts`, `screens/StochasticStudio.tsx` | `tests/stoch.test.ts` |
| Memory systems | palace studio (rooms, notes, reorder, walk & item tests, JSON I/O), Major 00–99 + 000–999 with alternatives, PAO 00–99 with multi-scene encoder, CSV I/O | `screens/memory/MemorySystems.tsx`, `engines/memory/systems.ts` | `tests/systems.test.ts` + smoke |
| Order Book & Execution Lab | price-time LOB, queue position, slippage; Almgren–Chriss vs TWAP/front-loaded/immediate with simulated IS | `engines/mm/lob.ts`, `screens/ExecLab.tsx` | `tests/lob.test.ts` |
| Hardening | Electron navigation/permission locks, production CSP, Android no-cleartext & no WebView debugging, PWA update notice | `electron/main.cjs`, `vite.config.ts`, `public/sw.js` | see SECURITY-REPORT.md |
