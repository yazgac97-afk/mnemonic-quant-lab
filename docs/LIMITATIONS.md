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
- The 85 single-technique drills keep their original 1–10 levels; genuine 20-level progression is in the
  7 twenty-level games, the 16 memory games and the market-making simulator.
- Interactive tutorials are guided practice rounds plus worked examples; there is no step-by-step
  spotlight overlay that highlights individual controls, and no animated demonstrations.
- Order-book memory has no multiple instruments or sequential snapshots yet; the Bid/Ask game has two
  venues and "book after your order".
- Market making has no dynamic fair value, correlated instruments or volatility regimes (the simulator's
  hidden value is fixed per game); difficulty comes from the parameters listed in GAME-ENGINE.md.
- Interview Arena follow-up questions: only the multi-stage futures challenge chains dependent questions.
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
