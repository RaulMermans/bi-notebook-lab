# Release-Level E2E Suite (Sprint 16 Part G)

## Harness

[Playwright](https://playwright.dev), configured in `playwright.config.ts`.
`npm run test:e2e` starts the real Vite dev server
(`webServer` in the config) and drives it in headless Chromium — no mocking,
the same IndexedDB-backed app a learner actually opens.

```bash
npx playwright install chromium   # one-time browser download
npm run test:e2e
```

## Journeys covered

The release suite covers three of the five candidate journeys (A–E).
Journeys A and D were added in Sprint 16. Journey C covers the Free Lab
query editor’s duplicate-removal workflow.

- **Journey A — First-Time Free Lab** (`tests/e2e/free-lab-first-time.spec.ts`):
  open the app cold, start a Practice Project from the empty-state gallery,
  create a measure, see it evaluate, reload the page, and confirm the
  measure survives (IndexedDB persistence). Asserts zero unexpected
  console/page errors throughout.

  Uses the **DAX Playground** practice project rather than **Retail
  Modeling** — Retail Modeling deliberately starts with an empty,
  table-less model (the point of that template is practicing star-schema
  construction), so measure creation isn't available until the learner adds
  relationships. DAX Playground starts from a completed star schema
  specifically so "create a measure" is the very next action, matching the
  spirit of "first successful action" the journey is meant to prove.

- **Journey C — Power Query** (`tests/e2e/power-query.spec.ts`):
  load the Power Query Lab dataset, open `Customers_Dirty` in the query
  editor and remove duplicates by `customer_id`. Check the preview drops
  from 108 to 101 rows, switch back to Source to verify 108 rows, then reload
  and verify the saved step and both previews. Asserts zero unexpected
  console/page errors.

- **Journey D — Portable Project** (`tests/e2e/portable-project.spec.ts`):
  export the active project, mutate the workspace (add a measure that must
  NOT survive), import the exported bundle back, and assert the mutation is
  gone while the original state is restored. This proves import genuinely
  *replaces* the workspace atomically (brief §5–§6) rather than merely that
  a file downloaded successfully.

## Journeys explicitly deferred

- **Journey B — Guided Lesson** (Exercises checkpoint fail → pass → progress
  update): the Learning System's checkpoint flow already has deep
  integration-test coverage (`tests/runtime/learning/*`,
  `tests/runtime/validation/*`) exercising the exact same
  `runValidation`/scoring path a browser session would hit; a browser-level
  test remains deferred.
- **Additional Power Query paths** (such as adding a Custom Column and loading
  its output into a model) are covered headlessly
  (`tests/runtime/query/**`, `tests/runtime/query/steps/**`).
- **Journey E — Destructive Integrity** (blocked delete, workspace survives):
  covered exhaustively at the runtime level
  (`tests/runtime/integrity/*.test.ts`) — the RESTRICT/CASCADE policy itself
  is what's being tested, and that logic is framework-free and already
  fully exercised without a browser.

The runtime suite verifies the deferred behavior. The browser journeys
cover UI wiring, IndexedDB persistence, file download/upload and the browser’s
project import confirmation dialog.

## Philosophy

Per brief §40: assertions target user-visible outcomes (headings, cell
titles, a rendered notice) and the absence of console/page errors — never
exact pixel coordinates or brittle CSS-class-only selectors beyond what's
needed to disambiguate (e.g. `.practice-project-card` to pick a gallery
card by its visible title).
