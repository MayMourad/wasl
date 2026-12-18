# Architecture

## B → C → A hierarchy

| Layer | Role | Code |
| --- | --- | --- |
| **B — Intelligence (core)** | Deterministic engine: demand, equity, accessibility, compatibility, constraints, economics, ranking, explanation, sensitivity | `src/intelligence/` |
| **C — Delivery** | Connect (experts), Labs (resources), Hubs (facilities) feeding the engine | `src/pages/ConnectPage.tsx`, `LabsPage.tsx`, `HubsPage.tsx`, `src/modules/` |
| **A — Experience** | Discover (learners) and Insights (decision-makers) | `src/pages/DiscoverPage.tsx`, `RequestPage.tsx`, `src/pages/insights/` |

```
src/
  types/            domain types (single source of truth)
  data/             JSON datasets + typed loader (reference, evidence, simulated, estimated)
  intelligence/     pure TypeScript engine — no React, no network, no AI service
  repositories/     DemoStateRepository: versioned localStorage (wasl.demo.v1), memory fallback
  services/         AppState provider: runs the engine on every state change
  localisation/     en / ar dictionaries (typed keys; Arabic is complete), translate(), fmt()
  design-system/    tokens.css, base.css, components.css, pages.css
  components/       Logo, ConfluenceHero, ui primitives, CheckList
  layouts/          SiteLayout (header, demo strip, footer), InsightsLayout
  modules/          map/RegionMap (SVG projection), simulation/RobotArmSim
  pages/            route components (insights pages lazy-loaded)
tests/unit          Vitest engine tests
tests/e2e           Playwright browser tests
```

## Engine pipeline

1. **Validate & deduplicate** (`validation.ts`): requests keyed by learner + topic + mode; the latest valid record wins; withdrawn records drop out; invalid records are excluded and counted.
2. **Classify demand** (`demand.ts`): each unique eligible request is evaluated against opportunities on topic, grade, eligibility, format, schedule, travel, fee, access and seats. Seats are allocated in one global pass ordered by `createdAt`, so a seat is never used twice. Incomplete catalogue coverage or unknown option details produce **X (unknown)**, never U.
   - `D = M + U + X`; `UDI = 100 × U / (D − X)`, `null` when `D − X = 0`.
3. **Equity priority** (`equity.ts`): `RPI = 100 × [0.45·min(U/30,1) + 0.35·U/(D−X) + 0.20·min(T/90,1)]`, T = median travel proxy. `U = 0` → no intervention; missing denominator/travel → evidence review. Known samples < 5 are flagged; reported-mode cells < 5 are suppressed.
4. **Scenario generation** (`scenarios.ts`): for the selected group (target = U + X learners) enumerate expert × venue × model. Hard checks (topic, stage, format, schedule, capacity, occupancy, computers, kits at 1:3, connectivity, supervision, ESS threshold) and data checks (unknown → insufficient evidence). Quantity failures regenerate a valid smaller cohort (`-R{n}`).
5. **Access** (`accessibility.ts`): learner-by-learner reachability (eligibility, travel, transport, slot, step-free access, format), capped by capacity. `ACI = 100 × reach / target` with a lower/upper range for unknown learners.
6. **Economics** (`economics.ts`): gross = sum of components (null if any unknown); `net = max(0, gross − confirmed sponsorship)`; gross is the default scoring basis. `CES = 100 × min(65 / (C/R), 1)`; C = 0 & R > 0 → 100; R = 0 → rejected. `ESS = 100 × rubric points / 20`.
7. **Ranking** (`ranking.ts`): `DSS = 0.45 ACI + 0.30 ESS + 0.25 CES` (weights normalised). Feasible and conditional scenarios are ranked separately; infeasible/insufficient are never ranked. Ties: ACI, then ESS, then lower gross, then stable id; equal merit is disclosed. Outcome: `recommended`, `provisional-only` or `no-feasible`. Real status is always `not-approved-pending-confirmation`.
8. **Explanation** (`explainability.ts`): structured reason codes with parameters taken from computed outputs, rendered in either language.
9. **Sensitivity** (`sensitivity.ts`): weight presets, centralised transport sweep, cost-reference sweep, break-even charter cost.

## State and persistence

`AppStateProvider` holds `DemoState` (role, language, dataset mode, demo submissions, planner assumptions, selected community) and persists it through `LocalStorageDemoRepository` under `wasl.demo.v1`. Corrupt or incompatible data is discarded and the app starts fresh. Invalid assumption edits are rejected at the input; if any reach the engine, the planner shows the last valid result and a notice.

## Rendering choices

- No external network at runtime: fonts are bundled (`@fontsource`), the map is local SVG, charts are Recharts.
- Charts always have a data-table alternative (`ChartWithTable`).
- Logical CSS properties, `dir="rtl"` for Arabic, `prefers-reduced-motion` respected.
