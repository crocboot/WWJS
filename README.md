# What Would Jesus Say? - Spec-Driven Implementation

This project is built with a spec-driven approach: each feature maps directly to a requirement, and behavior is verified against acceptance criteria.

## Project Goal

Create an interactive quote/verse webpage where users can:

- Click a button to get a quote or Bible verse.
- Filter by category.
- Avoid immediate duplicate quotes.
- View user-submitted attribution when applicable.
- Enjoy a polished, themed experience (holy/ethereal style, SVG visuals, optional chime).

## Tech Stack

- `index.html` - structure and SVG UI elements
- `styles.css` - visual theme, layout, animations, responsive behavior
- `script.js` - quote logic, API integration, chime synthesis, cooldown/rate limiting

## Spec -> Implementation Mapping

### 1) Random quote generation
**Spec:** Clicking the main button shows a quote.  
**Implemented in:** `script.js` via `generateFilteredQuote()`  
**Notes:** Button is wired in `addEventListener("click", generateFilteredQuote)`.

### 2) Do not show same quote consecutively
**Spec:** A new click should show a different quote from the previous one when possible.  
**Implemented in:** `pickDifferentQuote(pool)` with `lastDisplayedText`.

### 3) Category filtering
**Spec:** Dropdown chooses quote category before random selection.  
**Implemented in:** `getLocalQuote(selectedCategory)` using:

```js
quotes.filter((q) => q.category === selectedCategory)
```

`filter()` creates a subset first, so random selection only happens inside the chosen category.

### 4) Quote object shape
**Spec:** Use objects with `text`, `author`, `category`; include submitter for user-added content.  
**Implemented in:** `quotes` array in `script.js` with optional `submittedBy`.

### 5) Show submitter for user-added quote
**Spec:** Display the submitting student name when relevant.  
**Implemented in:** `sourceText` formatter in `generateFilteredQuote()`  
**Current user submission:** Tony C.

### 6) Bible API integration with fallback
**Spec:** Allow many different verses beyond static local array.  
**Implemented in:** `fetchBibleVerse(selectedCategory)` using `https://bible-api.com/...`  
**Fallback:** If API fails, `catch` path uses local quotes via `getLocalQuote(selectedCategory)`.

### 7) Rate limiting (one click every 3 seconds)
**Spec:** Prevent rapid repeated triggering.  
**Implemented in:** `isQuoteOnCooldown`, `CLICK_COOLDOWN_MS = 3000`, `startQuoteCooldown()`.  
**UX behavior:** Main button disables during cooldown.

### 8) Holy Spirit glow behavior
**Spec:** Glow should not overlay form/card and should breathe after click.  
**Implemented in:** `styles.css` + `animateHolySpiritGlow()`  
- Glow is layered behind content (`z-index` strategy).
- Breath animation is click-triggered (`.is-breathing`) rather than always on.

### 9) Chime toggle and instrument-like sound
**Spec:** Add bell toggle and allow on/off for sound.  
**Implemented in:**  
- UI: `#toggleChime` with animated SVG bell in `index.html`  
- Logic: `chimeEnabled`, `handleChimeToggle()`, `updateChimeToggleUI()`  
- Sound: `playBlessingChime()` using Web Audio API with staggered partials to emulate chime bars

### 10) Visual design polish
**Spec:** Improve visual clarity and style for extra credit.  
**Implemented in:** `styles.css`  
- Ethereal gradients, soft card sheen, ornamental SVG motifs, responsive adjustments.

## Accessibility and UX Notes

- `aria-live="polite"` on quote region for assistive updates.
- Bell toggle includes `aria-pressed`, `aria-label`, and `title`.
- `prefers-reduced-motion` media query disables animations for users who prefer less motion.

## How to Run

Open `index.html` in a browser, or serve locally:

```bash
python -m http.server 8000
```

Then visit:

`http://localhost:8000/`

## Manual Verification Checklist

- [ ] Main button shows quote/verse on click
- [ ] Category filter changes result pool correctly
- [ ] Same quote does not repeat immediately when alternatives exist
- [ ] User Added displays submitter as "Tony C."
- [ ] API verses load when online
- [ ] Local fallback works when API is unavailable
- [ ] Chime toggle switches audio on/off
- [ ] Bell remains in lower-right corner
- [ ] Click rate limit enforces 3-second cooldown
- [ ] Holy glow breathes after click and does not wash over card/form content

## Spec-Driven Development Notes

This project follows a simple spec loop:

1. Define behavior as testable requirement statements.
2. Implement the smallest coherent feature unit.
3. Validate against acceptance criteria.
4. Iterate visually and functionally without breaking prior specs.

That keeps the code focused on outcomes instead of ad-hoc UI changes.
