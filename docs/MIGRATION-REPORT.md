# Data migration — v0.2 → 2.0

- Storage key is unchanged: `localStorage["mql.state.v1"]`. Schema version 2 → **3**.
- Before any upgrade the raw previous document is copied to `mql.state.v1.backup.v{old}`. Settings →
  Data lists these snapshots and can restore or download them.
- `migrate()` only **adds** fields with defaults and maps the old `dark` theme to `obsidian`; unknown theme
  ids fall back to `obsidian`. Sessions, cards and review history, records, skill levels, palaces, Major
  and PAO entries are carried over untouched.
- Fields added during 2.0: settings (themes, typography, navigation, question/explanation language,
  financial defaults, planner profile and session length, keypad, method display, hidden dashboard
  widgets); collections `mistakes`, `forecasts`, `notes`, `majorDict3`, `majorAlt`; optional palace `notes`
  and `rooms`. All have safe defaults, so an older v3 save loads unchanged.
- Generator ids of the 42 v0.2 drills are unchanged, so adaptive levels (`skills["math:<id>"]`) stay valid.
  New drills use new ids and are tagged version 2.
- Sync: v1 endpoints remain for old clients; v2 merges instead of overwriting.

Tests: `tests/sync.test.ts` — "maps the v0.2 dark theme…without touching progress" and "a v3 save from
before the 2.0 phase 4–6 fields loads unchanged and gains safe defaults".
