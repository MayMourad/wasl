<p align="center">
  <img src="public/brand/lockup-horizontal.svg" alt="WASL | وصل" width="360" />
</p>

<h3 align="center">Regional Education Intelligence &amp; Access Network</h3>
<p align="center"><em>Knowledge beyond distance.</em> · المعرفة تتجاوز المسافات</p>

<p align="center">
  <strong>Live prototype:</strong> <a href="https://wasl-dhafra.vercel.app/">wasl-dhafra.vercel.app</a> · <strong>Guided demo:</strong> <a href="https://wasl-dhafra.vercel.app/demo">wasl-dhafra.vercel.app/demo</a><br/>
  Tatweer Hackathon Competition | Al Dhafra Students Track · ADNOC Schools Madinat Zayed · Al Dhafra, Abu Dhabi, UAE
</p>

---

![WASL landing page](docs/screenshots/01-landing-desktop.png)

## The challenge

Talent is spread across Al Dhafra. Specialised learning tends to be concentrated in a few places.

- **Scale of the region.** About 21,078 school students attended 38 schools in 2023–24. This is a reported statistic, citing SCAD/ADEK.
- **Distance.** Communities such as Liwa, Ghayathi, Al Sila and Dalma Island are widely dispersed across the region, far from its main campuses.
- **Other barriers.** Travel, timing, cost and fragmented information all limit who can take part in advanced, hands-on learning.

Universities and providers have expertise to share, but no clear picture of **where** demand is unmet, **who** could realistically attend, or **how** to deliver affordably.

## The innovation

WASL is **not another opportunity directory**. It turns anonymous learning requests into **costed, explainable delivery plans**. It answers the question institutions actually face:

> *What should be delivered, to whom, where, with which resources, at what cost — and how many learners can realistically take part?*

Its demand-to-delivery engine works through nine steps:

1. Collect anonymous learning requests.
2. Deduplicate them.
3. Classify each learner as **matched / unmet / unknown**.
4. Rank communities with an **equity-aware Regional Priority Index**.
5. Match experts, venues and equipment.
6. Generate centralised, local and hybrid delivery scenarios.
7. Check mandatory constraints.
8. Score access, educational suitability and cost.
9. Explain the recommendation.

Final approval always stays with institutions.

## Five modules, one engine

| Module | Audience | What it does |
| --- | --- | --- |
| **01 Discover** | Students | Find opportunities; submit an anonymous learning request with barriers and availability |
| **02 Connect** | Institutions | Demonstration expert dossiers, with trust records and fit by delivery model; contact is mediated by the school, with no direct messaging |
| **03 Labs** | Students and institutions | Lab and kit catalogue; in-browser robot-arm simulation; kit requirement maths |
| **04 Hubs** | Institutions | Regional map with demand, facilities and rail layers; facility suitability checks |
| **05 Insights** | Regional decision-makers | Demand and equity, accessibility, **Delivery Planner**, evidence register, projected impact |

![Delivery Planner](docs/screenshots/08-delivery-planner.png)

## Methodology (deterministic, explainable)

| Measure | Formula |
| --- | --- |
| Demand | D = M + U + X (matched, unmet, unknown) · UDI = 100·U / (D − X) |
| Regional Priority Index | RPI = 100 [0.45·min(U/30, 1) + 0.35·U/(D − X) + 0.20·min(T/90, 1)] |
| Accessibility | ACI = 100 · reachable / target |
| Educational suitability | ESS = 100 · rubric points / 20 (threshold 70) |
| Cost efficiency | CES = 100 · min(65 / cost per reachable learner, 1) |
| Delivery Suitability Score | DSS = 0.45·ACI + 0.30·ESS + 0.25·CES, after all mandatory checks pass |

- **No machine learning.** WASL uses no machine-learning model and no generative AI at runtime.
- **Policy weights.** The weights are policy choices, editable in the planner. They are not empirically calibrated.
- **Unknowns stay visible.** Unknown evidence remains unknown, and conditional plans are never shown as approved.

### Reference scenario (verification fixture)

The reference case is a three-hour Applied AI & Robotics workshop for 30 unserved learners in Madinat Zayed. The inputs are synthetic and the costs are scenario estimates.

| | Centralised | Local | Hybrid |
| --- | ---: | ---: | ---: |
| Estimated gross cost (AED) | 3,000 | 2,150 | 1,950 |
| Reachable learners | 18 / 30 | 26 / 30 | 28 / 30 |
| Accessibility (ACI) | 60.00 | 86.67 | 93.33 |
| Delivery Suitability Score | 66.75 | 85.65 | **90.83** |
| Projected gross saving vs centralised | — | 28.33% | 35% |

Equity fixtures: a larger community scores RPI **44**; a smaller, more remote one scores **73** and ranks first. In the seed data, Al Sila (10 requests) outranks Liwa (24).

