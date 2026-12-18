# WASL | وصل — Regional Education Intelligence & Access Network

**Knowledge beyond distance. · المعرفة تتجاوز المسافات**

WASL is a working prototype of a regional education intelligence engine for Al Dhafra (UAE). It records anonymous learning requests, classifies demand as matched, unmet or unknown, ranks where intervention is most justified (equity-aware), and compares centralised, local and hybrid delivery of a workshop on accessibility, educational suitability and cost — with every figure explained and traced to its evidence.

Prepared for the **Tatweer Hackathon 2026 — Education Track** by students of **ADNOC Schools, Madinat Zayed**:
May Ahmed Mourad · Shamsa Faris Al Mazrouei · Fatima Mohamed Al Mazrouei.

> **Prototype status.** WASL runs on synthetic demonstration data. It is not production software, has no real authentication, holds no real student data, and is not adopted or endorsed by any institution. Recommendations are "feasible within the model", never approved programmes.

## v0.2 — visual and UX transformation

This version redesigns the whole interface: an editorial Emirati identity, an interactive Region Confluence on the landing page, a distinct layout for each module, a decision-support strip in the Delivery Planner, licensed Al Dhafra photography and reduced-motion-safe motion. The engine and data are unchanged. Run `npm run test:e2e` for the functional and axe-core accessibility suites (39 tests). Screenshots are in `docs/screenshots/` (regenerate with `node scripts/screenshots.mjs` against `npm run preview -- --port 4173`). Details are in [docs/IMPLEMENTATION_REPORT.md](docs/IMPLEMENTATION_REPORT.md).

## Quick start

Requires Node.js ≥ 22.12 (see `.nvmrc`).

```powershell
npm ci
```

```powershell
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run typecheck` | `tsc --noEmit` (strict) |
| `npm test` | Vitest engine tests (68) |
| `npm run build` | Typecheck + production build to `dist/` |
| `npm run preview` | Serve `dist/` on a local port |
| `npm run test:e2e` | Playwright browser tests (18) against the built app — run `npm run build` first; first run may need `npx playwright install chromium` |
| `npm run generate:data` | Regenerate the seeded synthetic request dataset |

## What is in the app

| Route | Purpose |
| --- | --- |
| `/` | Home: problem, the B → C → A architecture, five modules |
| `/about` | Team, school, method, P0/P1/P2 scope, limitations |
| `/discover`, `/discover/request` | Opportunity search; anonymous learning-request form |
| `/connect` | Demo experts with compatibility checks (mediated contact only — no direct messaging) |
| `/labs` | Lab resources; in-browser robot-arm **simulation** |
| `/hubs` | Coordinate-projected regional map + facility suitability |
| `/insights` … `/impact` | Demand & equity, accessibility, delivery planner, evidence register, projected impact |
| `/profile` | The demo learner's own requests (withdraw supported) |
| `/admin` | Demo reset, data quality checks, provenance counts |

The demo role switch in the header is a **presentation aid, not access control**.

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — structure, engine pipeline, formulas
- [docs/DATA_DICTIONARY.md](docs/DATA_DICTIONARY.md) — datasets and fields
- [docs/ASSUMPTIONS.md](docs/ASSUMPTIONS.md) — modelling assumptions and deviations from the report
- [docs/ACCEPTANCE_TEST_REPORT.md](docs/ACCEPTANCE_TEST_REPORT.md) — QA-01…25 and ENG-01…25 results
- [docs/STATUS.md](docs/STATUS.md) — P0 / P1 / P2 status
- [docs/LIMITATIONS.md](docs/LIMITATIONS.md) — limitations register
- [docs/BRAND.md](docs/BRAND.md) — identity, tokens, assets
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) — Vercel deployment
- [docs/IMPLEMENTATION_REPORT.md](docs/IMPLEMENTATION_REPORT.md) — what is implemented, tested, partial, planned
- [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)

## Data integrity

- All learner records are synthetic (`DEMO-` identifiers). The request form stores no names or contact details.
- Every dataset field carries an evidence class: verified/published, reported, estimated, simulated or unverified.
- "Reported" mode is intentionally empty: no survey or institutional data has been collected, and none is fabricated.
- Demo experts, organisations and facilities are fictional demonstration records, never presented as confirmed partners.
