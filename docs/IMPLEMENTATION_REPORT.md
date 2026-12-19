# Implementation report — WASL | وصل v0.3.0 (Tatweer Submission Edition)

Prepared 19 December 2026. Team: May Ahmed Mourad, Shamsa Faris Al Mazrouei, Fatima Mohamed Al Mazrouei. ADNOC Schools Madinat Zayed.

- **Repository:** https://github.com/MayMourad/wasl (public, no licence granted).
- **Live site:** https://wasl-dhafra.vercel.app/
- **Guided demo:** https://wasl-dhafra.vercel.app/demo

## What changed in v0.3

1. **Guided demo (`/demo`).** A judge can follow the whole demand-to-delivery mechanism in a few minutes without an account.
   - **Real engine.** Each step reads the live engine and app state. The sample request is validated and dispatched like a form submission.
   - **Constraint changes.** Each constraint button writes ordinary planner assumptions, so the Delivery Planner shows the same state.
   - **Reference values.** The 30-learner reference values are recalculated by the engine, never typed in.
   - **Tests.** Expected outcomes are pinned by DEMO-01…06 and the demo E2E tests:

| Demo action | Engine result |
| --- | --- |
| Reference | Hybrid recommended, DSS 90.83 |
| Sample request (Madinat Zayed, Grade 10, no transport) | D 120 → 121, U 75 → 76. Planner now has 31 learners. Hybrid 89.48 (28/31), local 84.39, centralised 65.88. The new learner is counted but not reachable without transport, which makes an equity point visible. |
| No robotics kits at the hybrid venue | Hybrid infeasible; local recommended (85.65) |
| Hybrid venue 60 minutes away | Hybrid drops to 67.50; local recommended |
| Lead expert unavailable | Only a conditional (provisional) hybrid plan with another expert, DSS 89.70 |
| Campus transport sponsored (AED 0) | Centralised gross AED 1,500, DSS 76.50; still third |

2. **Generality.**
   - **Equipment requirement.** The kit requirement is now a property of the programme template (`learnersPerKit`, `equipmentType`). Templates without shared kits skip the kit check and the kit limit on cohort size.
   - **Second template.** `PRG-CODE-001` (Coding & Data, Grades 10–12, computers required, no kits) is a generality fixture. GEN-01…04 show that the engine plans it end to end, and that the reference fixture is unchanged.
   - **Seed data.** No seed demand was added for it, because that would change the verified D = 120 fixture.

3. **Evidence and geography audit (19 Dec 2026).** All 14 public source URLs were fetched.

| Source | Finding | Action |
| --- | --- | --- |
| S01–S07, S09, S10, S12–S15, S18 | Reachable; supports the stated use | None (S10 wording refined) |
| S03 Al Khaleej | Confirms 21,078 students and 38 schools in Al Dhafra (2023–24), published 29 Dec 2025 | None |
| S06 Sandooq Al Watan | Confirms "approximately 500 students in the Al Dhafra region", 20 Nov 2018: a target | None (already labelled a target) |
| S08 Khalifa University AI Winter Camp | Page calls itself a departmental proposal; dates 14–18 Dec 2026 have passed | Downgraded to *reported*; cited only as an outreach example |
| S10 Etihad Rail | Stations inaugurated 26 Nov 2026; passenger service *announced* from 30 Nov 2026 | Map legend reworded |
| S15 bus hire | Shows "from AED 1,150 per day" | Consistent with the AED 1,500 route assumption |
| S16 Superprof | HTTP 403 on re-check | Marked *unverified*; limitation L15 added |
| Coordinates | Wikipedia infobox coordinates found for Madinat Zayed, Liwa Oasis (Mezairaa), Ghayathi, Al Dhannah and Dalma Island; no article found for Al Mirfa or Al Sila | Five positions updated and labelled *reported* (REF-GEO); two remain *estimated* (EST-03). All are still drawn as approximate. |

4. **Landing and navigation.**
   - **Landing page:** an "Explore the live demo" primary button, and a hero re-composed so the call to action is above the fold at 1440×900.
   - **Navigation:** a terracotta "Live demo" link in the header (with a pulse that respects reduced motion) and an entry in the Index overlay.

