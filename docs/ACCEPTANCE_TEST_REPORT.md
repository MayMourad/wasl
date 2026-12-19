# Acceptance test report

## v0.3.0 — Tatweer Submission Edition (run 19 December 2026)

**Environment.**
- **Machine:** Windows 11, Node 24.17, Playwright 1.66.
- **Browsers:** Chromium, Firefox and WebKit.
- **Local target:** the production build served by `vite preview`.
- **Deployed target:** https://wasl-dhafra.vercel.app/ (Vercel production, Node 24.x).

| Suite | Command | Result |
| --- | --- | --- |
| Typecheck | `npm run typecheck` | ✅ 0 errors (strict) |
| Engine unit tests | `npm test` | ✅ **78 / 78**. This is the original 68, plus 6 demo fixtures (DEMO-01…06) and 4 generality tests (GEN-01…04). |
| Production build | `npm run build` | ✅ |
| Browser, Chromium, local | `npm run test:e2e` | ✅ **44 / 44**. This is the original 39, plus 4 demo tests and `/demo` added to the axe scan. |
| Browser, Firefox + WebKit, local | `npm run test:e2e:cross` | ✅ **44 / 44**: 22 per browser, covering the functional and demo suites |
| Browser, all 3 browsers, **deployed site** | `WASL_BASE_URL=https://wasl-dhafra.vercel.app npx playwright test --retries=1` | ✅ **85 passed, 3 skipped**. The skipped test is E2E-17, which blocks all non-localhost traffic, so it applies only to a local build. |
| Accessibility (automated) | axe-core 4.14, tags WCAG 2.0/2.1/2.2 A+AA | ✅ 0 serious or critical violations on 16 routes (EN) and on the landing page and planner (AR) |
| Keyboard, reduced motion, overflow | A11Y-03…07 | ✅ |
| Public access | `curl` with no cookies | ✅ HTTP 200 on `/`, `/demo`, `/insights/planner`, `/hubs` and an unknown path (SPA fallback). Assets are served with HTTPS and HSTS, and no login is required. |
| QR code | OpenCV `QRCodeDetector` | ✅ decodes to `https://wasl-dhafra.vercel.app/` at 2035, 300 and 150 px |

**Observations from the deployed runs.**
- **First Chromium run:** one test hit a network-level `net::ERR_FAILED` loading `/hubs`. The retry passed.
- **First Firefox and WebKit runs:** E2E-01 recorded aborted web-font downloads (`NS_BINDING_ABORTED`) because it navigates through every route quickly. The fonts are served correctly (HTTP 200). After long-lived caching was added for `/assets/*`, the full run passed.

**Final local regression (19 Dec 2026, after all v0.3 changes):**
- strict typecheck clean;
- 78 / 78 unit tests;
- build OK;
- Chromium 44 / 44;
- Firefox + WebKit 44 / 44 (`--workers=2`).

Running all three browser projects at once at default parallelism against a single local preview server produced 7 timeouts. All of those tests passed when rerun per project. The npm scripts already run the projects separately.

The deployed site's QR code also decodes correctly from the rendered presentation slide 10.

**Recording:** `WASL_Demo_Recording.mp4` (1:50) was captured from the deployed site. The values in its captions (121 learners, 89.48 / 84.39 / 65.88, a local recommendation when kits are removed, 90.83 after reset) match the screen.

**Not tested:**
- screen readers (NVDA, VoiceOver);
- physical iOS or Android devices (only emulated viewports were used);
- Safari itself (WebKit via Playwright stands in for it).

## v0.1.0 report (retained)

**Date of run:** 18 December 2026 · **Environment:** Windows 11, Node 24.17, Chromium headless shell (Playwright 1.66), production build served by `vite preview`.

| Suite | Command | Result |
| --- | --- | --- |
| Typecheck | `npm run typecheck` | ✅ 0 errors (TypeScript strict) |
| Engine unit tests | `npm test` | ✅ **68 / 68 passed** |
| Production build | `npm run build` | ✅ built |
| Browser tests | `npm run test:e2e` | ✅ **18 / 18 passed** |
| Manual browser check | In-app browser at 1213 px, 1024 px, 375 px (EN + AR/RTL) | ✅ reference values, RTL, map, no overflow observed |

Only tests that were executed and passed are marked ✅. "Manual" means checked by hand in the browser during this run, not by an automated assertion.

## Engine verification register (ENG-01 … ENG-25) — `tests/unit/engine.test.ts`

