# v0.4 test, accessibility and performance results

Run on 22 Dec 2026 against the `v0.4-experience-motion` branch, on Windows 11 with Node 24 and Playwright 1.66. Every result below was executed; none is inferred.

## Summary

| Check | Command | Result | v0.3.0 baseline |
|---|---|---|---|
| Typecheck | `tsc --noEmit` | Pass, 0 errors | Pass |
| Engine and demo unit tests | `npx vitest run` | **78 / 78 passed** | 78 / 78 |
| Production build | `npm run build` | Pass | Pass |
| End-to-end, Chromium (incl. axe WCAG 2.2 AA on every route, RTL, keyboard, reduced motion, 360 px overflow) | `npm run test:e2e` | **44 / 44 passed** (2nd run; see below) | 44 |
| End-to-end, Firefox and WebKit (functional suites) | `npm run test:e2e:cross` | **44 / 44 passed** (2nd run; see below) | 44 |
| Anti-pattern detector | `impeccable detect --json` on the new world code | No findings | n/a |
| Deployed tests on production after promotion | `WASL_BASE_URL=https://wasl-dhafra.vercel.app npx playwright test` (Chromium, Firefox, WebKit) | **85 passed, 3 skipped** | 85 passed / 3 skipped on production v0.3 |

The engine reference values are unchanged, and the new landing shows them live: DSS 66.75 / 85.65 / 90.83; AED 3,000 / 2,150 / 1,950; 18 / 26 / 28 of 30 can attend. Pulling "No robotics kits" makes hybrid infeasible and puts local first at 85.65, as the unit fixture requires.

## Failures found and how they were resolved

1. **Chromium, first run: 2 failed.**
   - axe `label-content-name-mismatch` (WCAG 2.5.3, *Label in Name*) on the majlis seat buttons: their `aria-label` did not contain the visible text. **Fixed in code.** The seat's visible text is now its accessible name, and the request total is visually hidden text.
   - DEMO-E2E-01 clicked the old CTA "Explore the live demo". The landing CTA is now "Run the live demo", so **the test was updated to the new label.** The assertions are unchanged.
2. **Three landing tests were retargeted to the new components, with intent preserved.**
   - A11Y-04 (keyboard): story steps became loom steps; Confluence nodes became majlis seats. It now also checks that keyboard-pulling a thread produces "Local leads at 85.65".
   - A11Y-05 (reduced motion): it now checks the warp threads have no animation.
   - A11Y-06 (reveals): unchanged.
3. **Firefox / WebKit, first run: 3 failed.**
   - E2E-01 timed out at 30 s in both browsers while walking all 16 routes.
   - WebKit DEMO-E2E-01 had not navigated within its timeout.
   - Rerun alone, both passed: Firefox E2E-01 took 17.3 s, WebKit DEMO-E2E-01 took 8.2 s.
   - A full rerun with **unchanged** test files passed 44 / 44. These were load timeouts with both browsers running in parallel. E2E-01 has the least headroom and may flake on slower machines.

## Accessibility findings

- axe-core (wcag2a, wcag2aa, wcag21a/aa, wcag22aa) reports no serious or critical violations on any of the 16 routes, in English and Arabic.
- **Seats** are real `<button>`s with `aria-pressed`. **Pulls** are toggle buttons inside a labelled group. **Verdict and readout** lines are `aria-live="polite"`. The **check threads** have a text list inside a `<details>`.
- **Reduced motion:** threads are drawn complete with no animation, and woven bars and the shuttle jump without transitions. This is recorded in `recording/majlis-reduced-motion.webm`.
- **RTL:** the room keeps its north-up geography (it is a plan), while all text inside it runs right to left.
- **No scroll hijacking,** and no motion is tied to scroll position.

## Performance (production build, local, no network throttling)

Measured with `node scripts/measure-landing.mjs` (PerformanceObserver in Chromium):

| Viewport | LCP | CLS | Long tasks | DOMContentLoaded |
|---|---|---|---|---|
| Desktop 1440 × 900 | 720 ms | 0.0001 | 2 | 178 ms |
| Mobile 390 × 844 | 376 ms | 0.0002 | 1 | 90 ms |

These are local best-case figures, not field data. The script's transfer-size column was unreliable, so it is not reported. Listing the resources directly showed both viewports load the same files.

**Finding to act on:** the landing loads the `charts` bundle (recharts): 454 KB uncompressed, 130 KB gzipped. The landing draws no chart, so loading that bundle only on Insights would cut the landing's JavaScript by about a third. The other large files are React (238 KB, 78 KB gzipped), the shared UI chunk (247 KB, 64 KB gzipped), the stylesheet (138 KB) and four Arabic font weights (about 44 KB each). v0.4 adds no JavaScript dependency. The landing's new code is SVG and CSS.

## Finish review (impeccable) and what changed after it

An independent finish reviewer compared the build against the direction contract and returned "fix" with 8 material items. Applied:
- **Mobile first viewport.** The headline, lede, "Run the live demo" and the woven plan now come first. The CTA moved from about 1,220 px to 419 px on a 375 × 812 screen.
- **Seats are cushions.** Each has a woven body in the seat's tone with fringed ends; the porcelain card and its shadow are gone. Unmet demand now visibly changes the band's thickness and density (range widened from 11–22 px to 10–32 px).
- **The waiting knot** sits on the woven band; it no longer collides with text in either language.
- **The floor plan** lost its floating white card, shadow and border, and its bars are longer.
- **Mono only for engine values:** seat rank lines, the plan-for line, the selvedge and the demo strip moved to Plex Sans.
- **The loom** is one cloth: shared ground and tone, with the active step in terracotta.
- **Eyebrows** removed on Demo and Labs. Cormorant removed outside the brand taglines (monogram, demo outcome, request question, Discover empty state).

Second pass (22 Dec, same day), for the remaining reviewer items:
- **/demo is in the world.** The step rail is now a warp thread with a knot per step. Hero-metric stacks became ledgers on a woven rule. Demand composition is woven by motif. The equity duel uses woven cushions, and the outcome is laid on cloth with no side stripe. Constraint chips are knotted toggles.
- **Discover and Hubs.** The result count, seat counts and facility figures are now at reading scale on woven rules. Mono uppercase kickers became Plex sentence case.
- **Planner.** The recommendation card lost its side stripe and is laid on cloth.
- **Landing.** Choosing a seat washes the floor in that seat's tone.
- **Type.** Off-scale font sizes were snapped to the type ramp, including a 9.5 px label, now 11 px.

Still not done: one continuous priority-order thread through all seats, and warps that end on each option row. Both were judged likely to clutter the floor.

After the second pass all suites were rerun: 78/78 unit; 44/44 Chromium, twice; 44/44 Firefox + WebKit on the first try. `impeccable detect` raised only mask-channel `#000` values, which are never visible, and three off-ramp font sizes, which are now fixed. Screenshots and recordings were regenerated.