5. **Quality.**
   - **Accessibility:** the axe scan now includes WCAG 2.2 AA rules.
   - **Cross-browser:** Firefox and WebKit projects.
   - **Remote testing:** the suites can run against any deployed URL (`WASL_BASE_URL`).
   - **Caching:** immutable caching for hashed assets.
   - **Runtime:** Node 24.x pinned for Vercel.

## Release history

| Tag | Commit summary |
| --- | --- |
| `v0.1.0` | Functional prototype |
| `v0.2.0` | Visual and UX transformation |
| `v0.3.0` | Tatweer Submission Edition (this release) |

Commits are authored with the account's GitHub no-reply address and carry a `Co-Authored-By: Claude` trailer.

## AI-assisted development

- **Team decisions.** The team's specification (the *WASL Master Product, Research & Technical Development Report v1.0*) and its development briefs fixed:
  - the problem, research figures and beneficiaries;
  - the product concept, formulas and reference values;
  - the palette and typography.
- **Claude's work.** Claude (Anthropic) wrote the code, tests and documentation. It also made the implementation and visual-design decisions recorded in these reports.
- **Decisions the team made during development:**
  - approving the three Wikimedia images;
  - public repository visibility;
  - granting no open-source licence.

---

# v0.2 report (retained)

# Implementation report — WASL | وصل v0.2 (visual & UX transformation)

Prepared 18 December 2026. Team: May Ahmed Mourad, Shamsa Faris Al Mazrouei, Fatima Mohamed Al Mazrouei. ADNOC Schools Madinat Zayed, Tatweer Hackathon 2026, Al Dhafra, UAE.

v0.2 is a presentation-layer redesign. The engine, formulas, dataset, evidence classes, state shape (`wasl.demo.v1`), workflows and localisation keys from v0.1 are unchanged. The v0.1 baseline is kept as `../wasl-v0.1-baseline.zip`.

