# Upload benchmark

Command run from the repository root:

```powershell
npm run benchmark --prefix backend
```

Measured locally, in-process, 5 uploads per size, median.

| Rows | CSV size (MiB) | Median response time (ms) | Median RSS change (MiB) |
| ---: | ---: | ---: | ---: |
| 10,000 | 0.62 | 264.12 | -1.64 |
| 50,000 | 3.12 | 970.09 | -3.34 |
| 160,294 | 10.00 | 3027.01 | 2.92 |

## Measurement environment

- CPU: AMD Ryzen 5 7530U with Radeon Graphics
- RAM: 15.31 GiB
- Node.js: v24.18.0
- OS: Windows_NT 10.0.26300 x64

The final row is the largest seeded CSV generated below the 10 MiB upload limit. The largest median response time was below five seconds, so no performance optimization was applied.
