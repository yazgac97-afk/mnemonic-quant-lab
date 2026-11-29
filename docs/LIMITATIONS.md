# Known limitations and not-yet-implemented parts of the 2.0 specification

The 2.0 specification has 146 sections. This file lists, honestly, what is **not** done or only partly
done. Everything not listed here and claimed in `FEATURE-INVENTORY.md` is implemented and tested.

## Not implemented yet
- **Macro academy and macro scenarios** (central-bank, inflation, FX-regime scenario drills).
- **Trading English / RFQ chat simulator** (voice-broker phrasing, RFQ etiquette dialogues).
- **Glossary expansion** beyond the existing 38 bilingual terms.
- **AI roles beyond the 8 v0.2 modes**, a user-selectable model, and per-answer verification metadata
  in the UI (the numeric safety layer from v0.2 still re-computes every model number).
- **"Add to SRS" everywhere.** Available from mistakes, the question runner and the Formula Vault; not yet
  from the finance labs, Stochastic Studio or Execution Lab.
- **Interview pathways/formats beyond the 6 tracks and 4 formats of v0.2** (no new follow-up-question engine).
- **New memory games and trading-specific memory lessons** (the 16 games and 11 lessons are unchanged).
- **Market-maker profiles** for the MM simulator.
- **VWAP/POV schedules** in the Execution Lab (immediate, front-loaded, TWAP and Almgren–Chriss exist).

## Game engine update — not done or partial
- (done) The 85 single-technique drills now have levels 1–20 (`src/engines/drill20.ts`). Levels 1–10 are
  unchanged (same question for the same seed and level, checked against the previous release for all 85
  drills × 10 levels × 40 seeds). Levels 11–20: 52 drills get new content tiers written into their
  generator; the other 33 reuse their level-10 content, so above 10 they get harder only through the
  shrinking target time and, from level 14, the hidden prompt (hold in memory). Those 33 have no new
  number tiers — listed as non-native in `NATIVE20`.
- (done) Step-by-step tutorials with highlighted controls and light animations; (done) order-book
  memory with 2–3 instruments and sequential snapshots; (done) moving fair value and volatility regime
  changes in market making; (done) interview chains with dependent follow-ups (dice, FX) and the futures chain.
- (done) Correlated multi-instrument market making (`src/engines/mm/multi.ts`, Arena → "Correlated
  instruments"): 2–3 instruments on one hidden factor, missing signals, factor-risk limit, joint Kalman
  benchmark, 20 levels. Not modelled: instrument-specific informed flow that trades across instruments,
  partial fills/sizes > 1 lot, a visible order book per instrument.
- The 20-level games stay first on Mental Math and Probability Gym; the drills below them are labelled as
  technique drills with levels 1–20.
- Memory games: no semantic-similarity word lists; word difficulty comes from count, order and delay.
- Fold continuity and persistence were verified in a desktop browser (resize, reload, help overlay),
  not on a physical Galaxy Z Fold, and not across Android/Windows restarts or app updates.

## By design
- No live market data anywhere. Every simulation is labelled "SIMULATED DATA — NOT LIVE MARKET PRICES".
- No exchange holiday calendars are shipped; business-day calculations use holidays the user enters.
- Calibration intervals use only computable quantities, never facts about the world that could be wrong
  or stale.

## Verification gaps
- Android APKs and Windows EXEs are built by CI. They were **not** installed on a phone or run on
  Windows by the developer of this release.
- Performance figures come from a throttled desktop browser, not from a Galaxy Z Fold.
- The earlier promotional zip (screens, videos, guide PDFs) shows the pre-2.0 interface and was not
  regenerated.
- Windows builds are unsigned; the Android sideload key lives in the private repository (see SECURITY-REPORT.md).
