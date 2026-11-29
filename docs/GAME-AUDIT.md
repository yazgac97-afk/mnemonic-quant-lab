# Game audit — how difficulty worked before the 20-level engine

Measured on 2026-11-29 from the source, not estimated.

## Method
For each of the 85 question generators, 40 questions were generated at every level 1–10. Each prompt was
reduced to its *shape* (every digit run replaced by its length) so that only structure and magnitude count.
A "band" is a run of adjacent levels with identical shape sets.

## Findings — question generators (Quick Math, Arena, Probability, Advanced Math)
| Distinct bands across levels 1–10 | Generators |
|---|---|
| 1 (difficulty has no effect) | 16 |
| 2 | 9 |
| 3–9 | 31 |
| 10 | 29 |

Flat or nearly flat (1–2 bands): `square5, squareNear, complement, fracToDec, decToFrac, fracToPct, squares,
roots, powers, simpleYield, repeating, reciprocal, ruleOf72, volScale` and every probability family
(`cards, coins, bayes, urn, evGames, gamblersRuin, couponCollector, distinctFaces, orderStats, condDice,
diceVariance`). Even where bands change, most generators only enlarge numbers inside one operation; the
mathematical structure (number of steps, operations, conventions) rarely changes. Levels were 1–10.

Adaptive math level: a continuous value moved after **every single answer** (fast correct → up, error →
down), so one lucky answer or one slip changed the level.

## Findings — memory games (16)
Each game scaled one dimension linearly with the level (e.g. digit span = 3 + level digits, grid lit cells
= 3 + level, order book = 3 + ⌊level/2⌋ rows). No interference, recall-order variants, delays (except the
dedicated delayed game), similar distractors, multiple instruments or snapshots. The next round's level was
decided from **one round** (≥ 85 % → up, < 50 % → down). Levels were 1–10.

## Findings — trading
Market-making simulator: fixed configuration, no difficulty levels. Order-book memory: only row count and
question count grow. No bid/ask calculation game existed.

## Findings — tutorials, colours, persistence
* No game had an introduction screen, worked examples or a guided practice round; a game started when selected.
* Bid/ask colours were defined per screen; no user-selectable palette.
* Sessions were written **once, at the end**. Closing the app mid-session lost the answered questions.

## Layout continuity
The app renders one component tree at every width (layout is CSS only), so folding/unfolding does not
remount a running game. Verified again after the changes (see VALIDATION-REPORT.md).
