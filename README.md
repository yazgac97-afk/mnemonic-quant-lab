# Synapse (formerly Mnemonic Quant Lab) and Alea (formerly Gambling Math Lab)

A bilingual (English / Türkçe) training platform for memory techniques, mental arithmetic, advanced mathematics and quantitative-trading interview preparation. It runs offline, keeps your progress, and has a server-side AI coach whose arithmetic is always rechecked by a deterministic engine.

**One codebase → web (installable PWA), Windows desktop (Electron) and Android (Capacitor).**

---

## 1. Quick start

```bash
npm install            # React, KaTeX, Vite, Vitest — no native or GitHub-hosted downloads
npm run dev            # http://localhost:5173  (hot reload)
npm test               # 104 unit + integration tests
npm run build          # production web build → dist/
npm run preview        # serve dist/ at http://localhost:4173
```

Requires Node ≥ 18 (developed on Node 22).

### Install as an app with no extra tooling (recommended to start)
Serve `dist/` from any static server (or `npm run preview`). Then:
- **Windows:** in Edge or Chrome, use the ⊕ “Install app” button in the address bar.
- **Android / Galaxy Z Fold:** in Chrome, use ⋮ → “Install app”.

The service worker caches the app shell, so training works fully offline once it is installed.

---

## 2. AI coach (optional)

The browser never sees your API key. The key lives in the backend's environment.

```bash
# macOS/Linux
ANTHROPIC_API_KEY=sk-ant-... npm run ai-server
# Windows PowerShell
$env:ANTHROPIC_API_KEY="sk-ant-..."; npm run ai-server
```

Then open **Settings → AI backend** in the app, enter `http://localhost:8787` and press **Test**.

| Variable | Default | Meaning |
|---|---|---|
| `ANTHROPIC_API_KEY` | — | Required for `/api/ai`. Never logged or returned to the client. |
| `ANTHROPIC_MODEL` | `claude-sonnet-5-5` | Any Messages-API model id. |
| `PORT` | `8787` | |
| `ALLOWED_ORIGINS` | localhost, 127.0.0.1, `file://`, Capacitor | Comma-separated CORS allow-list. |
| `SYNC_DIR` | `./sync-data` | Where sync snapshots are stored (token hashed with SHA-256). |

**How numbers stay correct:** the system prompt requires the model to write every computed number as `[[calc: expression]]`. The client evaluates each tag with its own expression engine and shows the engine's value. If the model also states a number and it disagrees, the app flags it with ⚠. AI-generated exercises must include an evaluable `expression`. The stored answer is always the engine's result, and exercises whose expression fails to evaluate are discarded.

AI modes: Tutor · Socratic · Examiner · Memory coach · Mental-math coach · Trading interviewer · Formula tutor · Study planner · Exercise generator · Notes/PDF extraction (PDFs are sent to Claude as `document` blocks).

---

## 3. Windows desktop (Electron)

Ready-made Turkish and English `.exe` files come from GitHub Releases (section 4). To build locally on Windows:

```bash
# If github.com is blocked: set ELECTRON_MIRROR=https://<your-mirror>/electron/  (or ELECTRON_SKIP_BINARY_DOWNLOAD=1 if you only need the web build)
npm install
npm run electron:dev          # run the desktop app
npm run dist:win:tr           # Turkish portable .exe in release/
npm run dist:win:en           # English portable .exe in release/
```

The Electron main process (`electron/main.cjs`) loads `dist/index.html` with `contextIsolation` and `sandbox` enabled. If `ANTHROPIC_API_KEY` is set in the environment, it also starts the backend in-process on `127.0.0.1:8787`.

## 4. Turkish & English editions — download from GitHub

Every push to `main` triggers `.github/workflows/build.yml`. It runs the tests once, then builds five packages in parallel and attaches them all to one **Releases** entry:

| | Package |
|---|---|
| Android | `MnemonicQuantLab-2.0.N.apk` — one bilingual app (English/Türkçe): the first start asks for the language (device language preselected); switch any time in the menu or Settings |
| Windows (Türkçe) | `MnemonicQuantLab-TR-2.0.N-Windows-Setup.exe`, `MnemonicQuantLab-TR-2.0.N-Windows.exe` (portable) |
| Windows (English) | `MnemonicQuantLab-EN-2.0.N-Windows-Setup.exe`, `MnemonicQuantLab-EN-2.0.N-Windows.exe` (portable) |

The Android app keeps the original app ID `com.kumcap.mnemonicquantlab`, so it installs over the former Turkish edition and keeps its progress. The former English edition (`…​.en`, "Quant Lab EN") is a separate app: export a backup there (Settings → Backup) and import it in the new app before uninstalling it.

