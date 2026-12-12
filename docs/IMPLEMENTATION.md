# Mnemonic Quant Lab — implementation manifest

Source brief: "MASTER EXPANSION & INTELLIGENCE UPGRADE" (12 Dec 2026). Work is done in phases; each phase ships a working build.
Status words: **done** (works end-to-end, tested), **partial** (works, scope listed), **not started**.

## Phase order
1. Four books → four book academies + coverage manifest + cross-book comparison — **done** (v2.0.61)
2. Learning Science Lab (experiments measured on own data, confidence ratings, illusion-of-competence detection) — not started
3. Memory Palace Studio — not started
4. Formula intelligence pages — not started
5. Mental calculation & estimation lab expansion — not started
6. Universal book learning engine (any book → academy, incremental, resumable) — not started
7. Math / quant finance / physics curricula — not started
8. Social intelligence & fear/resilience modules — not started

## Phase 1 — book processing log
Text extracted from the EPUBs to /tmp/books/*.txt (not shipped). EPUBs have no reliable page numbers: references are chapter/section titles.

| Book | Chapters | Processed | Notes |
|---|---|---|---|
| Lewis Smile — The Memory Palace (2018) | 9 sections → 8 lessons | read in full | 37 + 20 route stops, route trainer; story text not reproduced |
| Kevin Horsley — Unlimited Memory (2014) | Ch 1–16 → 16 lessons | read in full | shape-peg list was an image in the EPUB |
| Barbara Oakley — A Mind for Numbers (2014) | front matter + Ch 1–18 → 18 lessons | read in full incl. endnotes | endnote caveats used for labels |
| Brown, Roediger, McDaniel — Make It Stick (2014) | Preface + Ch 1–8 → 10 lessons | read in full incl. notes | citations used to mark research claims |

Phase 1 deliverables (route `books`): library; per-book academy (chapters → lessons: overview, labelled points, one question, free recall; techniques; spaced cards `bk-*` in the shared memCards store; coverage manifest with omissions and reasons; Smile route trainer); 17-topic cross-book comparison (agree / differ / conflict). Labels: Author / Research (cited by the book) / Note (ours). Notes per book: docs/book-notes/.
Not yet: book cards are not pulled into "Today's training" (they have their own Cards tab).

## Theme
- Dec 2026: "Spread Desk" theme (exact tokens from the user's Spread Desk brief; the same dark palette as the Gambling Math Lab brief) + light variant from the Gambling brief. Default for both apps; applied once to existing installs; all older themes remain selectable.

## Decisions
- API key stays on-device only (user's earlier explicit decision), not moved server-side.
