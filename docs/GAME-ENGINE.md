# Game engine update — what was built, mapped to the request

Before/after measurements: see `GAME-AUDIT.md`. Tests: `tests/games20.test.ts`, `tests/memory20.test.ts`,
`tests/progress.test.ts` (plus the existing suites) — 428 tests passing at the time of writing.

## Part I–II — Registry and the 20-level engine
* `src/core/difficulty.ts`: 20 named levels (EN/TR) in five bands; four modes — Manual, Adaptive,
  Progressive (+1 after a block of 5 with ≥ 4 correct), Mixed (random level inside a chosen range);
  optional per-question time pressure, independent of level.
* Adaptive policy: rolling window of comparable attempts at the current level since the last level change
  (up: 10 attempts ≥ 90 % and median ≤ 1.25 × target time; down: 8 attempts < 60 %). The reason shown
  uses only recorded attempts, e.g. "Level 9 → 10: 90 % correct over your last 10 attempts…".
  Memory games use 3 rounds (never one). Market making uses manual levels.
* Registry: `src/engines/games20/*` (7 question games), `src/engines/memory/levels20.ts` (16 memory games),
  `mmLevel()` in `src/engines/mm/simulator.ts`. Each game declares its difficulty dimensions, its 20
  level descriptions (the same table generates the questions), guide, version and category colour.

## Part III — Game-specific progressions (each level is a different structure, tested)
| Game | What levels change |
|---|---|
| Mental Mathematics curriculum | follows the 20-step framework (single-digit sums → combined quantitative problems) |
| Multiplication | always multiplication: tables → × 11 → distribution → × 25 → doubling/halving → squares → difference of squares → near-100 → × 99/999 → × 125 → 3-digit → factoring → near-round compensation → near-1000 → decimals → 4-digit → 3×3 → structured 4×4 |
| Percentages | of → what % → change → discount → markup vs margin → reverse → points vs relative → bp → successive → compound → weighted → reconstruct → spot-the-error → net with cost → fees & tax → FX-adjusted → drift → leveraged ROE |
| Estimation | tolerance ±10 % → ±0.5 %, from products to bond prices |
| Probability | single event → complement → independence → combinations → inclusion–exclusion → EV → conditioning → 2×2 table → Bayes → binomial → sequential Bayes → hypergeometric → linearity → 3-hypothesis Bayes → pattern waiting → ruin → conditional expectation → correlated evidence → optimal stopping → costly multi-stage stopping |
| Financial Mathematics | simple interest → … → hedged synthetic deposit; conventions stated in every prompt |
| Bid / Ask | read best price → cross the spread → … → microprice → two venues → book after your order → inventory → implementation shortfall → execution + mark-to-market (order book exhibit with BID/ASK labels) |
| 16 memory games | parameter tables (length, grouped flashes, exposure, interference delay, recall order variants, grid size + sequential cells, binary grouping removed, symbol similarity, book depth/tick/irregular sizes/calculated fields, Major digits, formula distractor similarity); digit span 3 … 52 |
| Market making | value uncertainty, signal noise, informed share/precision, inventory limit, fees, spread band, noise-trader sensitivity move together; a decision advantage is proven at levels 1, 10, 20 |
| Multi-stage futures challenge | 5 linked stages with carried-forward recognition; levels change number and cost structure |

The 85 single-technique drills (Quick Math, Arena, Advanced Math) are method drills with levels 1–20
(`src/engines/drill20.ts`): 1–10 exactly as before; 11–20 add new content tiers in 52 drills (`NATIVE20`),
a target time shrinking 4.5 %/level (level 20 = 0.55 × level-10 target) and, from level 14, a hidden
prompt after 1.5× … 0.9× target time (never for questions with an exhibit). Drill skill levels now run
1–20; memory skill levels keep their 1–10 scale, and rankings compare both as a share of their scale.

## Part IV — Generation
Every question records generator id, version (game version), seed, level and question type (`variant`);
answers are exact (`Fraction`/BigInt) or carry an explicit tolerance; malformed output fails the tests.

## Part V — Teaching
Game Center intro per game: overview, what it trains, objective, rules, steps, scoring, mistakes,
techniques, difficulty dimensions, worked examples at L1/L10/L20 with "How to calculate mentally",
guided practice (3 questions, never recorded; completion stored separately), "How to Play?" during play
(pauses the clock, hides the question, keeps answer/score/round). Intro policy: always / first time /
when mode or band changes. Memory games show the level's contents and a How to play section.

## Part VI — Colours
`src/ui/game.css`: market side (bid/ask) separate from P&L; three bid/ask palettes in Settings
(green/red, blue/orange, high-contrast); memory phases, probability (prior/evidence/posterior), options
(call/put), suits, category accents; light/high-contrast variants; labels always present.

