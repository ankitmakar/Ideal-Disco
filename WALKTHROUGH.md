# Developer Walkthrough — The Useless Website™ (v4.0)

This walkthrough documents the v4.0 architecture, runtime services, safety systems, Vercel deployment setup, and how to extend or maintain the arcade.

---

## 1. v4.0 Architecture Summary

Version 4.0 uses **classic `<script defer>` tags + a single `window.UW` namespace** (ES2020 syntax only). Unlike ES modules, classic scripts work **both** when double-clicking `index.html` directly (`file://`) and when served on static hosts like **Vercel**.

- **Namespace & DOM Builder (`js/core/namespace.js`)**: Defines `window.UW`, `UW.registerGame()`, `UW.registerData()`, `UW.el()`, and `UW.formatDuration()`. All dynamic text goes through `textContent` / `createTextNode` (zero `innerHTML` with user strings, zero inline `style=` markup attributes).
- **Leak-Proof Scope (`js/core/scope.js`)**: Every game creates one scope via `services.createScope()`. Games **must** register all timers (`scope.timeout`, `scope.interval`), animation frames (`scope.raf` with `dt` clamped to `100 ms`), and listeners (`scope.on`) through this scope so `destroy()` guarantees zero leaked tasks.
- **Safe Storage (`js/core/storage.js`)**: Manages LocalStorage key `uselessWebsite:v1` using dot-paths (`get`, `set`, `update`, `reset`) with `500 ms` debounced writes, `<= 20 KB` guard, JSON schema validation, and automatic in-memory fallback when storage is disabled.
- **Settings & Visual Modes (`js/core/settings.js`)**: Resolves Dark/Light theme, Reduced Motion (`system` / `on` / `off`), and Lite Mode (`auto` / `on` / `off`).
- **Web Audio Synth (`js/core/audio.js`)**: Generates muted-by-default synth cues (`tap`, `win`, `lose`, `tick`, `error`, `unlock`) capped at gain `<= 0.2`, duration `<= 250 ms`, and `<= 8` live oscillators. Suspends automatically when leaving a game or hiding the tab.
- **Emoji Detection (`js/core/emoji.js`)**: Tests `🧠` on a `16×16` canvas at boot and toggles `body.no-emoji` if unsupported, falling back to `data-fallback` labels. All emoji across the codebase are strictly Unicode ≤ 11.0 with zero ZWJ sequences.
- **Safety & Error Boundary (`js/core/safety.js`)**:
  - Catches uncaught errors (`window.onerror`, `unhandledrejection`) and displays a friendly recovery panel (`"This game tripped over a cable 🔌"`).
  - Auto-enables **Lite Mode** on low-memory/low-core devices, `Save-Data`, or `>3` long tasks (`>200 ms` in `5 s`).
  - Pauses timed games on `visibilitychange` (tab hidden) and displays a tap-to-resume overlay (Reflex Test safely resets to Idle).
  - Shows a single dismissible `"Time for a stretch 🧘"` toast after 20 minutes of continuous play.
- **Dynamic Script Loader & Controller (`js/app/game-controller.js`)**: Lazily injects `<script>` tags for a game's `deps` (`js/data/*.js`) and module (`js/games/<id>.js`), manages `Idle → Playing → Paused → Finished → Destroyed`, excludes hidden-tab time from `totalPlaySeconds`, and triggers achievements via `services.complete(result)`.

---

## 2. Folder Map

```text
.
├── index.html                  # App shell, header, #app-main, #toast-container, <noscript>
├── vercel.json                 # Vercel static config + strict HTTP CSP header (§13)
├── README.md                   # Quickstart, checks, and Vercel deploy guide
├── WALKTHROUGH.md              # This developer guide
├── DECISIONS.md                # Minimal safe defaults log
├── LICENSE                     # MIT License
├── css/
│   ├── tokens.css              # Dark/Light palette tokens + focus ring tokens
│   ├── base.css                # Reset, safe-area padding, .emoji fallback, .reduced-motion/.lite-mode
│   ├── layout.css              # Header + mobile menu, tactile hero, responsive grid, pause overlay
│   ├── components.css          # Tactile buttons, game cards, scaleX progress bars, modals, toasts
│   └── games.css               # Game arenas, chat UI, 3x3 whack grid, 4x4 memory, 9x9 maze
├── js/
│   ├── core/                   # namespace, scope, storage, settings, audio, achievements, share, emoji, safety
│   ├── app/                    # game-registry, game-controller, router, 4 views, main
│   ├── data/                   # 12 pure data banks registered via UW.registerData()
│   └── games/                  # 27 isolated game modules registered via UW.registerGame()
└── tools/
    ├── check-content.js        # Verifies 27 contracts, data counts, forbidden APIs, emoji safety, budgets
    └── verify-mazes.js         # BFS verification (par 12 / 24 / 30) for Tiny Maze
```

---

## 3. Game Module Contract (`js/games/<id>.js`)

```js
(function () {
  'use strict';

  window.UW.registerGame({
    id: 'my-game',
    create: function () {
      var container = null;
      var svc = null;
      var scope = null;
      var state = 'idle';

      return {
        init: function (c, services) {
          container = c;
          svc = services;
          scope = svc.createScope();
          // Render intro UI and bind listeners with scope.on(...)
        },
        start: function () { /* idle|finished -> playing; call svc.onStart() */ },
        pause: function () { /* REQUIRED if timed: true in registry */ },
        resume: function () { /* REQUIRED if timed: true in registry */ },
        reset: function () { /* scope.clearAll(); reset round state; keep saved records */ },
        destroy: function () { scope.dispose(); container = null; svc = null; state = 'destroyed'; },
        getResult: function () {
          return { gameId: 'my-game', completed: true, score: 0, label: '', shareText: '', stats: {}, newRecord: false };
        }
      };
    }
  });
})();
```

---

## 4. Publishing to Vercel

1. Ensure `vercel.json` is committed at the project root. It configures:
   - `Content-Security-Policy`: `default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'none'; base-uri 'none'; form-action 'none'`
   - `X-Content-Type-Options: nosniff`
   - `Referrer-Policy: no-referrer`
2. In Vercel:
   - **New Project** → import `ankitmakar/Ideal-Disco`.
   - **Framework Preset**: `Other` (no build command needed, output directory `.`).
   - Click **Deploy**. Every static HTML/CSS/JS asset serves directly over HTTPS with zero build time.

---

## 5. Adding Game #28

1. Create `js/games/<new-id>.js` wrapped in an IIFE calling `UW.registerGame(...)` (using only `scope` for timers/listeners and ES2020 syntax).
2. Add any pure data bank under `js/data/<new-id>.js` using `UW.registerData(...)`.
3. Add a registry entry in `js/app/game-registry.js` (including `timed: true/false` and `deps`).
4. Run `node tools/check-content.js` to verify contract, emoji safety, forbidden APIs, and size budgets.
