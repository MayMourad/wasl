# Implementation report — WASL | وصل v1.0 prototype

Prepared 18 December 2026 for the Tatweer Hackathon 2026 Education Track submission (19 December 2026). Team: May Ahmed Mourad, Shamsa Faris Al Mazrouei, Fatima Mohamed Al Mazrouei — ADNOC Schools, Madinat Zayed.

## Summary

A React + TypeScript (strict) + Vite single-page app with a pure TypeScript intelligence engine. Five modules (Discover, Connect, Labs, Hubs, Insights) around one engine, bilingual English / Arabic with full RTL, 16 routes, synthetic data with field-level provenance, and browser-local persistence.

## Verification (executed in this run)

| Check | Result |
| --- | --- |
| `npm run typecheck` | 0 errors |
| `npm test` (Vitest) | 68 / 68 passed — ENG-01…25 plus regressions |
| `npm run build` | Succeeded |
| `npm run test:e2e` (Playwright, Chromium) | 18 / 18 passed — covers QA-01…25 together with unit tests |
| Manual browser review | Planner reference values, map, Arabic RTL at 360 px on 8 routes, no console errors |

Reference scenario reproduced exactly: reach 18 / 26 / 28 of 30; ACI 60.00 / 86.67 / 93.33; ESS 100 / 90 / 85; gross AED 3,000 / 2,150 / 1,950; CES 39.00 / 78.60 / 93.33; DSS 66.75 / 85.65 / 90.83; ranks 3 / 2 / 1; savings 28.33% / 35%; break-even AED 650 / 450.

Defects found and fixed during testing: documented campuses with no kit inventory were wrongly scored as infeasible (now insufficient evidence); form fields stretched in two-column layouts; a visually-hidden table label caused 561 px horizontal overflow on the Demand page at 360 px.

## Status by classification

**Implemented and tested** — request form (validation, dedupe, withdraw, persistence); demand M/U/X, UDI, seat ledger; RPI with flags and suppression; accessibility with ACI ranges; scenario generation with constraints and regenerated cohorts; costs (gross/net), CES, ESS, DSS, ranking and tie-breaks; explanations; editable assumptions with reset and test alternative; sensitivity engine; evidence register and links; bilingual RTL; offline operation; demo reset; corrupt-state recovery; responsive layouts at 360 / 768 / 1440 px; robot-arm simulation.

**Implemented, checked manually only** — sensitivity charts; JSON scenario export; Connect compatibility tables; Hubs facility detail panel; brand assets.

**Partial** — reported-data mode (separation and suppression exist; no import); remote lab (listed, not integrated).

**Untested** — screen readers, Firefox / Safari, automated contrast / axe scan, a live Vercel deployment.

**Planned (P1 / P2)** — mediated contact workflow, coordinator approvals, printable report, production auth and audit, backend, routed travel, measured outcomes. See [STATUS.md](STATUS.md).

## Integrity statements

- No genuine student information is collected; identifiers are pseudonymous demo IDs.
- No direct messaging between learners and adults exists.
- The role switch is labelled a demonstration aid and provides no access control.
- Demo experts and organisations are fictional and never shown as confirmed partners; reference institutions are marked "documented — participation not confirmed".
- WASL is not production-ready and is not institutionally adopted or endorsed.

## Deliverables

Source, lockfile, SVG brand assets, design tokens, datasets, engine, unit and browser tests, and docs (`README.md`, `THIRD_PARTY_NOTICES.md`, `docs/`). The packaged archive `wasl-repository.zip` excludes `node_modules/`, `dist/` and test output.
