# Gambling Math Lab — brief (12 Dec 2026) vs current app (v2.0.61)

Status words: **have** (already works), **partial**, **missing**.

## Already in the app
- Theme: dark tokens = the brief's dark palette exactly (Spread Desk theme, default); light variant uses the brief's light values. **have**
- Menu groups (Start here / Bollman · Dittmar / App) and phone tabs Course · Lessons · Practice · Tests · More. **have**
- Probability from scratch (14) and Combinatorics (12) with the lesson template, experiments, "Remember it" cards. **have**
- 32-card deck, 1/3/7/16/35-day boxes, 10 new a day, finished lessons first. **have**
- 56 question types in 8 groups, seeded generators, fraction/decimal/percent answers. **have**
- Mistake notebook with +1 / +3 day retries, closes after two correct in a row, exact replay by seed, "Why wrong?". **have**
- Mastery map (last 20, <5 = not enough data, 85/60 thresholds, 7-day clock). **have**
- Today’s training: cards → mistakes → 8 questions from the 2 weakest topics → 10 BJ hands / 4 poker spots. **have**
- Calculators: Hold’em outs & pot odds, baccarat exact (1/6/8 decks), BJ dealer outcomes. Trainers: basic strategy (EV per action), poker outs, bankroll / Kelly / ruin simulator. **have**
- Android reminder, widget, voice read-out and mic answers; Windows reminder while open. **have** (not yet verified on a physical device)

## Gaps (status 12 Dec 2026, after the follow-up build)
All twelve were built. Lessons (34) and all question generators (56 topics, Bollman exercises, Dittmar worked rows and tables) are in Turkish too; numbers and answers are identical in both languages (tests check this).

## Original gap list
1. **Turkish for the 34 Bollman/Dittmar lessons** — titles and bodies are English only. **missing**
2. **Tests**: back/forward, "check later" flag, blank count at submit, solutions and per-question AI only after submit, history, per-topic breakdown, retry wrong ones with the same numbers. Today: linear, feedback after each question. **partial**
3. **Feedback layout**: result → your answer → correct answer → first diverging step → why → common mistake → AI → add card → next. **partial**
4. **Add card from a mistake** (editable preview, link back to the mistake, detect an existing card) and user cards / "My cards" deck tab; show the real next due on each grade button; "Card 3 / 12". **missing**
5. **Mistake notebook**: personal note, "mark solved", filter "Today". **partial**
6. **Calculators**: roulette (European/American, la partage / en prison, EV, bet-sequence lab), craps (6×6 matrix, pass/don’t pass/odds with the EV denominator shown). **missing**
7. **Ratio answers** "x : 1" with for/against direction and explanation when the direction is swapped. **partial**
8. **AI context buttons** (Explain intuition, Find a memory hook, Get a hint, Explain the wrong step, Similar example, Explain the result/chart, How should I study this topic?) and a labelled **Local explanations** mode when there is no key or network. **partial**
9. **Mastery filters** (weak / stale / not enough data) and "why this colour" detail; simulators on their own rows. **partial**
10. **Today**: five primary-button states ("Start the first lesson", "Continue the lesson", …) and counters that open filtered lists. **partial**
11. **Backup**: schema check, preview of what will be restored, merge/replace choice, CSV history export. **partial**
12. **Settings** sections as listed in the brief. **partial**
