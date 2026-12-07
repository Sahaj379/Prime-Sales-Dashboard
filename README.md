# Prime Ecommerce | Sales Console

Responsive React (Vite) admin dashboard: four interactive metric cards plus a sortable, filterable, paginated transaction table over 240 mock November 2026 orders (INR). No backend, auth or payments.

## Setup
```bash
npm install
npm run dev       # dev server
npm run build     # production build -> dist/
npm run preview   # serve the build
npm test          # vitest + jsdom suite (12 tests)
```
Node 22 LTS. Deploy (Vercel/Netlify): build `npm run build`, output `dist`, root = this folder.

## Component structure
```
src/
  App.jsx                    state (filters, sort, page) + derived data (useMemo)
  hooks.js                   useTransactions: fetch JSON, loading/error/retry
  utils/data.js              filterRows, computeMetrics, sortRows, formatINR (pure)
  components/Header.jsx      brand bar (prime-mark.svg)
  components/SummaryCards.jsx four <button aria-pressed> cards
  components/Filters.jsx     search, status, category, Clear filters
  components/TransactionTable.jsx semantic table, aria-sort headers, empty state
  components/Pagination.jsx  Previous/Next + range status
  styles/app.css, base.css   modular CSS, brand tokens as CSS variables
```
Only `rows`, `filters`, `sort` and `page` are stored. Filtered rows, metrics, sorted rows and the page slice are derived with `useMemo`; no effects set derived state. Leaf components are `React.memo` with `useCallback` handlers, so unrelated state changes don't re-derive or re-render them.

## Metric logic (computed from search/category/status-filtered rows)
- Paid revenue = sum of `amount` where status is Paid
- Total orders = row count
- Average paid order = paid revenue / Paid count (0 if none, never NaN)
- Refunded orders = count of Refunded (refunded amounts are never added to revenue)

Card clicks: Paid revenue and Average paid order select Paid; Refunded selects Refunded; Total orders clears status. Clicking the already-active status returns to All. Search and category are preserved. Active cards show a highlighted state, `aria-pressed` and hint text.

## Table behavior
Default sort: date descending, ID descending tie-break (the same tie-break keeps every sort deterministic). Numeric sort for quantity/amount, chronological for ISO dates, natural-order text for others. Trimmed case-insensitive ID search; category and status combine with AND. Filters and sort reset to page 1. Page size 10. Loading, error (with retry) and empty states. Status is shown as text badges, not colour alone.

## Responsive approach
Cards use `repeat(auto-fit, minmax(220px, 1fr))` (2 columns under 600px). Filters wrap and stack on mobile. The table sits in a local `overflow-x: auto` region (keyboard focusable) so all six columns stay reachable on mobile while the page itself never scrolls sideways.

## Actual test results
Run with `npm test` (vitest 3 + jsdom + Testing Library, real React render, fetch stubbed with the real JSON; console.error/warn spied). Result: **12/12 passed**; `npm run build` succeeds (150.6 kB JS, 48.7 kB gzip).

| TEST_CASES # | Result | How verified |
|---|---|---|
| 1 Initial load | Pass | 240 unique IDs; 10 rows, dates descending, "Page 1 of 24"; metrics match independent calculation (paid revenue ₹6,11,679; 160 paid; average ₹3,822.99; 22 refunded) |
| 2 Sorting | Pass | Amount, quantity, date, category, ID asc/desc ordered correctly, 240 rows each; aria-sort toggles in UI |
| 3 Search | Pass | `"  pr-1240 "` returns exactly PR-1240; unknown ID gives empty state and zero metrics, no NaN |
| 4 Combined filters | Pass | Category + status rows all satisfy both; count/metrics match source; Clear restores 240 |
| 5 Cards | Pass | Status selection, toggle-off, aria-pressed on both Paid cards, category preserved |
| 6 Pagination | Pass | Next/Previous, boundary buttons disabled, last page 231–240, 240 distinct IDs, filter resets to page 1 |
| 8 Console | Pass (jsdom) | No console errors or warnings during load, search, sort, filter, pagination, error/retry |
| 9 Build | Partial | `npm run build` passed; deployed URL checks **not performed** |

**Manual browser checks (performed by the developer in Chrome on Windows):**

- **TEST 1 (initial load):** Pass on localhost and on the live URL. 240 orders, 10 rows on page 1, "Page 1 of 24", cards show ₹6,11,679 / 240 / ₹3,823 / 22.
- **TEST 7 (responsive):** Pass at 390, 768 and 1440 px. Cards wrap fluidly, there is no page-level horizontal scroll, the table scrolls only inside its own region, and the keyboard focus outline is visible when tabbing.
- **TEST 8 (console):** Pass. No errors or warnings in the browser console during initial load, sorting, filtering, pagination and after reloading the deployed URL.
- **TEST 9 (build and deployment):** Pass. `npm run build` succeeds and the Vercel deployment opens without login. Search, Amount sort (both ways), card clicks and pagination were repeated on the live URL.
- **Fixes made during testing:** None.

## Limitations
Client-side only, single JSON dataset; ID search only; no URL-synced state; no column-visibility controls.
