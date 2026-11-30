# The Useless Website™ (v4.0)

A free, zero-backend, cross-device comedy arcade featuring **27 mini-games**, harmless pranks, generators, quizzes, puzzles, and the flagship branching narrative **The Breakup Simulator**.

## Highlights

- **Works Everywhere**: Double-click `index.html` directly (`file://`) OR deploy statically to **Vercel**, GitHub Pages, or Netlify with zero build step.
- **Classic ES2020 Scripts (`window.UW`)**: No bundler, no frameworks, no external fonts or CDNs.
- **Device-Safe & Cross-Device**: Pointer events (`>= 44×44 px` targets), mobile portrait & landscape layouts, keyboard navigation, automatic Lite Mode on constrained devices, hidden-tab pause/resume, and an error boundary.
- **Emoji-Safe**: Standard Unicode 11.0 emoji with canvas detection and text fallbacks.
- **Privacy First**: Zero tracking, zero accounts. Records and settings live locally under `uselessWebsite:v1`.

## Local Run & Checks

Open `index.html` directly in your browser, or run any static server:

```bash
python -m http.server 8080
```

Run automated content, safety, and maze checks (requires Node.js):

```bash
node tools/check-content.js
node tools/verify-mazes.js
```

## Deploy to Vercel

This repository is ready for one-click static deployment on Vercel:

1. Push to GitHub.
2. Import the repository in [Vercel](https://vercel.com/new).
3. Keep **Framework Preset** as `Other` and **Build Command** / **Output Directory** as default (root `.`).
4. `vercel.json` automatically configures the HTTP `Content-Security-Policy` header from PRD v4.0 Section 13.

See [WALKTHROUGH.md](./WALKTHROUGH.md) for the complete architecture guide.