Android: open the repository → Releases → latest → download the APK → install (allow "install unknown apps" if asked). Newer builds install over older ones and keep progress (same signing key, higher version code). Windows: not code-signed, so SmartScreen may ask ("More info" → "Run anyway").

Local builds: `npm run build:tr` / `build:en` (web), `npm run dist:win:tr` / `dist:win:en` (Windows, run on Windows), Android: `npm run build && npx cap sync android`, then Gradle `assembleRelease`.

The signing key in `android/app/mql-sideload.keystore` exists only for sideloading from this private repository. For Google Play, create a separate upload key and supply it via the `MQL_KEYSTORE`, `MQL_STORE_PASSWORD`, `MQL_KEY_ALIAS` and `MQL_KEY_PASSWORD` environment variables (as repository secrets).

The AI coach on the phone needs the backend reachable from the phone, i.e. hosted at a public HTTPS URL, not `localhost`.

### Building the Android project locally (optional)

Requires Android Studio with the Android SDK installed on your machine.

```bash
# requires Node 22+, JDK 21, Android SDK 36 (Android Studio Otter 2025.2.1+)
npm run android:sync          # build web + copy into the Android project
npm run android:open          # open in Android Studio → Build APK / run on device
```

Layouts are responsive from 360 px phones through the Galaxy Z Fold unfolded width (~880 px) to desktop. Touch devices get an on-screen number pad.

---

## 5. Architecture

```
src/
  core/            Pure, framework-free engines (all unit-tested)
    rng.ts           Seeded PRNG (mulberry32): every round replayable from its seed; date-seeded daily challenges
    fraction.ts      Exact BigInt rational arithmetic: ground truth for every exact answer
    expr.ts          Safe expression parser (precedence, ^ right-assoc, implicit ×, functions, Φ) — no eval
    fsrs.ts          FSRS-4.5 spaced-repetition scheduler
    adaptive.ts      Weighted staircase difficulty (targets ~80% accuracy at speed)
    stats.ts, store.ts, cards.ts   Statistics; versioned persistent state + export/import; SRS cards
  engines/
    math/            42 Quick-Math generators + checker with error classification
    arena/           Probability, Bayes, cards/dice/coins, combinatorics, optimal stopping (exact DP), sequences, CI-market game
    advmath/         Derivatives, integrals, determinants, normal probabilities, √T scaling
    finance/         Annualisation (linear / compound / continuous — separate functions), discounting, bonds, duration/convexity/DV01, CIP, futures, BSM, Black-76, Greeks, implied vol, VaR/ES, Kelly, swaps
    mm/              Market-making simulator (hidden value, noisy signals, informed/noise flow, inventory limits, fees, avg-cost P&L, Bayesian coach)
    memory/          Stimulus generators, Major-System decoder (EN spelling-based, TR phonetic), recall analysis (Damerau–Levenshtein, serial position)
  data/            Formula Vault (47 formulas, each with an evaluable expression), Memory Academy lessons, bilingual glossary
  ai/client.ts     Backend client, [[calc]] verification, exercise/extraction validation
  i18n/            Typed bilingual strings (L = {en, tr}); a missing translation is a compile error
  ui/              React shell, 12 screens, SVG charts, shared QuestionRunner
server/ai-proxy.mjs  Zero-dependency Node backend: /api/ai, /api/sync/:token, /api/health
electron/  capacitor.config.json  public/sw.js (offline)
tests/     core, math (25,200 generated questions verified), memory/MM/arena/advmath, finance references, AI safety, server integration
```

**Why not Flutter?** The brief preferred Flutter "unless another framework offers clearly superior technical advantages". This build environment could not install the Flutter SDK, the Android SDK or Electron binaries, so a Flutter app could not have been compiled or tested here. TypeScript + React produced a single codebase that could be built and exercised end to end in a real browser (Playwright run over all 12 modules, both languages and phone/fold viewports). It also matches the stack of your existing trading-games desktop app. All engines live in framework-free TypeScript modules, so the UI could later be ported without touching the maths.

---

## 6. What is implemented in v0.1

