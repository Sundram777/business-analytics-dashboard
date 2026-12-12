# Phase 0 baseline

## Method

This measurement used the unchanged Express application and its real `POST /api/upload` endpoint. A temporary Node module imported `backend/server.js`, started `app` on an ephemeral local port, and posted both fixtures with `fetch` and `FormData`.

Command run from the repository root:

```powershell
$phaseScript = Join-Path $env:TEMP 'phase0-upload-check.mjs'
node $phaseScript
```

The temporary module was removed after the check. It submitted `sample-data/sales-sample.csv` and `sample-data/bad-sample.csv` to the same endpoint instance.

## Actual endpoint output

```json
{
  "sample": {
    "status": 201,
    "summary": {
      "totalRevenue": 1327.88,
      "totalOrders": 8,
      "totalProductsSold": 39,
      "averageOrderValue": 165.99,
      "bestSellingProduct": "Notebook Set"
    }
  },
  "bad": {
    "status": 201,
    "summary": {
      "totalRevenue": 20,
      "totalOrders": 4,
      "totalProductsSold": 0,
      "averageOrderValue": 5,
      "bestSellingProduct": "Wireless Mouse"
    }
  }
}
```

## Baseline observation

For `bad-sample.csv`, the unchanged application accepted all four CSV rows as orders and returned $20.00 total revenue, 0 products sold, and a $5.00 average order value. This is the before-state for the validation and analytics corrections in later phases.