## Verification (executed for v0.2, 18 Dec 2026)

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` (strict) | 0 errors |
| Vitest engine and unit tests | 68 / 68 passed (unchanged suite) |
| `npm run build` | Succeeded |
| Playwright (Chromium), full suite | 39 / 39 passed |
| ↳ original functional E2E (`app.spec.ts`) | 18 / 18. No assertions were removed or loosened. |
| ↳ new `a11y.spec.ts` | 21 / 21 |
| axe-core WCAG 2.0/2.1 A + AA | 0 serious/critical violations on all 15 routes (EN) and on landing + planner (AR) |
| Keyboard | Skip link; Index menu focus trap, Escape and focus return; story steps; Confluence nodes; map points (button role, Enter/Space) |
| Reduced motion | With `prefers-reduced-motion: reduce`, reveals are inactive, content opacity is 1 and the strand animation is `none` |
| Overflow | 0 px horizontal overflow at 360 px in EN and AR on 8 routes, plus the original 360/768/1440 checks |
| Console | No errors (existing E2E check) |
| Reference maths | DSS 66.75 / 85.65 / 90.83, ACI 60 / 86.67 / 93.33, CES 39 / 78.60 / 93.33, gross AED 3,000 / 2,150 / 1,950, savings 28.33% / 35%, break-even 650 / 450, overview D = 120. All asserted by unit and E2E tests. |

Defects found by the new tooling and fixed: low contrast on inactive story steps and on the deep-sandstone tone; the menu button's accessible name did not match its visible "Index" label; an interactive SVG nested inside `role="img"`; map-point names did not include their visible counts; dataset-mode buttons used `aria-selected` on `role="radio"`; table scroll regions were not keyboard-focusable; the Insights grid overflowed by 557 px at 360 px (fixed with `min-inline-size: 0` on workspace children).

## References examined

Principles only. No code, layouts or assets were copied.

| Reference | What was actually inspected | Principle taken |
| --- | --- | --- |
| Recent (Folio, Fabric Map, Aave pages) | Public showcase pages | Oversize editorial type with generous whitespace; a map that unfolds with pins and a side detail panel; a large index-style navigation |
| Skiper UI | skiper40 (link underline) and skiper58 (text roll) pages | Underline withdraw/redraw and text-roll hovers, rebuilt in plain CSS. skiper58 depends on framer-motion; free components require attribution and Pro is paid, so none were used. Docs and quick-start pages were **not** visited. |
| Framer | Faculty (licence "Limited"), Vellum Edition (paid, $49), Ostraa (free) template pages | Serif/sans editorial pairing and art-book pacing. No template was used. The marketplace index was **not** browsed. |
| Spline | Academy and community showcase | Abstract spatial storytelling. Spline was **excluded**: self-hosted export needs an Enterprise plan, and the scenes are dark and heavy. The interactive visual is an original SVG instead. |
| Wikimedia Commons | Licence metadata read through the API for the 3 chosen files | The category search page returned "too busy" and was not used |

## Design decisions

- **Identity.** Contemporary Emirati × editorial. Warm parchment ground with a subtle paper grain; aubergine ink; terracotta accent; olive, sandstone and slate for data. No dark hero, glassmorphism or gradients. Small radii (2–10 px) and hairline rules instead of card grids.
- **Type.** IBM Plex Sans/Arabic for UI and body; Plex Mono for indices, labels and numbers; Cormorant Garamond Medium Italic for sparing accents (English only). In RTL, accents switch to Plex Sans Arabic and mono letter-spacing is removed.
- **Landing.** Split-text headline "Talent knows no distance. Opportunity should too."; licensed Liwa dune photograph; a sticky **Region Confluence** SVG whose six-step scroll story builds the mechanism (requests → M/U/X → RPI → resources → local options → DSS); the live engine KPIs; module index with original mini-previews; separate student and institution doors; team and school credits.
- **Modules.**
  - Discover: a request-journey band; a sticky filter column; editorial opportunity rows with large seat numerals.
  - Request: a journey aside, and an animated path on success.
  - Connect: a mediation chain (student → school → expert) and expert dossiers with monograms, a trust record and fit by delivery model.
  - Labs: an experiment bench with a reach envelope, trail and target challenge; the kit equation 30 ÷ 3 = 10; a specimen-style catalogue.
  - Hubs: a community selector, layer toggles (demand, facilities, rail), selectable facility markers, and a field-card detail panel. Every community position is drawn with a dashed "approximate" halo and labelled as estimated, not verified.
  - Insights: a workspace rail; an M/U/X composition bar; a ranked RPI priority list.
  - Delivery planner: a stacked **decision strip** showing the weighted ACI/ESS/CES contributions to each model's DSS, using the live weights. Each model card adds reach dots (reachable / unknown / unreachable) and a relative gross-cost bar. All existing comparison, assumptions, explanation and sensitivity sections are kept.
  - Admin: quality checks as a ruled table, and records by evidence class as a proportional bar.
- **Motion.** Dependency-free: an IntersectionObserver plus CSS for word reveals, staggered entrances, strand flow, nav underline and text-roll, button fill, and a `.bump` feedback pulse. All of it applies only under `prefers-reduced-motion: no-preference`. There is no scroll-jacking or parallax.

## Dependencies

- **Runtime:** none added.
- **Development:** `@axe-core/playwright` 4.14.1 (MPL-2.0), for automated accessibility tests only.
- **Imagery:** 3 Wikimedia Commons files, downloaded with the user's approval. Two are CC BY-SA 4.0 and credited with share-alike; one is NASA public domain. See `THIRD_PARTY_NOTICES.md` and the About page.

## Tests changed

- **Added:** `tests/e2e/a11y.spec.ts` (21 tests).
- **Unchanged:** `app.spec.ts`. The redesign kept the selectors, ids, test ids and text it relies on, including the exact Arabic h1 on the Demand page.

## Screenshots

These are in `docs/screenshots/` and were captured with `node scripts/screenshots.mjs` from the production build:

1. Landing, desktop
2. Landing, mobile
3. Discover
4. Connect
5. Labs
6. Hubs
7. Insights overview
8. Delivery planner
9. Admin
10. Arabic RTL landing
11. Arabic RTL planner
12. Arabic RTL mobile Hubs
13. Request journey

## Not verified / limitations

- Not verified: screen readers (NVDA/VoiceOver) and Firefox/Safari, which were not run. axe catches only a subset of WCAG issues.
- WASL remains a prototype with synthetic demonstration data. It is not production-ready or institutionally adopted.

---

# v0.1 report (retained)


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
