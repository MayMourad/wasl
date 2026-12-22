# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Evaluators first (confirmed for v0.4):** Tatweer Hackathon judges and showcase visitors. They meet WASL through a QR code or URL on a phone or laptop, often for a few minutes, and must grasp its value within seconds, then explore the guided demonstration.
- **Students, Grades 9–12, in Al Dhafra's dispersed communities** (Madinat Zayed, Liwa, Ghayathi, Al Sila, Dalma Island and beyond). They discover specialised, hands-on learning and submit an anonymous learning request that records interests, barriers and availability.
- **Schools and coordinators, universities and providers.** They review expert dossiers, labs and kits, and venue suitability; all contact is mediated by the school.
- **Regional decision-makers.** They read demand, equity and accessibility, and use the Delivery Planner to compare delivery configurations and recommendations.

## Product Purpose

WASL | وصل (Regional Education Intelligence & Access Network) turns unmet educational demand into actionable, equitable and cost-efficient educational delivery. It answers one question: what should be delivered, to whom, where, with which resources, at what cost, and how many learners can realistically take part? Success for v0.4 is that evaluators understand that transformation quickly, remember the experience, and find every submitted claim still true in the prototype.

## Positioning

WASL is not an opportunity directory. A deterministic, explainable demand-to-delivery engine does the work in nine steps:

1. Collect anonymous requests.
2. Deduplicate them.
3. Classify each learner as matched, unmet or unknown.
4. Rank communities with the equity-aware Regional Priority Index.
5. Match experts, venues and kits.
6. Generate centralised, local and hybrid scenarios.
7. Check mandatory constraints.
8. Score each scenario: 45% access, 30% educational suitability, 25% cost efficiency.
9. Explain the recommendation.

The same inputs always give the same answer, and institutions keep the final decision. WASL uses no predictive or generative AI at runtime.

## Operating Context

- **Live setting:** used live on stage and at a showcase (27 Dec 2026), on projectors and phones.
- **Guided demonstration at `/demo`:** eight steps, starting from the 30-learner reference scenario:
  1. Introduce the reference scenario.
  2. Submit a demonstration request.
  3. Observe the updated demand.
  4. Explain equity-aware prioritisation.
  5. Match resources.
  6. Compare delivery configurations.
  7. Change a mandatory constraint.
  8. See the revised recommendation.
- **Submitted deck:** the Tatweer presentation (Students Track) quotes the prototype's numbers and links to the production URLs and a QR code.

## Capabilities and Constraints

- **Stack:** React 19 + TypeScript + Vite and React Router, deployed on Vercel (project `wasl`). Production is https://wasl-dhafra.vercel.app/ with /demo.
- **Deployment rule:** production stays on v0.3.0 until judging ends; v0.4 ships to a Vercel preview.
- **Modules:**
  - Discover: opportunities and the request journey.
  - Connect: demonstration expert dossiers; contact mediated by the school, with no direct messaging.
  - Labs: catalogue, robot-arm simulation, kit maths.
  - Hubs: regional map with demand, facilities and rail layers.
  - Insights: demand, accessibility, Delivery Planner, evidence register, impact.
  - Also: Profile, Admin, About.
- **Engine results that must not change:**
  - Regional Priority Index fixtures: 44 and 73.
  - DSS: centralised 66.75, local 85.65, hybrid 90.83 (30-learner reference). After the demo request (31 learners): 65.88, 84.39 and 89.48.
  - Reference gross costs: AED 3,000, 2,150 and 1,950.
  - Reachable learners: 18, 26 and 28 of 30.
  - Gross economic cost stays separate from net organiser expenditure.
- **Bilingual:** English and Arabic with full RTL support.
- **Data:** state lives in the browser (localStorage), with a demo reset. All learners, experts and venues are synthetic and labelled as such. The role switcher is a presentation aid, not access control.
- **Undecided:** when v0.4 is promoted to production.

## Brand Commitments

- Name: WASL | وصل. Tagline "Knowledge beyond distance." (المعرفة تتجاوز المسافات).
- The Confluence symbol: paths meeting at one point.
- "Contemporary Heritage" palette:
  - Parchment #FAF5EC, Porcelain #FFFFFF;
  - Deep Aubergine #392C40, Muted Terracotta #965341, Desert Olive #626B46, Sandstone #C9A778, Warm Slate #6C656B;
  - Olive Mist #E5E8DB, Clay Wash #EFDFD6, Soft Sand #EEE5D6, Warm Border #E3DCD3.
- The design is light-first.
- Type: IBM Plex Sans, IBM Plex Sans Arabic, IBM Plex Mono, and Cormorant Garamond Medium Italic.
- Team attribution, exactly: May Ahmed Mourad, Shamsa Faris Al Mazrouei and Fatima Mohamed Al Mazrouei, ADNOC Schools Madinat Zayed, with shared credit.
- Voice: precise, evidence-labelled, calm.

## Evidence on Hand

- **Reported statistics:** 21,078 students in 38 Al Dhafra schools (2023–24, citing SCAD/ADEK). About 4,800 secondary-stage learners is a derived estimate. The evidence register is at /insights/evidence and in docs/EVIDENCE_REGISTER.md.
- **Licensed imagery:** NASA Liwa image (public domain); dunes and Qasr Al Hosn-era fort photos (CC BY-SA 4.0).
- **Map data:** approximate town-centre coordinates and the rail layer.
- **Do not fabricate:** there are no real users, partners, quotations, surveys or measured outcomes.

## Product Principles

1. Every number on screen is calculated by the engine or labelled reported, derived, synthetic or modelled.
2. Explain, don't predict: show the reasoning and leave the decision to institutions.
3. Equity is visible: distance and barriers are part of the answer, not a footnote.
4. Safeguarding by design: anonymous requests, school-mediated contact.
5. Creative expression serves understanding of demand becoming delivery.

## Accessibility & Inclusion

WCAG 2.1 AA (axe checks in the test suite), keyboard operability, reduced-motion support, correct Arabic shaping and RTL, and static fallbacks wherever graphics might not render.
