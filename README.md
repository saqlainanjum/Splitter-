# SPLITTER — Tip Calculator & Bill Splitter

A single-screen tip calculator and bill splitter. Live updates as you type — no calculate button needed.

## How to Run

### Option A — Just open it (zero deps)
```bash
open index.html
# or double-click index.html in your file manager
```
It's a plain HTML/CSS/JS app with no build step. Works in any modern browser.

### Option B — Local dev server (recommended for correct MIME types)
```bash
# Python 3 (comes pre-installed on macOS/Linux)
python3 -m http.server 8080
# then visit http://localhost:8080

# Or with Node.js
npx serve .
# then visit http://localhost:3000
```

### Requirements
- **None** — no npm install, no bundler, no framework.
- A modern browser (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+).

---

## Project Structure

```
tipcalc/
├── index.html    # Markup & semantic structure
├── style.css     # All styles (CSS custom properties, responsive grid)
├── app.js        # All logic (validation, calculation, DOM updates)
├── README.md     # This file
└── ANSWERS.md    # Submission answers
```
