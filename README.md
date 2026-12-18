# Service Pulse — service usage dashboard

A small full-stack dashboard for an operations lead reviewing 30 days of historical service metrics. The supplied dataset is included unchanged in `backend/data/service-usage.json`. No database, authentication, external API keys or live data collection are needed.

## Run locally

Prerequisite: Node.js 20.19+ (or a current Node LTS release).

```sh
npm ci
npm start
```

After installing dependencies once, **`npm start` is the single startup command**. It builds the React frontend and starts Express on http://localhost:3333. For development, use `npm run dev` (Vite at http://localhost:5173, Express at port 3333). `npm test` runs the backend tests.

## Design

- React/Vite frontend with Tailwind CSS 3, Recharts, and native fetch. The UI uses a simple, responsive one-column layout and a horizontally scrollable service table.
- Presentational components receive props; the `useDashboard` hook owns API loading, filtering, cancellation, retry and reset behavior. Network calls live in `services/`, and shared formatting lives in `utils/`.
- Express API loads, validates and cleans the source once at startup. Routes define the URLs and connect middleware to controllers; controllers handle HTTP responses, services contain filtering and analytics, and the repository manages the loaded dataset.
- All dashboard sections use the same applied filter scope. The interface handles loading, empty and error states.

### API

| Endpoint | Purpose |
|---|---|
| GET /api/metadata | Services, available dates and dataset-wide cleaning notes |
| GET /api/usage | Cleaned source rows, optionally filtered |
| GET /api/dashboard | KPIs, daily trends, service comparison and worsening-service insights |

Both usage and dashboard accept optional `service`, `startDate`, `endDate`, `search`. Dates are inclusive YYYY-MM-DD within the source range.

Example: `/api/dashboard?service=search&startDate=2026-10-17&endDate=2026-10-30`.

## Data handling decisions

The input contains 241 rows for October 1–30, 2026. Eight services over 30 days imply 240 service-days. The supplied snapshot has one region per service.

- **Exact duplicate:** payments-api on Oct 12 appears twice. Retain one row, not both.
- **Conflicting case variant:** on Oct 19, both payments-api and Payments-API map to the same service/date/region, but their metrics differ. Retain the uniquely canonical lowercase row and exclude the ambiguous uppercase variant. The excluded row resembles web-gateway in volume and latency, but guessing its identity is unsafe; do not relabel it. Flag this for confirmation with the source owner. This is a deliberate heuristic, not a claim of certainty. Multiple conflicting records with no uniquely canonical entry are all excluded.
- **Missing service-day:** web-gateway has no accepted record on Oct 19. Do not fabricate zero traffic; flag incomplete coverage. There are 239 retained records. The app's coverage model expects one service-day per service; multi-region datasets would require a region-aware expected inventory.
- **Missing p95:** media-resize Oct 5 and auth-api Oct 15 stay null. Exclude them from average daily p95, retaining other metrics.
- **Negative cost:** search Oct 9 has -$130.28. Treat as unknown pending confirmation (it could be a legitimate billing credit). Keep valid traffic/error metrics. Display the known cost subtotal with incomplete coverage rather than treating the amount as zero.
- Validate dates and nonnegative integer request/error counts, with errors <= requests. Invalid identifiers or counts exclude a record. Trim and lowercase service identifiers. Unknown or invalid latency/cost is null rather than zero.

## Metrics and insights

- Total requests: sum of accepted request counts.
- Overall error rate: total errors / total requests × 100, not an average of per-row percentages. Undefined for zero requests.
- Recorded cost: sum of known costs (rounded to integer cents before summing).
- Average daily p95: arithmetic mean of available daily p95 measurements, **not** an aggregate request-level p95.
- Worsening service: compare traffic-weighted error rates of the latest seven calendar days in the selected interval to the preceding seven. Require all 14 service-days, nonzero request denominators and an increase of at least 0.10 percentage points. This is a chosen triage threshold, not a contractual service-level target. The largest qualifying increase is highlighted.

For the supplied data after cleaning, the dashboard shows 44,229,319 requests, 167,518 errors (0.38%), $16,713.25 recorded cost (incomplete), and 239/240 expected service-days. Search's error rate increases from 0.84% to 2.70%, approximately +1.85 percentage points.

## Verification

`npm test` checks deduplication and null handling, weighted calculations, data-specific coverage and alert behavior, API validation, filtered responses, shared metadata, the default totals, and the API 404 fallback. All five automated backend tests pass. `npm run build` checks production compilation and passed.

The refactored dashboard was also checked in a headless Chromium browser at desktop (1440 px) and mobile (390 px) widths. Verified the initial totals, metric toggle, filtering, empty state, resetting, table drill-down, and data-quality dialog including Escape dismissal; no JavaScript page errors or page-level horizontal overflow were detected. The mobile service table scrolls horizontally. The build continues to report a non-blocking bundle-size warning from the charting dependencies.

## Limitations / what I would change

First, I would resolve the ambiguous Oct 19 record with the data owner and replace the heuristic with a documented source contract including stable record IDs, service/region inventory and billing credit semantics. The dashboard is a historical snapshot; it does not infer missing measurements, set health targets or integrate live monitoring.

## Source structure

```text
backend/
  app.js                         # Express configuration and middleware
  server.js                      # HTTP server startup
  controllers/
    usage.controller.js          # Request handlers
  routes/
    usage.routes.js              # API endpoints
  middleware/
    validateUsageFilters.js      # Query validation
    errorHandler.js              # Shared HTTP error handling
  repositories/
    usage.repository.js          # Load cleaned dataset and expose metadata
  services/
    dataCleaning.service.js      # Validation, deduplication, cleaning
    usage.service.js             # Record filtering
    analytics.service.js         # KPI, daily trend, and insight calculations
  utils/
    dates.js                     # Date validation and calendar helpers
  data/
    service-usage.json
  tests/
    usage.test.js
frontend/
  index.html
  vite.config.js
  src/
    main.jsx                     # React entry point
    App.jsx
    pages/
      DashboardPage.jsx          # Compose dashboard sections
    layouts/
      DashboardLayout.jsx        # Header, navigation, and content area
    components/ui/
      Panel.jsx
      PanelHeading.jsx
      StatusMessage.jsx
    features/dashboard/
      components/
        DashboardHeader.jsx
        DashboardFilters.jsx
        MetricCards.jsx
        TrendInsight.jsx
        PerformanceChart.jsx
        ServiceTable.jsx
        DataQualityDialog.jsx
      hooks/
        useDashboard.js          # Filter state, API lifecycle
    services/
      http.js                    # Shared HTTP helper
      usageApi.js                # Dashboard API calls
    utils/
      formatters.js
    styles.css                   # Tailwind directives and global base styles
tailwind.config.js
postcss.config.js
package.json
package-lock.json
README.md
```

The root package manages both apps so the original single-command startup works unchanged.

Dataset supplied by the hiring assignment: https://hiring.id8devhub.com/datasets/service-usage.json
