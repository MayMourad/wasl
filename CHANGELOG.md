# Changelog

All notable changes to WASL | وصل. Dates are 2026, Gulf Standard Time.

## v0.3.0 — Tatweer Submission Edition (19 December)

### Added
- **Guided live demo at `/demo`.** Eight steps run on the real engine and app state: reference scenario → sample learning request → regional demand → equity comparison → resource matching → three-model comparison → one-click constraint changes → closing. It has a reliable reset, and the 30-learner reference values are recalculated side by side.
- An "Explore the live demo" call to action on the landing page and a "Live demo" link in the header and Index menu.
- **Engine generality.** The programme template now declares its equipment requirement (`learnersPerKit`, `equipmentType`), so disciplines without shared kits can be planned. A second template (Coding & Data, `PRG-CODE-001`) is included as a generality fixture.
- **Tests:**
  - 6 demo-fixture and 4 generality unit tests (78 total);
  - 4 demo browser tests;
  - `/demo` added to the accessibility and overflow scans;
  - axe scan extended to WCAG 2.2 AA rules;
  - Firefox and WebKit projects for the functional suites (`npm run test:e2e:cross`).
- New evidence category **Reference geography** (`REF-GEO`).
- `CHANGELOG.md`.

### Changed
- **Coordinates.** Five community positions now use English Wikipedia infobox coordinates, checked 19 Dec 2026: Madinat Zayed, Liwa Oasis (Mezairaa), Ghayathi, Al Dhannah, Dalma Island. Al Mirfa and Al Sila remain team estimates. All are still labelled approximate town-centre points, and facilities stay at community centres.
- **Evidence re-check (19 Dec 2026).**
  - S08 (Khalifa University AI Winter Camp) is downgraded to *reported*: the page describes a departmental proposal, and its dates have passed.
  - S16 (Superprof hourly rate) is marked *unverified*: the page returned HTTP 403 on re-check.
  - S10 (Etihad Rail) is reworded to "inaugurated 26 Nov 2026; passenger service announced from 30 Nov 2026".
- The landing hero is restacked so the lede reads at full width and the demo button is visible on a 1440×900 screen.
- Mobile header spacing is tightened so the new demo link fits at 360 px.
- Version 0.3.0.

### Unchanged (verified)
- Reference fixtures:
  - DSS 66.75 / 85.65 / 90.83;
  - reach 18 / 26 / 28 of 30;
  - ACI 60.00 / 86.67 / 93.33;
  - gross AED 3,000 / 2,150 / 1,950;
  - savings 28.33% / 35%;
  - RPI 44 / 73;
  - overview D = 120.
- The state schema (`wasl.demo.v1`) and all original tests.

## v0.2.0 — Visual & UX transformation (18 December)

- Editorial Contemporary Heritage redesign of every page: the landing page with the interactive Region Confluence, a distinct layout for each module, and the Delivery Planner decision strip.
- Licensed Al Dhafra photography (Wikimedia Commons: CC BY-SA 4.0 and NASA public domain).
- Dependency-free motion that respects reduced-motion settings.
- axe-core WCAG 2.1 AA, keyboard, reduced-motion and overflow tests (39 browser tests).

## v0.1.0 — Functional prototype (18 December)

- The deterministic intelligence engine: demand classification, RPI, accessibility, scenarios, constraints, costs, DSS, ranking and explanations.
- Five modules and 16 routes, with English and Arabic (RTL).
- Synthetic dataset with evidence classes.
- 68 engine tests and 18 browser tests.
