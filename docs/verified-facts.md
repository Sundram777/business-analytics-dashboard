# Verified facts

Only command-verified facts are recorded here.

## Automated tests

- **27 of 27 backend tests passed.** Command: `npm test --prefix backend`.
- **Built-in experimental coverage:** 98.22% lines, 91.13% branches, and 92.73% functions. Command, run from `backend/`: `node --test --experimental-test-coverage`.

## Upload benchmark

Command: `npm run benchmark --prefix backend`.

| Rows | CSV size (MiB) | Median response time (ms) | Median RSS change (MiB) |
| ---: | ---: | ---: | ---: |
| 10,000 | 0.62 | 264.12 | -1.64 |
| 50,000 | 3.12 | 970.09 | -3.34 |
| 160,294 | 10.00 | 3027.01 | 2.92 |

The command was measured locally, in-process, with five uploads per size and the median reported. Environment: AMD Ryzen 5 7530U with Radeon Graphics, 15.31 GiB RAM, Node v24.18.0, Windows_NT 10.0.26300 x64.

## API surface

- **2 HTTP endpoints:** `GET /api/health` and `POST /api/upload`. Command: `rg -n "app\.(get|post|put|patch|delete)|router\.(get|post|put|patch|delete)" backend`.

## Bad fixture result

- **Before the validation changes:** `bad-sample.csv` returned $20.00 revenue, 4 orders, 0 products sold, and $5.00 average order value. Command: the real endpoint check recorded in `docs/baseline.md`.
- **After the validation changes:** `bad-sample.csv` has 1 valid row and 3 skipped rows (2 `missing_field`, 1 `non_positive_value`), with $50.00 revenue, 1 order, 2 products sold, and $50.00 average order value. Command: `npm test --prefix backend` (the exact-fixture endpoint test).

## CI workflow

- **Status:** configured locally in `.github/workflows/ci.yml`; no remote GitHub Actions run has been verified yet. Local existence check: `Test-Path .github/workflows/ci.yml`.