| ID | Expected outcome | Result |
| --- | --- | --- |
| ENG-01 | Duplicate learner/topic/mode → no demand increase; latest preferences kept | ✅ |
| ENG-02 | Unique eligible new learner → +1 (group and totals) | ✅ |
| ENG-03 | Accessible opportunity with free seat → matched; each seat allocated once (Liwa: 8 of 14) | ✅ |
| ENG-04 | Incomplete coverage / unknown option details → X, never U | ✅ |
| ENG-05 | RPI fixtures A = 44, B = 73; Al Sila outranks Liwa in seed data | ✅ |
| ENG-06 | ACI 60.00 / 86.67 / 93.33 (reach 18 / 26 / 28 of 30) | ✅ |
| ENG-07 | Hybrid AED 65 per planned learner | ✅ |
| ENG-08 | Hybrid AED 69.642857 per reachable learner | ✅ |
| ENG-09 | DSS 66.75 / 85.65 / 90.8333 | ✅ |
| ENG-10 | Hybrid > local > centralised; hybrid recommended | ✅ |
| ENG-11 | Centralised gross 1,500, reach 30, ESS 100 → DSS 100; ranks first through the planner | ✅ |
| ENG-12 | Capacity shortfall → original rejected, valid smaller cohort regenerated | ✅ |
| ENG-13 | 9 kits for 30 learners at 1:3 → original rejected (27-learner variant) | ✅ |
| ENG-14 | ESS < 70 → rejected even when cheapest | ✅ |
| ENG-15 | Zero reach → rejected without division by zero | ✅ |
| ENG-16 | Missing cost / travel / capacity / rubric → insufficient evidence, no score | ✅ |
| ENG-17 | Negative / non-finite costs, weights, invalid counts → validation error | ✅ |
| ENG-18 | Synthetic and reported modes isolated | ✅ |
| ENG-19 | Unknown permission → conditional, nothing approved | ✅ |
| ENG-20 | All fail → explicit no-feasible outcome with reasons | ✅ |
| ENG-21 | Same data and parameters → identical outputs | ✅ |
| ENG-22 | Calculations run with `fetch` unavailable | ✅ |
| ENG-23 | U = 0 → no intervention priority; missing travel → evidence review | ✅ |
| ENG-24 | D = X → UDI null, not zero | ✅ |
| ENG-25 | Ties broken by ACI, ESS, gross, stable id; equal merit disclosed | ✅ |

Additional regressions (all ✅): seats allocated once; small-sample flag and reported-cell suppression; cost-reference and weight sensitivity; sponsorship changes net but not gross; adding an unrelated alternative leaves existing scores and order unchanged; transport cost changes re-rank; break-even AED 650 / 450; 16-workshop projection 48,000 / 34,400 / 31,200; explanation generated from computed outputs.

## Product acceptance criteria (QA-01 … QA-25)

| ID | Expected outcome | Evidence | Result |
| --- | --- | --- | --- |
| QA-01 | New valid request updates group and totals | E2E-06 (D 120 → 121), ENG-02 | ✅ |
| QA-02 | Community change updates group and access analysis | E2E-08, unit "changing community" | ✅ |
| QA-03 | Insufficient capacity excludes or regenerates | ENG-12 | ✅ |
| QA-04 | Missing mandatory equipment excludes original | ENG-13 | ✅ |
| QA-05 | Transport change recalculates gross costs and rankings | E2E-03, unit regression | ✅ |
| QA-06 | Sponsorship lowers net cost; campus may rank first if gross genuinely lower | unit regression, ENG-11 | ✅ |
| QA-07 | Smaller underserved community can outrank larger | E2E-10, ENG-05 | ✅ |
| QA-08 | Missing critical input → unknown / insufficient evidence | ENG-16 | ✅ |
| QA-09 | Recommendation shows inputs, formulas, scores and sources | E2E-02 | ✅ |
| QA-10 | Refresh preserves valid demo request and state | E2E-07 | ✅ |
| QA-11 | 360 / 768 / 1440 px without blocking overflow | E2E-16 (6 routes × 3 widths, EN); manual RTL check at 360 px on 8 routes | ✅ |
| QA-12 | Arabic views use RTL and translated controls | E2E-09 | ✅ |
| QA-13 | Simulated data visibly marked in relevant views | E2E-11 | ✅ |
| QA-14 | No production-auth claims or real student data | E2E-01 (no password fields), E2E-12 | ✅ |
| QA-15 | Animation/map network disabled → core workflow works | E2E-17 (external requests blocked, reduced motion) | ✅ |
| QA-16 | Duplicates do not inflate demand | E2E-06, ENG-01 | ✅ |
| QA-17 | Modes never silently combined | ENG-18 | ✅ |
| QA-18 | Infeasible plans cannot be ranked executable | E2E-05, ENG-14/15/20 | ✅ |
| QA-19 | Unknown resource availability remains conditional | ENG-19 | ✅ |
| QA-20 | Low cost cannot override minimum constraints | ENG-14 | ✅ |
| QA-21 | Estimates show source or explicit assumption | E2E-13 (register links); field provenance shown in UI | ✅ (automated check covers link resolution; completeness of every figure reviewed manually, not asserted) |
| QA-22 | Insufficient information returns reason, not fake score | E2E-10, ENG-16, ENG-24 | ✅ |
| QA-23 | No simulated organisation shown as confirmed partner | E2E-11 | ✅ |
| QA-24 | No external AI or decorative service needed | E2E-17, ENG-22 | ✅ |
| QA-25 | Reset clears only demo changes | E2E-14 | ✅ |

## Not tested

- Screen-reader walkthroughs (NVDA / VoiceOver) — semantics were built in (labels, roles, live regions, table alternatives) but no assistive-technology session was run.
- Browsers other than Chromium (Firefox, Safari).
- Deployed Vercel environment — deployment instructions are provided but no deployment was performed.
- Automated accessibility scanning (axe) and colour-contrast measurement.
