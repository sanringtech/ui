---
'@sanring/cli': minor
---

**Breaking:** `@sanring/cli` now requires Node.js >= 22.12.0 (previously >= 18), because its `commander` dependency was upgraded from 12 to 15, which is ESM-only and needs Node.js 22.12. `sanring doctor` now checks the full version (major.minor.patch), so Node.js 22.11.x and older are reported as errors. Angular 22 apps already need a newer Node.js (`^22.22.3 || ^24.15.0 || ^26.0.0`), so most projects are unaffected.
