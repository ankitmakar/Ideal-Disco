# Developer Walkthrough — The Useless Website™ (v3.0)

This walkthrough explains the exact architecture, file map, data flow, and extension steps so you can quickly inspect, debug, or add new mini-games later.

---

## 1. Architecture Overview

The Useless Website™ is a **zero-build-step Vanilla HTML5 + CSS3 + ES2022 Modules** single-page application.

- **Routing (`js/router.js`)**: Hash-based routing (`#/`, `#/game/:id`, `#/hall-of-shame`, `#/settings`, `#/about`). Before mounting any new view, `Router.handleRoute()` calls `controller.destroyCurrent()` so no game timers or window event listeners leak across routes.
- **Registry (`js/game-registry.js`)**: Single source of truth for all 27 mini-games (`GAMES_REGISTRY`) with metadata (`id`, `number`, `title`, `category`, `filterGroup`, `instruction`, `shortDesc`, `featured`) and dynamic ES module `loader: () => import('./games/...')`.
- **Lifecycle Engine (`js/game-controller.js`)**: Mounts the shared Game Shell (`← Back to Arcade`, title, 1-sentence instruction banner, `#game-stage-container`, and footer `Restart Round` / `Sound` / `Share Result` / `Exit` bar), injects the `services` object into each game, tracks elapsed seconds, and triggers achievement checks on finish.
- **Storage (`js/storage.js`)**: Wraps `localStorage` under key `uselessWebsite:v1` with schema validation and automatic in-memory fallback when storage is disabled or full. Nicknames and free-text guesses are **never** stored.
- **Audio (`js/audio.js`)**: Web Audio API oscillator synth (muted by default). Respects `settings.soundEnabled`.
- **Achievements (`js/achievements.js`)**: Evaluates the 10 badges in `ACHIEVEMENTS_CATALOG` after game starts/finishes and renders accessible `#toast-container` notifications.

---

## 2. Folder & File Map

```text
.
├── index.html                  # App shell, header nav, #app-main, #toast-container, #aria-announcer
├── README.md                   # Quickstart & privacy summary
├── WALKTHROUGH.md              # This developer guide
├── LICENSE                     # MIT License
├── css/
│   ├── tokens.css              # Dark (default) & Light theme CSS variables
│   ├── base.css                # Reset, :focus-visible (#B9F66A), .reduced-motion overrides
│   ├── layout.css              # Sticky header, hero spotlight, responsive grid, game shell
│   ├── components.css          # Buttons, cards, chips, progress bars, modals, toasts
│   └── games.css               # Arenas, chat bubbles, 3x3 whack grid, 4x4 memory, 9x9 maze
├── assets/icons/icons.js       # Emoji & inline SVG icon helpers
└── js/
    ├── main.js                 # Bootstraps preferences, audio, achievements, controller, router
    ├── router.js               # Hash router + Home, Hall of Shame, Settings, About views
    ├── game-registry.js        # All 27 game definitions + lazy loaders
    ├── game-controller.js      # Shared shell + lifecycle orchestration
    ├── storage.js              # Safe localStorage ("uselessWebsite:v1") + memory fallback
    ├── audio.js                # Muted-by-default Web Audio synth
    ├── achievements.js         # 10 achievement rules & toast UI
    ├── ui-helpers.js           # XSS-safe el() builder, clipboard fallback, reduced-motion helper
    ├── data/                   # Pure ES content banks (scenarios, excuses, mazes, etc.)
    └── games/                  # 27 isolated game modules
```

---

## 3. Standard Game Module Contract (`js/games/*.js`)

Every game in `js/games/` exports an object implementing these 5 exact methods:

```js
export default {
  id: 'game-id',
  init(container, services) {
    // Store container & services ({ storage, audio, achievements, announce, onStart, onFinish, copyText })
    // Render Idle/Intro UI; bind scoped listeners
  },
  start() {
    // Guard: if (this.state === 'playing') return;
    // Call services.onStart(); start round timers/loops
  },
  reset() {
    // Clear active timers, reset round state (NEVER wipe LocalStorage records)
  },
  destroy() {
    // CRITICAL: clearInterval / clearTimeout / removeEventListener; nullify DOM refs
  },
  getResult() {
    // Return { gameId, completed, score, label, shareText, stats }
  }
};
```

### Services Passed to `init(container, services)`
- `services.storage`: Read/write records via `getRecord(id)` and `updateRecord(id, obj)`.
- `services.audio`: `click()`, `boop()`, `success()`, `fail()`.
- `services.achievements`: `evaluate(result)` or `unlock(badgeId)`.
- `services.announce(text)`: Sends polite screen-reader announcement to `#aria-announcer`.
- `services.onStart()`: Call when round begins (`playing`) to record start stats.
- `services.onFinish(result)`: Call when round completes to log stats, unlock badges, and reveal `Share Result`.
- `services.copyText(text, hostEl, statusEl)`: Copies via `navigator.clipboard.writeText` with a `<textarea>` `Ctrl+C`/`Cmd+C` fallback.

---

## 4. How to Add Game #28

1. Create `js/games/my-new-game.js` implementing `{ id, init, start, reset, destroy, getResult }`.
2. Add an icon entry in `assets/icons/icons.js` (`GAME_ICONS['my-new-game']`).
3. Append a metadata object to `GAMES_REGISTRY` in `js/game-registry.js` with `loader: () => import('./games/my-new-game.js')`.
4. Zero changes are needed in `router.js`, `game-controller.js`, or any existing game!

---

## 5. Key Data Banks & Logic Highlights

- **The Breakup Simulator (`js/games/breakup-simulator.js` + `js/data/breakup-scenarios.js`)**:
  - 10 scenarios × 4 choices (40 choices total).
  - `battery` clamps to `[0, 100]` after every choice, continuing all 10 steps even if `battery` reaches `0`.
  - `biggestMistake` tracks the choice with the lowest negative `change < 0`.
  - `resolveBreakupEnding(battery, flags)` checks flag overrides (`>= 3` `'meme'` → `Meme Lord Single`, `>= 2` `'ghost_self'` → `Mutually Vanished`) before mapping to the 5 score bands (`Soulmate-ish`, `Barely Survived`, `It’s Complicated`, `Ghosted`, `Clown of the Year`).
- **Security / XSS**:
  - All user input (such as Life Rating nickname, Guess the Number input, Typing Chaos text, Emoji guesses) is rendered strictly via `document.createTextNode` / `element.textContent` inside `el()` — never `innerHTML`.

---

## 6. Running & Verifying Locally

Start a static file server from the project root:

```bash
python -m http.server 8080
```

Then visit `http://localhost:8080`.
