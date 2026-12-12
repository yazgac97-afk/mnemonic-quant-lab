# Mnemonic Quant Lab — implementation manifest

Source brief: "MASTER EXPANSION & INTELLIGENCE UPGRADE" (12 Dec 2026). Work is done in phases; each phase ships a working build.
Status words: **done** (works end-to-end, tested), **partial** (works, scope listed), **not started**.

## Phase order
1. Four books → four book academies + coverage manifest + cross-book comparison — **done** (v2.0.61)
2. Learning Science Lab — **partial** (route `lsl`): five two-arm experiments run on the learner (rereading vs recall, massed vs spaced, blocked vs interleaved maths, recognition vs recall, familiarity vs understanding using the book-academy questions); confidence rating before every answer; pooled calibration; illusion-of-competence flags with a minimum of 6 answers per compared group. Not yet: delayed (next-day) retests.
3. Memory Palace Studio — **partial**: the existing studio gained reverse walk, random access, missing locus, spot-the-swap, association (notes) recall, and a two-list interference test with intrusion counts; AI association suggestions. Not yet: photos as palaces, nested palaces.
4. Formula intelligence pages — **partial**: every Formula Vault entry now has a sweep chart, local elasticities, and three computed active tests (recognise the formula, symbol meaning, direction of change), plus AI explanation. Already present before: symbols, derivation, assumptions, shortcut, mistakes, mnemonic, worked example, practice. Not yet: hand-written "applications" text per formula.
5. Mental calculation & estimation — **partial** (route `estimation`): 12 shortcuts (core, advanced, financial), each with the exact value, error, bias and valid range; timed estimates within ±1/2/5/10%; "which shortcut?" drill. Bias statements are checked by tests.
6. Universal book engine — **partial** (route `mybooks`): import TXT, Markdown, EPUB and DOCX on the device (own zip reader, browser deflate); chapters; key terms; free recall scored by key-term coverage; fill-in-the-blank items; add to My cards; AI explanations at four depths, argument mapping and question writing. Mastery needs recall ≥ 60% and blanks ≥ 80% — reading never counts. Not supported: PDF and OCR (no parser bundled; the app says so).
7. Curricula — **partial** (route `curriculum`): maths levels 1–10, quant finance and physics mapped topic by topic; 19 new computed generators (algebra, trigonometry, statistics, calculus, linear algebra, classical/relativistic/quantum/statistical physics); other topics link to existing modules or are marked "not in the app yet".
8. Social intelligence & fear/resilience — **partial** (routes `social`, `resilience`): observation-vs-interpretation drill, six practice scenarios with AI rubric feedback (local note without a key), concept cards; exposure ladders with SUDS logging, thought records, thinking-trap drill, concept cards. App-written examples, labelled as educational self-training, not treatment.

## Phase 1 — book processing log
Text extracted from the EPUBs to /tmp/books/*.txt (not shipped). EPUBs have no reliable page numbers: references are chapter/section titles.

| Book | Chapters | Processed | Notes |
|---|---|---|---|
| Lewis Smile — The Memory Palace (2018) | 9 sections → 8 lessons | read in full | 37 + 20 route stops, route trainer; story text not reproduced |
| Kevin Horsley — Unlimited Memory (2014) | Ch 1–16 → 16 lessons | read in full | shape-peg list was an image in the EPUB |
| Barbara Oakley — A Mind for Numbers (2014) | front matter + Ch 1–18 → 18 lessons | read in full incl. endnotes | endnote caveats used for labels |
| Brown, Roediger, McDaniel — Make It Stick (2014) | Preface + Ch 1–8 → 10 lessons | read in full incl. notes | citations used to mark research claims |

Phase 1 deliverables (route `books`): library; per-book academy (chapters → lessons: overview, labelled points, one question, free recall; techniques; spaced cards `bk-*` in the shared memCards store; coverage manifest with omissions and reasons; Smile route trainer); 17-topic cross-book comparison (agree / differ / conflict). Labels: Author / Research (cited by the book) / Note (ours). Notes per book: docs/book-notes/.
Book cards that you have started in an academy are now also reviewed in Today's training.

## Theme
- Dec 2026: "Spread Desk" theme (exact tokens from the user's Spread Desk brief; the same dark palette as the Gambling Math Lab brief) + light variant from the Gambling brief. Default for both apps; applied once to existing installs; all older themes remain selectable.

## Decisions
- API key stays on-device only (user's earlier explicit decision), not moved server-side.
