# Service Pulse - Service Usage Dashboard

A full-stack dashboard for analysing service usage, error rates, response times and operational costs using the provided JSON dataset.

## Tech Stack

- Frontend: React.js, Vite, Tailwind CSS, Recharts
- Backend: Node.js, Express.js
- Data Source: JSON

## Getting Started

Requires Node.js 20.19 or above.

```bash
npm ci
npm start
```

Application: http://localhost:3333

For development:

```bash
npm run dev
```

## Features

- Display total requests, error rate and operational cost.
- Filter data by service, date range and search.
- Visualise daily requests and error rates.
- Compare service performance.
- Identify services with increasing error rates.
- Responsive UI with loading and error handling.



I have followed separation of concerns by keeping API calls, business logic, controllers, validation and UI components separate.

## API Endpoints

| Endpoint | Description |
|----------|-------------|
| GET /api/metadata | Available services and dates |
| GET /api/usage | Filtered usage records |
| GET /api/dashboard | Dashboard metrics and insights |

## Data Cleaning

While analysing the dataset, I handled the following issues:

- Removed the duplicate payments-api record.
- Normalised service names to lowercase and excluded the conflicting case variant, pending confirmation.
- Kept missing response times as null.
- Excluded the negative cost from cost calculations, pending billing confirmation.
- Treated missing records as unavailable instead of zero.
- Validated dates, requests and error counts.

After cleaning, 239 valid records remained out of 240 expected service-day records.

## Key Findings

| Metric | Value |
|--------|-------|
| Total Requests | 44,229,319 |
| Total Errors | 167,518 |
| Error Rate | 0.38% |
| Recorded Cost | $16,713.25 (Incomplete) |

The search service showed an increase in error rate from 0.84% to 2.70%, making it the service that requires the most attention.

Worsening services are identified by comparing the latest 7 days with the previous 7 days, provided both periods have complete service-day coverage.

## Testing

```bash
npm test
npm run build
```

## Future Improvements

- Confirm conflicting records with the data provider.
- Add multi-region support.
- Integrate real-time monitoring.
- Make error rate thresholds configurable.

