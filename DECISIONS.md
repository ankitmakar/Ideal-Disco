# Design & Implementation Decisions (DECISIONS.md)

Log of minimal safe defaults chosen where PRD v4.0 intentionally left implementation details flexible:

- **Vercel Hosting (`vercel.json`)**: Added `vercel.json` setting `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, and `Referrer-Policy: no-referrer` HTTP headers per Section 13 without adding a meta CSP tag to `index.html` (preserving local `file://` compatibility).
- **Game 25 (`typing-chaos`) Quotes**: Prompt #4 uses standard ASCII double quotes (`"Love you"`) rather than smart/curly quotes so players on standard laptop and mobile keyboards can type exact matches cleanly.
- **Game 12 (`red-flag-scanner`) & Game 02 (`useless-button`) Data**: Stored small game-specific constant lists directly inside their respective IIFE modules (`js/games/red-flag-scanner.js` and `js/games/useless-button.js`) per Section 9.1's `js/data/` file list.
- **CSS Progress & Meter Elements**: Progress bars animate exclusively via `transform: scaleX(...)` on `.progress-fill-scale` (GPU-composited) rather than `width`, and interactive markup avoids inline `style=` attributes so `style-src 'self'` CSP remains strictly satisfied.
