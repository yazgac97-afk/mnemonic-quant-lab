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
| Packages | TR/EN APK (`com.kumcap.mnemonicquantlab`, `…​.en`), TR/EN Windows portable EXE, PWA | kept (same ids, same signing key) |
| Tests | 108 | kept, extended |
