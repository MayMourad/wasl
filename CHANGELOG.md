# Changelog

All notable changes to WASL | وصل. Dates are 2026, Gulf Standard Time.

## Credits (27 December)

- **Teacher:** Ms. May Taha (أ/ مي طه) is named with the team on the landing page, About page, demo close and footer.
- **School:** the ADNOC Schools logo appears in the footer, and its emblem beside the school name on the landing page, About page and demo close.
- **About page:** the showcase milestone now reads 27 December.

## Wording corrections (27 December)

Text only, in English and Arabic. No engine, figure, route or layout change.

- **Demo constraint button:** "Campus transport sponsored (AED 0)" is now "Campus transport costs nothing (AED 0)". The test sets gross transport cost to zero; sponsorship lowers only net cost.
- **Demo closing statement:** "within budget" is now "with estimated costs shown". The engine has no budget limit.

## v0.4.0 — Experience & Motion Edition (22 December)

Live at https://wasl-dhafra.vercel.app since 22 December, on the team's instruction. The address, routes and QR target are unchanged. The previous production deployment (v0.3.0) is kept for instant rollback.

### Changed
- **A new visual world: the Majlis.** The landing is a majlis drawn in plan.
  - Each of the seven Al Dhafra communities has a seat on the walls, banded in authored Al Sadu motifs, with its live unmet-request count and priority rank. The denser the weave, the more unmet demand.
  - Warp threads converge from every seat onto the reference delivery plan. Each thread's weight shows that community's unmet demand, and communities with none get a slack, dashed thread.
  - The plan's three options are woven to the length of their engine score.
  - The primary action, "Run the live demo", sits in the doorway.
- **Pull one thread.** Four real demo constraints can be pulled from the landing. The engine reruns, an infeasible option unravels, and the verdict names the shift (for example, "Was Hybrid. Now Local leads at 85.65.").
- **Checks as threads.** The leading option's mandatory checks are drawn as taut (pass), slack (unknown) or cut (fail) threads, with a readable list.
- **The nine engine steps** form one unbroken woven band with a shuttle marking the step being read.
- **Site-wide shell.**
  - The header nav loses its section numbers and marks the current page with a knot.
  - A woven selvedge runs under the header.
  - Every module header gets a room plate showing where it sits off the majlis.
  - The italic-serif accents, eyebrow kickers and mono uppercase labels of v0.3 are retired.
- **Planner and demo.** The decision strip weaves each score part (access, suitability, cost) in its own motif and re-weaves on every recalculation.
- **The demo** has a warp-thread step rail with knots, woven ledgers and demand composition, cushion-style equity cards, and an outcome laid on cloth. **Discover, Hubs and the planner** got the same treatment: no hero metrics and no side stripes.
- **Choosing a seat** on the landing washes the floor in that community's tone.
- The footer and demo credit now name the track as the deck does: **Al Dhafra Students Track**.
- **Hubs.** Demand is drawn as woven diamonds and community centres as knots. Uncertainty halos and estimated-coordinate labels are unchanged; no coastline is invented.

### Fixed
- WCAG 2.5.3 *Label in Name* on the new seat buttons (found by axe during this release).

### Unchanged
- The engine and every reference value (DSS 66.75 / 85.65 / 90.83; AED 3,000 / 2,150 / 1,950; 18 / 26 / 28 of 30; 31-learner values), EN/AR + RTL, synthetic-data labels, the eight-step demo and its reset, and all routes and links.
- No dependency added.

### Tests
- 78 / 78 unit tests pass.
- 44 / 44 Chromium e2e pass, including axe WCAG 2.2 AA on every route.
- 44 / 44 Firefox + WebKit e2e pass. The first cross-browser run had 3 load timeouts; isolated and full reruns passed with the tests unchanged.
- Details: `docs/v0.4/TEST_RESULTS.md`.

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
