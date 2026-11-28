# The Useless Website™

A zero-backend, 100% client-side comedy arcade featuring **27 independent mini-games**, harmless pranks, generators, quizzes, puzzles, and the flagship branching narrative game **The Breakup Simulator**.

## Features

- **27 Playable Mini-Games** across 4 categories (`Clicker & Prank`, `Generators`, `Quizzes & Story`, `Arcade & Puzzle`).
- **Flagship Hero Game**: *The Breakup Simulator* with 10 branching scenarios, 40 unique choices, story flags, biggest-mistake tracking, and 6+ endings.
- **Zero Build Step**: Pure HTML5, CSS3, and ES2022 Modules (`<script type="module">`).
- **Hash-Based Routing**: Works seamlessly over static HTTP servers and local files (`#/`).
- **Local Persistence**: Theme, muted-by-default Web Audio synth SFX, reduced motion preference, personal bests, and 10 Hall of Shame achievement badges stored in `localStorage` under `uselessWebsite:v1` (with safe in-memory fallback when storage is disabled).
- **Accessible by Default**: High-contrast tokens, `2px` `#B9F66A` `:focus-visible` outlines, `#aria-announcer` live region, full keyboard operability, and `prefers-reduced-motion` + Settings override support.

## Local Setup

Because modern browsers block ES module imports over `file://` CORS in some setups, serve the folder with any static local server:

```bash
# Python 3
python -m http.server 8080

# Or Node.js
npx serve .
```

Then open `http://localhost:8080` in your browser.

## Project Structure

See [WALKTHROUGH.md](./WALKTHROUGH.md) for a complete developer walkthrough, module contract guide, and instructions on adding Game #28.

## Privacy

100% offline-capable client-side execution. No user accounts, no tracking cookies, no external API calls, and no personally identifiable information (PII) stored.
