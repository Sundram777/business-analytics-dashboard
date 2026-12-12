# Vista Analytics — Business Dashboard MVP

[![CI](https://github.com/Sundram777/business-analytics-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/Sundram777/business-analytics-dashboard/actions/workflows/ci.yml)

Vista Analytics is a responsive sales dashboard built with React, Vite, Tailwind CSS, Express, and CSV uploads. Upload one sales CSV to inspect revenue, distinct orders, product performance, category performance, customer performance, and data quality without a database or authentication layer.

## Features

- CSV upload with drag-and-drop, progress feedback, data-quality reporting, and clear errors
- Strict validation for dates, required fields, numbers, and positive values
- KPI cards, revenue and order charts, product/category/customer tables, and latest transactions
- Browser-local, versioned dashboard results that safely ignore old saved data
- Reproducible upload benchmark and built-in Node test suite

## Tech stack

- Frontend: React, Vite, Tailwind CSS, Axios, Recharts, React Icons
- Backend: Node.js, Express, Multer, csv-parser, CORS, dotenv
- Tests: Node.js `node:test` and `node:assert`

## Installation

Prerequisite: Node.js 18 or later.

```bash
npm ci
npm ci --prefix backend
npm ci --prefix frontend
```

## How to run

```bash
npm run dev
```

Open `http://localhost:5173`. The local API runs at `http://localhost:5000`.

## Testing

Run the backend suite:

```bash
npm test --prefix backend
```

The latest local run passed **27/27 tests**. To collect the built-in experimental coverage report:

```bash
node --test --experimental-test-coverage
```

Run that command from `backend/`. The verified local coverage report was 98.22% lines, 91.13% branches, and 92.73% functions.

## Performance

Run the reproducible local benchmark:

```bash
npm run benchmark --prefix backend
```

Measured locally, in-process, 5 uploads per size, median.

| Rows | CSV size (MiB) | Median response time (ms) | Median RSS change (MiB) |
| ---: | ---: | ---: | ---: |
| 10,000 | 0.62 | 264.12 | -1.64 |
| 50,000 | 3.12 | 970.09 | -3.34 |
| 160,294 | 10.00 | 3027.01 | 2.92 |

- CPU: AMD Ryzen 5 7530U with Radeon Graphics
- RAM: 15.31 GiB
- Node.js: v24.18.0
- OS: Windows_NT 10.0.26300 x64

These figures were measured locally, in-process, with five uploads per size and the median reported. See [docs/performance.md](docs/performance.md) for the same measurement record.

## Sample CSV format

Headers are case-insensitive after trimming. Required headers are `Date`, `Product`, `Category`, `Quantity`, `Price`, and `Customer`. `OrderID` is optional; its accepted header variants are `orderid`, `order id`, `order_id`, and `order-id`.

```csv
Date,Product,Category,Quantity,Price,Customer,OrderID
2026-01-10,Wireless Mouse,Electronics,2,29.99,Acme Inc,ORD-1001
2026-01-22,Office Chair,Furniture,1,249.00,Northstar Co,ORD-1002
2026-02-04,Notebook Set,Stationery,5,12.50,Acme Inc,ORD-1003
```

Dates must be real calendar dates in strict `YYYY-MM-DD` format. They are parsed in UTC, so month grouping does not depend on the machine timezone. Quantity and price must be positive numbers; formatted values such as `$1,200.50` are supported.

## API documentation

### `POST /api/upload`

Uploads and analyzes one CSV file.

- Content type: `multipart/form-data`
- Form field: `file`
- File extension: `.csv` (case-insensitive)
- Max file size: 10 MB
- Success: `201 Created`, with `{ message, fileName, analytics, dataQuality }`

`analytics.summary` includes `totalRevenue`, distinct `totalOrders`, `lineItems`, `totalProductsSold`, `averageOrderValue`, and `bestSellingProduct`. Without an `OrderID` column, each valid row is treated as one order. With the column, repeated IDs are one order and blank IDs each count as their own order.

`dataQuality` is returned with successful uploads and with a zero-valid-row `422` response:

```json
{
  "totalRows": 4,
  "validRows": 1,
  "skippedRows": 3,
  "reasons": {
    "missing_field": 2,
    "invalid_number": 0,
    "non_positive_value": 1,
    "invalid_date": 0
  },
  "examples": [{ "row": 3, "reason": "missing_field" }]
}
```

Errors use a `{ "message": "..." }` body. A zero-valid-row `422` additionally returns `dataQuality` so the UI can explain skipped rows.

| Status | Meaning |
| --- | --- |
| `400` | Missing file, wrong form field, or non-CSV extension |
| `413` | CSV is larger than 10 MB |
| `422` | Missing columns, invalid CSV data, or no valid rows |
| `500` | Unexpected server error; response uses a generic message |

### `GET /api/health`

Returns `{ "status": "ok" }` for a simple health check.

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `5000` | Backend HTTP port |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed frontend origin |
| `VITE_API_URL` | `http://localhost:5000/api` | Frontend API base URL |

Use `backend/.env.example` as the backend environment template. Set `VITE_API_URL` in a frontend Vite environment file only when the API is hosted elsewhere.

## Known limitations

- No database; dashboard results are stored only in the browser’s local storage.
- One file is uploaded and analyzed at a time.
- No authentication or authorization.
- Negative quantities and returns are rejected rather than netted against sales.

## Project placeholders

- Screenshot: add `docs/screenshot.png`.
- Live demo URL: **add after deployment**.
