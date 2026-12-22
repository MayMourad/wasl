# WASL | وصل — Anticipated judging questions

These are short, defensible answers for the Tatweer Hackathon Competition | Al Dhafra Students Track (project domain: education). Every figure matches the deployed prototype (https://wasl-dhafra.vercel.app) and its evidence register (`/insights/evidence`).

**1. What makes WASL different from existing educational platforms?**
Most platforms are directories or learning-management systems: they list or host what already exists. WASL starts from the other end.
- It collects anonymous learning requests, including the barriers that stop attendance.
- It classifies each learner as matched, unmet or unknown.
- It tells institutions *which* opportunity should be created, *where*, and *how*: centralised, local or hybrid, with cost, reach and reasons.

The individual parts (a form, a map, a catalogue) are not new. The demand-to-delivery decision step is.

**2. Why is this problem particularly relevant to Al Dhafra?**
- **Scale.** Al Dhafra is a large, sparsely populated region, with 21,078 school students in 38 schools reported for 2023–24.
- **Dispersion.** Communities such as Liwa, Ghayathi, Al Sila and Dalma Island are spread out. The main campuses and much specialised provision are concentrated in a few towns.
- **Timeliness.** New infrastructure such as the Etihad Rail stations at Madinat Zayed and Liwa, with passenger service announced from 30 Nov 2026, changes what is reachable.

We present the access barrier as a research-informed hypothesis to be measured. We do not present it as a measured deprivation rate.

**3. How did you identify educational demand without conducting a primary survey?**
We did not claim to.
- **Published scale.** We used published figures for scale: 21,078 students and 38 schools (reported).
- **Secondary-stage estimate.** About 4,800 secondary-stage learners is a derived estimate, from an emirate-wide stage share.
- **Precedent.** The ~500-student Emirati Coder target (2018) shows that programmes of this size have been planned for the region.
- **Synthetic learners.** The prototype's 120 learner records are synthetic, built to exercise the engine.
- **Purpose.** WASL itself is the instrument that would collect real demand, anonymously, in a pilot. The app's "Reported" data mode is intentionally empty until it does.

**4. How does the intelligence engine work?**
In nine deterministic steps:
1. Validate and deduplicate requests (one learner, topic and mode counts once).
2. Classify each learner as matched, unmet or unknown. Unknown is never counted as unmet.
3. Rank communities with the Regional Priority Index.
4. Match experts, venues and kits.
5. Generate centralised, local and hybrid scenarios.
6. Run mandatory checks: capacity, kits, computers, connectivity, permission, availability, supervision.
7. Compute access (ACI), educational suitability (ESS) and cost efficiency (CES).
8. Combine them into the Delivery Suitability Score: DSS = 0.45·ACI + 0.30·ESS + 0.25·CES.
9. Rank the scenarios and explain the result.

The engine is covered by 78 unit tests.

**5. Is WASL using AI or deterministic optimisation?**
Deterministic optimisation. No machine-learning model is trained and no generative AI runs in the app. The same inputs always give the same output, so every result can be audited and reproduced. Machine learning could later help forecast demand once real data exists, but we would not add it without evidence.

**6. How are recommendations generated and explained?**
- **Generation.** Every feasible combination of model, expert and venue is enumerated. The reference case produces 20 candidates. Any that fail a mandatory check are excluded, with the reason shown.
- **Ranking.** The rest are ranked by DSS.
- **Explanation.** The planner explains the winner in plain language: its score, its lead over the next option, learners reached, and the approvals still outstanding.
- **Authority.** Plans that depend on unconfirmed information are labelled *provisional*. Nothing is ever shown as an approved programme; institutions retain authority.

**7. How do you ensure smaller communities are not overlooked?**
The Regional Priority Index caps the volume term at 30 learners. It then adds the *share* of learners left unserved (35%) and the travel time to existing provision (20%).
- **Specification fixtures.** A larger, closer community scores 44; a smaller, more remote one scores 73 and ranks first.
- **Seed data.** Al Sila, with 10 requests, outranks Liwa, with 24.

**8. How were the delivery costs calculated?**
These are transparent scenario estimates. Every component is editable in the planner.

| Component | AED |
| --- | ---: |
| Instructor | 600 |
| Materials | 600 |
| Supervision | 300 |
| Campus charter transport (centralised) | 1,500 |
| Expert travel (local) | 500 |
| Set-up (local) | 150 |
| Facilitator (hybrid) | 300 |
| Digital set-up (hybrid) | 150 |

- **Totals.** Gross cost is AED 3,000 for centralised, 2,150 for local and 1,950 for hybrid.
- **Market anchor.** A public coach-hire listing shows a 35-seater from AED 1,150 per day. A tutoring-rate anchor could not be re-verified on 19 Dec 2026 and is marked unverified.
- **No quotations.** No provider quotations have been obtained.
- **Gross versus net.** Gross cost is kept separate from net cost to the organiser. Sponsorship is a separate input: it reduces the organiser's net expenditure, but it does not remove the underlying gross economic cost.

**9. Are the projected savings based on actual implementation?**
No. The 28.33% (local) and 35% (hybrid) gross savings are modelled projections. They come from synthetic reach inputs and estimated costs. No workshop has been delivered through WASL. A pilot would measure actual costs and attendance.

**10. What happens if the cheapest delivery method is educationally inadequate?**
It cannot win.
- **Threshold.** Educational suitability is a mandatory threshold: an ESS rubric score below 70 makes a plan infeasible, however cheap it is.
- **Weighting.** Above the threshold, cost is only 25% of the score.
- **Example.** In the 30-learner reference case, setting the campus transport cost to AED 0 (a modelling assumption, not sponsorship) lowers the centralised gross cost to AED 1,500. Its DSS rises to 76.50, but it still ranks third because it reaches fewer learners.

**11. How will schools and universities be encouraged to participate?**
- **Providers** get targeted outreach to learners who have actually asked, efficient coordination, and evidence for their community-engagement goals.
- **Schools** get aggregated demand from their own students and costed options without building new facilities.

We have no confirmed participation from any institution. Securing a first school and provider is the first pilot task.

**12. How will student privacy and safeguarding be protected?**
- **No personal data.** Requests are anonymous: no names, contacts or school records. The prototype stores data only in the visitor's browser.
- **No direct messaging.** There is no direct messaging between students and external adults; contact is mediated by the school.
- **Approval.** Institutions approve every plan.
- **What a pilot needs.** A production version would need:
  - real authentication with role-based access;
  - audit logs;
  - parental consent;
  - safeguarding checks for providers;
  - data-protection review.
- **Prototype status.** The prototype's role switch is a presentation aid, not access control.

**13. How will WASL remain sustainable?**
WASL is asset-light: it coordinates existing schools, venues and providers rather than owning facilities. Plausible funding routes, none of them confirmed, include:
- operation by an education authority or school network as shared planning infrastructure;
- institutional sponsorship of delivery costs, which lowers an organiser's net cost while the gross cost remains;
- provider participation fees.

The current prototype runs on free plans, so actual hosting spend to date is AED 0. The proposed pilot infrastructure (Vercel Pro and Supabase Pro) and an optional AI coding assistant are estimated at AED 2,424 for 12 months; with one pilot workshop and contingency, the proposed funding is about AED 5,030, an estimate requiring validation. A production system would add support and safeguarding administration.

**14. What would be required to launch a genuine pilot?**
- One school cohort, one approved venue and a qualified provider.
- School and parental approval, safeguarding and data-protection arrangements.
- Real cost quotations.
- A secure backend with authentication.
- An evaluation plan measuring attendance, learning outcomes, travel burden and actual cost, compared with the projections.

**15. How could WASL expand beyond Al Dhafra?**
The engine is data-driven, not region-specific. Communities, travel times, venues, resources and programme templates are all data.
- **Second discipline.** A second, kit-free template (Coding & Data) is already planned end to end in tests.
- **New regions.** Expansion means adding reference data and local cost inputs, then validating them with each region's institutions.

**16. What has actually been developed and tested?**
A working bilingual (English and Arabic, right-to-left) prototype, deployed publicly at wasl-dhafra.vercel.app. It has:
- five modules and 17 routes, including the guided `/demo`;
- the full engine, with 78 passing unit tests;
- 44 passing browser tests in Chromium, plus functional suites in Firefox and WebKit;
- an automated accessibility scan against WCAG 2.2 AA rules.

On 19 Dec 2026 the deployed site passed 85 browser tests across all three engines.

Not tested: screen readers, physical phones, and any real users.

**17. What is the team's next development milestone?**
A measured pilot design:
- confirm one school cohort and one provider;
- replace synthetic inputs with real requests and quotations;
- add a secure backend with authentication and coordinator approval;
- define the evaluation that will compare actual outcomes with WASL's projections.

**18. How was AI used during development, and what decisions were made by the team?**
- **The team's work.** The team wrote the *WASL Master Product, Research & Technical Development Report v1.0* and the development briefs. These define the problem, the research and evidence classifications, the formulas and weights, the reference values, the five modules, and the brand.
- **Claude's work.** The application code, tests, documentation and visual implementation were produced with Claude (Anthropic), following those specifications.
- **Decisions the team took during development:**
  - approving the licensed photography;
  - publishing the repository publicly;
  - granting no open-source licence.
- **Records.** The implementation report records the decisions made in building the prototype.
- **At runtime.** The deployed app itself uses no AI.
