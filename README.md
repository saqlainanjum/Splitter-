# SPLITTER — Tip Calculator & Bill Splitter

> A single-screen tip calculator and bill splitter. Live updates as you type — no calculate button needed.

![HTML](https://img.shields.io/badge/HTML-E34F26?style=flat&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![No Dependencies](https://img.shields.io/badge/dependencies-none-brightgreen?style=flat)

---

## Live Demo

🔗 **[saqlainanjum.github.io/Splitter-](https://saqlainanjum.github.io/Splitter-/)**

---

## Features

- ✅ Live calculation — updates instantly as you type, no button needed
- ✅ Tip presets (10% / 15% / 20% / 25%) + custom % input
- ✅ Bill splitter — per-person share with rounding policy
- ✅ Inline validation — errors appear next to the field, no alerts
- ✅ Reset button — returns to clean state
- ✅ Fully keyboard navigable (tab order, arrow keys, Enter to advance)
- ✅ Mobile-friendly — correct keypads, receipt panel reorders on small screens
- ✅ Zero dependencies — no npm, no bundler, no framework

---

## How to Run

### Option A — Just open it

```bash
# double-click index.html in your file manager
# or on macOS/Linux:
open index.html
```

### Option B — Local dev server

```bash
# Python 3 (pre-installed on macOS/Linux)
python3 -m http.server 8080
# visit http://localhost:8080

# or Node.js
npx serve .
# visit http://localhost:3000
```

**Requirements:** None. Any modern browser (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+).

---

## Project Structure

```
Splitter-/
├── index.html    # Markup & semantic structure
├── style.css     # All styles (CSS custom properties, responsive grid)
├── app.js        # All logic (validation, calculation, DOM updates)
├── README.md     # This file
└── ANSWERS.md    # Assessment answers (stack choices, a11y, rounding policy)
```

---

## Rounding Policy

Per-person amounts are **rounded up (ceiling) to 2 decimal places** so the group never underpays. When rounding adds extra, the receipt shows how much was collected above the exact total.

---

## Validation Rules

| Field | Rule |
|---|---|
| Bill amount | Positive number, max Rs 10,000,000 |
| Tip % | 0–100%, decimals allowed |
| People | Positive integer ≥ 1, max 1000 |

All errors are shown inline — no `alert()`, no browser tooltips.

---

*Built as a frontend assessment submission.*