| Module | Implemented |
|---|---|
| Dashboard | Daily routine progress (editable), 12-week consistency heat-map, 7-day accuracy/median, streak, weakest skills, reviews due — all from your data |
| Memory Academy | 11 techniques with science (cited), intuition, interactive demo, examples, guided steps, adaptive exercise, mastery test, SRS cards; palace builder, Major dictionary (00–99, editable, validated), PAO library, bilingual glossary |
| Memory Gym | 16 games: digit span, reverse span, binary, auditory (speech synthesis), word list, ordered words, delayed recall with distractor, names & faces (procedural portraits), spatial grid, symbols, card sequence, Major encode/decode, formula reconstruction, order-book snapshot, financial data recall. Adjustable level/exposure, timed/untimed recall, error analysis, adaptive levels, daily & weekly challenges |
| Quick Math Gym | 42 generators in 6 categories; 10 modes (Unlimited, 60-s Sprint, 5-min, Accuracy, Speed, Survival, Progressive, Ladder, Mixed, Trading Desk). Each question: verified answer, timing, difficulty, fastest method with your numbers substituted, alternatives, error classification, personal best |
| Advanced Mathematics | 9 topics (exp/log, combinatorics, probability & Bayes, EV/variance, normal distribution, calculus, linear algebra, stochastic processes, financial maths) with derivations, interactive visualisations, exact-vs-approximate labelling, levelled practice |
| Formula Vault | 47 formulas, searchable, bookmarks; each with LaTeX, variables/units, assumptions, derivation, intuition, computed example, shortcut, mistakes, mnemonic, related links, calculator, practice, mastery; user-defined formulas |
| Trading Interview Arena | Market-making simulator (4 presets), 6 interview tracks, problem drills, "make me a market" calibration game, timed mock interview (+ AI debrief) |
| Trading & Derivatives Lab | FX forward/CIP/implied yield/carry, futures basis & implied funding (3 conventions), contract economics (user-entered multiplier/tick/commission), options & Greeks/IV/delta hedge, bonds/DV01, VaR/Kelly/sizing/costs/leverage, scenario grid, day-count & business-day calendar (user-entered holidays), drills |
| AI Coach | 8 chat modes, verified exercise generator, notes/PDF → flashcards, offline deterministic planner |
| Spaced Repetition | FSRS-4.5, daily queue, interval preview on grade buttons, 14-day forecast, deck seeding (formulas, mnemonics, glossary, number facts), custom cards, measured retention |
| Analytics | Daily accuracy/median, speed histogram, accuracy by difficulty, topic weaknesses, error patterns, SRS calibration, formula mastery, memory progression, personal records — no IQ scores or percentiles |
| Settings | EN/TR, dark/light, text size, reduce motion, routine editor, AI backend, retention target, notifications, JSON/CSV export, JSON import, sync push/pull, shortcuts |

**Market data policy:** no live prices are fetched or invented. Simulated values are labelled SIMULATED. Exchange contract specifications (multipliers, tick sizes, commissions, holidays) are user inputs, so the app never ships stale "official" numbers.

## 7. v0.2 design pass
- Embedded fonts (Inter Variable + JetBrains Mono, incl. Turkish latin-ext glyphs) and a Lucide icon set.
- Per-module identity (accent colour, icon, header with live stats); mobile bottom tab bar with safe-area padding.
- Game visuals: real SVG playing cards, depth-bar order book, ring timers, streak/lives/ladder HUD, market-making price ladder with Bayesian band, inventory gauge.
- Dashboard: daily-routine ring, KPI sparklines, module tiles, skill-profile radar.
- Names & Faces uses 16 photorealistic portraits you generated in Higgsfield (gender-matched names, crop verified on the 1536×2048 renders). They load from Higgsfield's CDN and the service worker caches them for offline use. If they cannot load (offline before first use, or inside the claude.ai artifact viewer, which blocks remote images), the procedural portrait is used.

## 8. Roadmap (next phases)
- Academy: the remaining techniques from the brief (Dominic system, keyword mnemonics, vocabulary, speeches, historical dates, dual coding as a standalone lesson).
- Memory Gym: multi-step instruction recall, macro-data recall, PAO-encoding drill, palace challenges driven by your saved palaces.
- Advanced Mathematics: multivariable calculus, ODEs, optimisation, numerical methods, time series.
- FSRS parameter optimisation from your own review log; native OS notifications through Capacitor/Electron.
- Accounts plus conflict-aware sync (the current sync is last-write-wins snapshots).

## Gambling Math Lab (separate app)

The same code also builds **Gambling Math Lab**, a separate app with only the gambling books
(Bollman, Dittmar) and the Probability-from-scratch course: own application ID
(`com.kumcap.gamblingmathlab`), name and icon, so it installs next to Mnemonic Quant Lab.

- Web: `npm run build:gamble` (`--mode gamble`, sets `VITE_APP_KIND=gamble`; see `src/appKind.ts`).
- Windows: `npm run dist:win:gamble` → `release-gamble/`.
- Android: `npm run build:gamble && npx cap sync android && bash scripts/gamble-android.sh`, then build the APK
  (the script changes the application ID, name, launcher icons and splash; CI only — don't commit the result).
- Icons and splash: `brand-gamble/`.