## Part VIII–IX — Permanent tracking
* Answers are saved one by one (`beginSession/appendItem/endSession`, durable write); pending writes are
  flushed on pagehide/visibility change; a session cut off by closing the app is kept and marked
  `incomplete` at next start (verified in the browser after a bug was found and fixed).
* Game Center "My progress": totals, recent accuracy, median/mean time, highest level, first/last
  session, active days, charts per session (accuracy, time, level), time filters, comparable benchmark,
  personal records with level and date, 20-level table and ladder with stated status rules.
* Performance Center: categories with 30-day accuracy and trend (only with n ≥ 10 each side), weak points
  (≥ 8 attempts, ≥ 3 wrong, < 70 %), recurring error types, speed vs accuracy per level with n,
  daily/weekly/monthly reports for any past period, records set in the period.
* After each session: an optional recommendation with its reason (up / down / repeat / untimed / mistakes).

## Completion pass (2026-11-29)
* Tutorials: `src/ui/components/Tutorial.tsx` — 9-step stepper for every 20-level game (numbered callouts,
  pulsing controls, animated typing + submit, correct answer with the method revealed step by step,
  common wrong answer, guided practice, scoring, start; previous/next/restart/skip/pause/replay); 6-step
  animated tutorial for memory games (digits, grid, cards, a market order consuming the book).
* Order-book memory: 2 instruments from L13, 3 from L19, sequential snapshots from L17.
* Market making: random-walk hidden value from L13, volatility regime change from L17, Kalman estimate.
* Interview chains: dice (EV → variance → optimal re-roll → break-even fee) and FX (forward → points →
  implied rate), plus the futures chain — all with carried-forward grading.

## Second completion pass (2026-11-29)
* Drill ladder 1–20 as above. Tests (`tests/drill20.test.ts`): every drill at levels 11–20 × 25 seeds is
  gradable (truth accepted, wrong value rejected, TR/EN prompt), target time strictly shrinks for the 33
  non-native drills, every native drill's level-20 content differs from level 10 in ≥ 20 of 30 seeds.
  Quick Math custom session has a fixed level 1–20; Method Academy slider 1–20 with a per-level description.
* Correlated market making (`src/engines/mm/multi.ts`, `MultiMaker.tsx`): L1–6 two instruments with β = 1,
  L7–12 a β = 0.5 pair, L13–20 three instruments incl. β = −1; missing signals from L4; factor-risk limit
  from L9; factor drift from L15. Tests (`tests/mmmulti.test.ts`): single-instrument Kalman equals the
  closed-form posterior, β-scaled inference for a missing signal, P&L = edge + carry − fees for 20 levels ×
  15 seeds, limits never breached, posterior quoting beats a stale prior over 60 seeds.

## Game settings, explanations and automatic progression (2026-11-29)
* Memory games: optional per-game settings (`src/engines/memory/options.ts`), each defaulting to "Auto (by
  level)"; a fixed value overrides that parameter of the level table and stays fixed while the level moves
  (e.g. order book quantity digits 1–4, price size, levels per side, tick, instruments, snapshots, question
  count, interference). Sessions record the fixed settings in `extra.custom`.
* Automatic progression without questions: memory rounds continue by themselves (5 s, 9 s after a level
  change) — +1 level after 2 rounds in a row ≥ 85 %, −1 after 2 rounds in a row < 50 %, with a note listing
  what is new at the level. Market making (single and correlated) moves one level per game on P&L and
  distance to the Bayesian fair value; multi-stage challenges on exact / wrong stages; 20-level games default
  to adaptive (earlier 'manual' prefs migrated once); Advanced Math has an automatic progressive mode.
* Every game opens with "What is this game and how is it played?" (`GameExplainer`, `gameInfos.ts`,
  `MEM_WHY`): what it is and trains, goal, steps, scoring, levels/progression, tips.

## Strategies and recommendations (2026-12-04)
* `src/engines/strategies/`: 32 strategy sets × 3 (basic, intermediate, advanced) = 96 strategies — idea,
  steps, example, pitfall, how to practise in the app; inline maths rendered with KaTeX.
* Focus strategy per game (`state.strategy`): sessions are tagged with `extra.strategy` in `beginSession` /
  `recordSession`, so the strategy's accuracy is compared with sessions without a focus. Mastery rule: ≥ 5
  focused sessions at ≥ 85 %; marking mastered moves the focus to the next tier. Focusing adds the strategy's
  card to Due Reviews (deck `strategies`).
* Recommendations (`recommend`) come only from the player's own sessions: first steps, focus effect vs
  baseline, mastery, accuracy band, 5-vs-5 trend, error position in sequences, order-book sizes vs prices and
  bid vs ask, the level where accuracy drops, and days since the last session.
* UI: panel on every game's start screen, focus reminder while playing, and the Strategy Library screen.
  Tests: `tests/strategies.test.ts`.
