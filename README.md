# Wayfarer — Smart Trip & Itinerary Planner

Wayfarer is a single-page React application for arranging a trip by day. It is designed to keep working when the browser loses its connection: changes are saved in local storage first and placed in a queue for the mock server when the device is online again.

## Run the project

Requirements: Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

The install script generates the Mock Service Worker file in `public/`. If it is missing, run `npm run prepare:msw` and restart the dev server. Open the local URL printed by Vite.

Useful commands:

```bash
npm run lint
npm test
npm run build
npm run preview
```

## Try the main features

- Add, rename and archive day columns.
- Add, view, edit, delete and move activities. Each activity has a title, notes, duration, estimated cost and category.
- Drag a card into another day or reorder it. Keyboard users can focus a card and press `Alt + Left Arrow` or `Alt + Right Arrow` to move it between days.
- Use `Ctrl/Cmd + Z` to undo, `Ctrl/Cmd + Y` to redo and `Ctrl/Cmd + N` to open the quick-add form when focus is outside an input.
- Search and filter by category. The active filters are reflected in the URL, so the filtered view survives refresh and can be shared.
- Change the display currency or switch the theme. Costs are stored in EGP; USD and EUR are display conversions using fixed illustrative rates in `src/utils/helpers.js`.
- Use the network selector to simulate a normal response, HTTP 500 rollback or HTTP 409 conflict. The conflict dialog compares the local and server versions.
- Choose **Load 520 demo cards** to populate the first day with a larger dataset and exercise the custom list windowing.

## Architecture & engineering trade-offs

The component tree is deliberately divided by responsibility. `Header` owns trip-level controls, `Toolbar` contains search and budget controls, `ItineraryBoard` arranges the day columns, and each `DayColumn` renders its activity cards. The activity details and conflict dialogs are loaded with `React.lazy` so they are not part of the initial interface bundle. `ErrorBoundary` provides a recovery message if a child component fails.

`TripProvider` is the single owner of trip data. It combines Context with `useReducer`; components request changes through mutation actions rather than editing trip objects directly. The reducer also keeps a bounded history of previous trip snapshots for undo and redo. Short-lived form values, modal visibility, filters, theme and currency remain local UI state because they do not belong in the shared itinerary model.

The trip is hydrated from local storage before the planner is displayed. Each mutation updates the reducer immediately, which keeps the interface and calculated totals responsive. The same mutation is then sent to the MSW endpoint. A successful response removes it from the pending queue. An HTTP 500 restores the snapshot captured before the failed mutation and replays later queued changes. An HTTP 409 opens a comparison dialog so the user can keep the local draft or apply the server version. Reconnection events and a 45-second interval attempt to flush queued changes.

Search and category filters are encoded in `URLSearchParams`, separate from the saved trip data. This keeps a shared link from changing the itinerary itself. Daily totals and trip totals are derived from the activity list with memoized selectors instead of being stored as extra state. Cards are memoized, and a small custom windowing approach is used when a day contains more than 30 cards. The windowing implementation uses a fixed card-row height; this is simpler than adding a planner library, but it means unusually long card content should be checked during testing.

One UI edge case addressed in this implementation is a failed optimistic save while more changes are already waiting. The queue item stores its earlier trip snapshot, and rollback reapplies the remaining queued mutations instead of discarding the user's later edits. The MSW network selector makes the success, rollback and conflict paths repeatable during a demonstration.

The filtering path is intentionally separate from the mutation path. Changing a query or category only changes the visible selector result and the URL; it does not dispatch a reducer action or rewrite stored activity data. Daily rollups are calculated from the full activity collection, so hiding a card with a filter does not make the day appear shorter or cheaper. Drag-and-drop uses the browser API directly, with drop targets on both the day column and individual cards so a user can append or insert an activity. The day-column memo comparison checks activity object references and rollup values, which helps unchanged columns skip rendering after a single-card edit.

## Verification status

See `docs/verification-status.md` for the checks completed in the generation environment and the checks that still need a local browser run.

## Submission evidence

The project includes evidence instructions under `docs/`. Do not describe an accessibility audit, performance trace or production screenshot as completed until you have run the checks and saved the actual evidence files. The documentation identifies the exact evidence still to capture.
