# Performance — Mnemonic Quant Lab 2.0

Measured 2026-11-28 with headless Chromium on the production build served locally (service worker
blocked so every load hits the network path), demo profile loaded, median of 5 loads.

| Scenario | Command Center ready | DOMContentLoaded | First contentful paint | Stochastic Studio, 2 000 GBM paths × 250 steps |
|---|---|---|---|---|
| Desktop 1366×900 | 209 ms | 30 ms | 92 ms | 359 ms |
| Phone 390×844, CPU throttled 4× | 538 ms | 112 ms | 264 ms | 733 ms |

Bundle: main JS 464 kB (146 kB gzip), CSS 108 kB (33 kB gzip). Every screen is a lazy route chunk,
so a lab's code loads only when opened.

Caveats: a local server has no network latency, and CPU throttling approximates but is not a real
device. No measurement was taken on the Galaxy Z Fold itself.