These values are calculated by the engine from its inputs and asserted by tests. They are **modelled projections, not measured outcomes**.

The engine is template-driven. A second programme template (Coding & Data, which needs no shared kits) is included and tested to show it is not limited to the reference case.

## Live demo

<img src="docs/qr/wasl-qr.svg" alt="QR code for https://wasl-dhafra.vercel.app/" width="140" align="right" />

Open **[wasl-dhafra.vercel.app/demo](https://wasl-dhafra.vercel.app/demo)** for an eight-step guided walkthrough on the real engine:

1. Submit a sample request.
2. Watch demand update.
3. Compare community priorities.
4. Inspect resource matching.
5. Compare the three models.
6. Change a constraint and watch the recommendation recalculate. Choices:
   - remove kits;
   - lengthen travel;
   - make the lead expert unavailable;
   - sponsor transport.
7. Reset.

![Guided demo](docs/screenshots/14-live-demo.png)

## Run it locally

Requires Node.js ≥ 22.12.

```powershell
npm ci
```

```powershell
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run typecheck` | Strict TypeScript check |
| `npm test` | Vitest engine tests (78) |
| `npm run build` | Typecheck and production build to `dist/` |
| `npm run preview` | Serve `dist/` on port 4173 |
| `npm run test:e2e` | Playwright browser tests in Chromium (44): functional, demo, axe WCAG 2.2 AA, keyboard, reduced motion, 360 px overflow (EN/AR) |
| `npm run test:e2e:cross` | Functional and demo suites in Firefox and WebKit |

The first time, install browsers with `npx playwright install chromium firefox webkit`.

## Technology

- **App:** React 19, TypeScript (strict), Vite.
- **Routing and UI:** React Router 7, Recharts, Lucide icons.
- **Fonts:** IBM Plex Sans / Sans Arabic / Mono and Cormorant Garamond, all self-hosted under the OFL.
- **Testing:** Vitest, Playwright, axe-core.
- **Data:** static JSON datasets with field-level evidence classes. State is stored only in the browser (`localStorage`); there is no backend.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Research, data and honesty

- **Published or reported:** 21,078 students and 38 schools (2023–24, reported); Al Dhafra population 325,735 (SCAD 2024).
- **Derived estimate:** about 4,800 secondary-stage learners, from an emirate-wide stage share.
- **Hypothetical:** 480 participants, a 10% planning scenario.
- **Historical target:** Emirati Coder's ~500 students, a 2018 programme target.
- **Synthetic:** all 120 learner records, and the demo experts, venues and kits.

Additional points:
- No survey, interview, provider quotation or partnership has been conducted or confirmed. "Reported" mode is intentionally empty.
- Map positions are approximate town-centre points: five come from Wikipedia reference coordinates and two are team estimates. No facility address is implied.
- Every figure links to the evidence register (`/insights/evidence`). See [docs/LIMITATIONS.md](docs/LIMITATIONS.md).

**WASL is a prototype.** It is not production software, has no real authentication, and is not adopted or endorsed by any institution. The role switch is a presentation aid, not access control.

## Roadmap

1. **Pilot.** One school cohort, one workshop, an approved facility and a qualified provider.
2. **Validate.** Measure attendance, learning outcomes, travel burden and actual costs.
3. **Scale.** Add communities, programme templates and institutional partners as evidence grows. Add a backend with real authentication, audit and coordinator approvals.

## Team

Developed by **May Ahmed Mourad**, **Shamsa Faris Al Mazrouei** and **Fatima Mohamed Al Mazrouei**, ADNOC Schools Madinat Zayed (teacher: **Ms. May Taha**), for the Tatweer Hackathon Competition, Al Dhafra Students Track.

**AI-assisted development.**
- **The team's role.** The team defined the problem, research, product concept, formulas, reference values and brand identity in the *WASL Master Product, Research & Technical Development Report v1.0* and its development briefs.
- **Claude's role.** The application code, tests, documentation and visual implementation were produced with Claude (Anthropic) working from those specifications. Implementation and design decisions are recorded in [docs/IMPLEMENTATION_REPORT.md](docs/IMPLEMENTATION_REPORT.md).

## Attribution and licence

- **Photography:** Wikimedia Commons, credited on every image and on the About page.
  - Almzo7e and Riaksharma, both CC BY-SA 4.0. The adapted image files are shared under the same licence.
  - NASA, public domain.
- **Fonts and packages:** see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
- **Code licence:** no open-source licence is granted. © 2026 the WASL team, all rights reserved. You may view the code; please ask before reuse.

Further reading: [CHANGELOG.md](CHANGELOG.md) · [docs/IMPLEMENTATION_REPORT.md](docs/IMPLEMENTATION_REPORT.md) · [docs/ACCEPTANCE_TEST_REPORT.md](docs/ACCEPTANCE_TEST_REPORT.md) · [docs/DATA_DICTIONARY.md](docs/DATA_DICTIONARY.md) · [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)
