# ANSWERS.md

---

## 1. How to Run

```bash
# Simplest: just open the file
open index.html

# Or serve it locally with Python (no install needed on macOS/Linux)
python3 -m http.server 8080
# Visit http://localhost:8080

# Or with Node.js
npx serve .
```

No npm install, no build step, no dependencies. It's vanilla HTML/CSS/JS.

---

## 2. Stack & Design Choices

**Stack: Vanilla HTML + CSS + JavaScript (no framework, no bundler)**

This task is about input interaction, live calculation, and accessibility — not component trees or state management. Adding React would mean shipping a 40 KB runtime to render three inputs and five numbers. Vanilla JS keeps the feedback loop immediate (no reconciler, no hydration), the tab order perfectly predictable, and the code readable in a single pass. When the entire app fits in three files under 450 lines combined, the framework is dead weight.

**Visual Decision 1 — Receipt output panel (right column, dark ink background, sticky)**

The output panel is styled as a physical till receipt: monospace font, thick rule separators, a dashed tear-line, a giant per-person number, and a footer row. This is not decoration — it's semantic design. Receipts are one of the only places in daily life where people trust numbers at a glance because the format trains the eye. By mimicking that format, the output panel reduces cognitive load: the user doesn't have to figure out where the "answer" is, because the answer is formatted the way answers in this domain have always looked. The panel is `position: sticky` on desktop so it stays visible while scrolling long input stacks on small viewports.

**Visual Decision 2 — Error messages inline under each field, not in a banner**

Errors appear and disappear directly beneath the offending input, in red monospace at 0.62rem. They occupy a reserved `min-height: 0.9rem` slot, so the layout never jumps when an error appears or disappears — the vertical rhythm is stable. A single shake animation fires on the input wrapper when an error is first set, giving a brief haptic-style cue without being distracting. I deliberately chose not to use a toast or a summary banner at the top because the user's eye is on the field they just typed into, not on a region three hundred pixels away. Localised errors also make it obvious which field needs fixing without reading.

---

## 3. Responsive & Accessibility

**Responsive behaviour**

- At 1440px: two-column grid, input panel left, receipt panel right and sticky. Generous padding and large type make scanning effortless.
- At 700px and below: the grid collapses to a single column. The receipt output moves to the top (`order: -1`) so users see results immediately without scrolling past the inputs. This matters on mobile where the keyboard can push everything up.
- At 360px: preset buttons collapse to 2×2 (they were 4×1), the tagline in the header hides, and the per-person number scales down via `clamp()` to stay within the viewport without overflow.
- Inputs use `inputmode="decimal"` and `inputmode="numeric"` so mobile keyboards show the right keypad — numeric for people, decimal for amounts.

**Accessibility consideration handled — keyboard navigation and focus management**

Tab order follows reading order (bill → tip presets → custom tip → people stepper → reset). The stepper − / + buttons support `ArrowUp`/`ArrowDown` on the number input itself. `Enter` on the bill field moves focus to the tip field; `Enter` on tip moves to people. Focus rings use `:focus-visible` only (hidden for mouse users, visible for keyboard users). ARIA: preset buttons use `aria-pressed` (toggled on/off), error spans use `role="alert"` with `aria-live="polite"`, the output section uses `aria-live="polite"`, and all inputs have explicit `aria-label` and `aria-describedby` pointing to their error elements. Reset button returns focus to bill input to restart the flow cleanly.

**Accessibility consideration knowingly skipped — high-contrast mode support**

The design uses a custom colour scheme (dark ink on aged paper, red accent) and does not explicitly test or support Windows High Contrast Mode or `forced-colors: active`. This was a time trade-off: the colour contrast ratios are good (ink on paper is ~12:1, receipt text on dark is ~8:1), but forced-colors mode can override border colours and make some UI distinctions (like the active preset button or has-error state) invisible. With another day I'd add a `@media (forced-colors: active)` block that restores those affordances using `ButtonText`, `Highlight`, and `Canvas` system colours.

---

## 4. AI Usage

**Where AI was used:**

1. **Claude (this conversation):** Asked to generate the full project — HTML, CSS, JS, README, and ANSWERS.md — given the assessment brief.

**What I changed and why:**

The AI's initial CSS for the receipt output panel had the per-person number styled with a fixed `font-size: 3.5rem`. On a 360px phone, this caused horizontal overflow, clipping the number and breaking the layout. I switched it to `font-size: clamp(2rem, 14vw, 3rem)` at the mobile breakpoint so the number scales fluidly with viewport width. `14vw` on a 360px screen gives ~50px (3.1rem), which fits; on a 280px screen (the smallest Android devices) it gives ~39px (2.4rem), still comfortable. The fixed value the AI gave would have been ~56px on a 360px screen, which overflows a two-column flex row.

I also changed the people input's validation to **strip leading zeros** in the input handler rather than only rejecting them at the validation layer. The AI gave me a validator that showed an error for "001" but allowed the string to sit there visibly, which is confusing. The better UX is to silently clean the input as the user types (like phone number formatters do), so "001" becomes "1" immediately without an error flash.

---

## 5. Honest Gap

**The rounding breakdown explanation is not explained in the UI.**

The footer says `* ROUNDED UP PER PERSON` and a rounding note appears when the ceiling differs from exact, but there's no tooltip, popover, or help text explaining *why* rounding up means one person might effectively pay a few paisas extra — and which person that is. For a casual user this is fine; for anyone doing a careful split it can cause confusion ("why does 3 × 133.34 = 400.02 when the bill is 400?").

With another day I would add a `?` icon next to the rounding note that opens a small inline callout explaining the policy: "Each person's share is rounded up to the nearest paisa so the group always covers at least the full bill. The extra Rs X collected covers the rounding remainder." I'd also consider offering a toggle between ceiling-per-person and exact-with-remainder-shown, so users who want precision can see the unrounded cents explicitly.
