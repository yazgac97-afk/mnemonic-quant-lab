# Book integration progress (options + gambling modules)

Books (text extracted to /tmp/books; regenerate with pandoc/pdftotext + tesseract OCR of images):
- Cohen, The Bible of Options Strategies (2005) -> /tmp/books/cohen_ocr.txt (EPUB html in /tmp/books/cohen_x, images OCR'd inline)
- Overby, The Options Playbook 2nd ed (2009) -> /tmp/books/overby.txt
- Passarelli, Trading Option Greeks (2012) -> /tmp/books/passarelli_ocr.txt
- Bollman, Mathematics of the Big Four Casino Table Games (2021) -> /tmp/books/bollman.txt
- Dittmar, Practical Poker Math (2008) -> /tmp/books/dittmar_clean.txt

Rules: paraphrase (no verbatim passages), cover every point, use book example numbers in exercises, engine computes all answers.

Plan:
A. engine: src/engines/optstruct (catalog legs, symbolic piecewise analysis, BSM instances, question generators)
B. Cohen + Overby notes per structure -> src/data/books/options/strategies*.ts
C. Passarelli lessons -> src/data/books/options/greeks*.ts
D. Bollman lessons + casino engines -> src/engines/gamble, src/data/books/gambling/bollman*.ts
E. Dittmar lessons + poker engine -> src/data/books/gambling/dittmar*.ts
F. UI: Options module + Gambling module (lesson reader, exercise runner with solution / rationale / Ask AI)

Status: (update as you go)
- A engine: DONE (src/engines/optstruct: catalog, analyze, questions; tests/optstruct.test.ts)
- B Cohen: DONE all 8 chapters + intro + tax (src/data/books/options/cohen*.ts -> cohen.ts COHEN_NOTES, COHEN_CHAPTERS). Book example inputs in note.ex (bookInstance). Verified vs book numbers (/tmp/chk.ts).
- B Overby: DONE 40 plays (overby1..6.ts -> overby.ts OVERBY_NOTES) + front lessons (overbyFront.ts OVERBY_FRONT) + back lessons (overbyBack.ts OVERBY_BACK: players, rolling, position delta, early exercise, mistakes, index options, history, margin).
- TODO glossary: combined options glossary (Cohen App. B ~line 12740 cohen_ocr.txt; Overby App. B ~line 8380 overby.txt) - write own short definitions.
- F (options UI): DONE src/ui/screens/OptLab.tsx + optlab/{Detail,Runner,charts}.tsx, AskAI component, route optlab (finance). Markdown: escaped \$ + nested lists.
- NEXT: C Passarelli lessons (passarelli_ocr.txt), then D Bollman, E Dittmar + gambling UI (reuse Runner pattern + AskAI).
- C Passarelli: ch1-17 DONE (all chapters, passarelli1..17.ts, indexed in passarelli.ts; examples in Book drill).
- D Gambling module v1 DONE: engines/gamble (math.ts, questions.ts, 46 topics), data/books/gambling (bollman.ts 13 lessons, dittmar.ts 4 lessons + book odds tables), screens/Gamble.tsx (Learn/Practice/Test/Calculators). Bollman variations summarised from extracted key numbers; Bollman exercises + Dittmar ch3/ch5 line-by-line not yet.

- Bollman exercises: 31 selected end-of-chapter exercises (ch2 roulette, ch3 dice/craps, ch5 blackjack) in data/books/gambling/bollmanEx.ts, verified against the answer key (tests/bollman-ex.test.ts). Book error found: 5.16 formula numerator should be 128n. Exercises skipped: ones that depend on layouts/figures not reproducible in text (Fast Action, Roulette Evolution groups, Ca$h Card side bet, Deluxe Devil Dice) and all ch4 baccarat-variant side bets.
- Options: 'Trading volatility' practice set (gamma-scalp, expected-move IV/16, vega P&L, rho P&L, parity with interest & dividends, dividend early exercise) from Passarelli ch5–8/12–13.
- Dittmar ch3/ch5 worked calculations: covered by generators (pk-flop/turn/river/runner, om-*) and table drills (pk-table/om-table); not each worked row as its own drill.
