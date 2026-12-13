# Accessibility audit record

**Status: runtime audit still needs to be performed.** This file is an audit worksheet, not a claim that an axe-core scan has already returned zero issues.

## Checks implemented in the interface

- Semantic header, main, section, form, button, label and table elements are used for the main workflows.
- Form controls have visible labels or screen-reader-only labels.
- Activity cards can receive keyboard focus. `Alt + Left Arrow` and `Alt + Right Arrow` move a focused activity between adjacent day columns.
- The activity, conflict and confirmation dialogs use `role="dialog"`, `aria-modal="true"`, an accessible title, Escape dismissal and a basic Tab focus loop.
- Toasts, filter-empty results and overpacked-day warnings use live/status announcements.
- Focus-visible outlines and reduced-motion preferences are included in the stylesheet.

## Required runtime audit before submission

1. Start the app with `npm run dev` and open it in Chrome.
2. Run axe DevTools or the axe-core browser extension on the initial page.
3. Repeat the scan with the activity form open, the confirmation dialog open, and a populated day visible.
4. Fix every critical or serious issue. Re-run the scans after fixes.
5. Save the actual report or screenshots in `docs/evidence/` and record the tool/version and date below.

| Field | Result |
|---|---|
| Tool and version | Pending |
| Date tested | Pending |
| Initial workspace | Pending |
| Activity dialog | Pending |
| Confirmation / conflict dialog | Pending |
| Critical issues | Pending — do not assume zero |
| Serious issues | Pending — do not assume zero |

A clean source review is not a substitute for a browser-based WCAG/axe audit. Also test the complete keyboard workflow manually, including focus return after closing each dialog.
