# WASL | وصل — Live demonstration script

**Live prototype:** https://wasl-dhafra.vercel.app/ · **Guided demo:** https://wasl-dhafra.vercel.app/demo · **Source:** https://github.com/MayMourad/wasl
**Version:** v0.3.0 (Tatweer Submission Edition) · prepared 19 December 2026; slide references updated 22 December 2026 for the deck `WASL_Tatweer_Students_Track_FINAL` (Tatweer Hackathon Competition | Al Dhafra Students Track)

Every value below was produced by the deployed engine and checked by automated tests (DEMO-01…06, DEMO-E2E-01…04) or a scripted run against the live site on 19 Dec 2026. All learners, experts and venues are **synthetic**, and all costs are **scenario estimates**.

## Before you present (2 minutes)

1. Open https://wasl-dhafra.vercel.app/demo in a fresh browser window. A private window is best because the state is stored only in that browser.
2. Press **Reset demo**. Check that step 06 shows **hybrid 90.83** and step 03 shows **120**.
3. Open a second tab at `/insights/planner` (used in the 5-minute version).
4. Keep the backup recording `WASL_Demo_Recording.mp4` open in a media player, paused at 0:00.
5. Zoom the browser to 110–125% if the room screen is large.

## Values you will see — two states

The engine shows one of two states. **Quote the state that is on screen.**

- **30-learner reference:** a fresh page, or after **Reset demo**. These are the published reference values, the numbers printed on the slides.
- **31 learners:** after **Submit this demo request**. The judge's learner is added and every score is recalculated.

| Action | 30-learner reference | 31 learners (after the demo request) |
| --- | --- | --- |
| Demand (step 03) | **120** · matched 25 · unmet 75 · unknown 20 | **121 (+1)** · unmet **76 (+1)** |
| DSS centralised · local · hybrid (step 06) | **66.75 · 85.65 · 90.83**; hybrid recommended | **65.88 · 84.39 · 89.48**; hybrid recommended |
| **No robotics kits at the hybrid venue** | Hybrid infeasible → **local recommended, 85.65** | Hybrid infeasible → **local recommended, 84.39** |
| **Hybrid venue is 60 min away** | Hybrid **67.50** → local recommended (85.65) | Hybrid **66.63** → local recommended (84.39) |
| **Lead expert unavailable** | **Provisional** only, 89.70 | **Provisional** only, 88.34 |
| **Campus transport set to AED 0** (button labelled "Campus transport costs nothing (AED 0)") | Centralised gross cost AED 1,500, **76.50**; hybrid still first | Centralised **75.63**; hybrid still first (89.48) |
| Equity (step 04) | Liwa **60.67** vs Al Sila **68.89**; fixtures **44** vs **73** | Unchanged (the request is in Madinat Zayed) |
| Planner: Learner transport — Centralised, 1500 → 0 | Centralised **76.50**; local 85.65 and hybrid 90.83 unchanged | Use only after a reset |

All values were read from the deployed site on 19 Dec 2026. The reference values are also asserted by the automated tests.

**Zero transport cost is not the same as sponsorship.** The step 07 transport button and the planner edit (1500 → 0) set the modelled *gross* cost of campus transport to AED 0. That is a separate modelling assumption. Real sponsorship would reduce the organiser's *net* expenditure, but the transport would still have a gross economic cost. Do not present the 76.50 result as the effect of sponsorship. The timed presentation scripts do not use this example.

---

Versions B and C are **stand-alone demonstrations** for a demo-only slot. Inside the 3-minute and 5-minute **presentations**, use the timed demo segment in `PRESENTATION_SCRIPTS.md`. That segment is based on Version A.

## Version A — 60 seconds (demo page only)

| Time | Page and action | Narration |
| --- | --- | --- |
| 0:00 | `/demo`, step 01 visible | "This is WASL running live. 120 synthetic learners across seven Al Dhafra communities." |
| 0:08 | Scroll to **02**, press **Submit this demo request** | "A Grade 10 learner in Madinat Zayed wants AI and robotics but has no transport. One anonymous request." |
| 0:18 | Scroll to **03** (121, +1) | "It joins regional demand — counted once, classified as unmet." |
| 0:25 | Scroll to **06** (31 learners) | "The engine compares three ways to deliver the same workshop, now for 31 learners. Hybrid leads at 89.48." |
| 0:35 | **07**: press **No robotics kits at the hybrid venue**. Expected: local recommended, **84.39** | "Now a real-world problem: the hybrid venue has no kits. Hybrid becomes infeasible, and WASL recommends local delivery instead, at 84.39 — with the reasons." |
| 0:50 | Scroll to **08** | "WASL transforms educational demand into actionable, equitable and cost-efficient educational delivery. Talent knows no distance. Opportunity should too." |

**Afterwards:** press **Reset demo**.

## Version B — 3 minutes (stand-alone demo: landing page and full guided demo)

1. **0:00 — `/` (landing page).**
   - Narration: "A student in Madinat Zayed wants an advanced, hands-on learning experience that is hard to reach locally. WASL starts from that need, not from a catalogue."
   - Action: press **Explore the live demo**.
2. **0:20 — `/demo` step 01.**
   - Narration: "The reference scenario: a three-hour Applied AI & Robotics workshop for 30 unserved learners. Everything here is calculated live by the engine."
3. **0:35 — step 02.**
   - Action: press **Submit this demo request**.
   - Narration: "The learner submits an anonymous request: no name, no school record."
4. **0:50 — step 03.**
   - Narration: "Demand moves from 120 to 121. Duplicates are removed. Each learner is matched, unmet or unknown. Unknown is never counted as unmet."
5. **1:05 — step 04.**
   - Narration: "Equity. Liwa has 24 requests and Al Sila only 10, yet Al Sila ranks higher, at 68.89 against 60.67. Every Al Sila learner is unserved and further from provision. WASL prioritises need, not headcount."
6. **1:25 — step 05.**
   - Narration: "For each model it matches an expert, a venue and kits, and runs every mandatory check: capacity, kits, computers, permission, availability, supervision."
7. **1:40 — step 06.**
   - Narration: "Three configurations scored on access, educational suitability and cost:
     - centralised 65.88;
     - local 84.39;
     - hybrid 89.48.
     Our learner without transport is counted, but cannot reach the campus. That is exactly the gap WASL makes visible."
8. **2:05 — step 07.**
   - Action: press **No robotics kits at the hybrid venue**. Expected (31 learners): local recommended at **84.39**.
   - Narration: "Remove the kits at the hybrid venue. Hybrid becomes infeasible, and local delivery is recommended, at 84.39."
   - Action: press **Lead expert unavailable**. Expected (31 learners): provisional only, **88.34**.
   - Narration: "Lose the lead expert, and only a provisional plan remains, clearly marked as conditional."
9. **2:35 — step 08.**
   - Narration: "WASL does not just list opportunities that exist. It helps institutions decide which opportunities should be created, where, and how — equitably, explainably and with estimated costs shown."
   - Closing line: "WASL transforms educational demand into actionable, equitable and cost-efficient educational delivery. Talent knows no distance. Opportunity should too."
10. **Afterwards:** press **Reset demo**.

## Version C — 5 minutes (stand-alone demo: guided demo, institutional planner and map)

**Part 1: request to demand (0:00–1:30).** Follow Version B, steps 1–5.

**Part 2: reset to the reference case (1:30–1:45).**
- Action: scroll to the top of `/demo` and press **Reset demo**.
- Narration: "Let me return to the published reference case, with exactly 30 learners."

**Part 3: Delivery Planner, `/insights/planner` (1:45–3:30).**
- **Three cards.** Point out 66.75, 85.65 and **90.83**. Then point out:
  - reach 18 / 26 / 28 of 30;
  - gross cost AED 3,000 / 2,150 / 1,950;
  - hybrid AED 69.64 per reachable learner;
  - projected gross saving of 35% against centralised.
- **Narration on costs:** "These are scenario estimates:
  - instructor 600, materials 600 and supervision 300;
  - AED 1,500 for campus charter transport;
  - travel and set-up for local delivery;
  - a facilitator and digital set-up for hybrid.
  They are not quotations."
- **Optional constraint change** (skip if short of time). Action: open **Assumptions → Costs** and change **Learner transport — Centralised** from 1500 to **0**.
  - Expected result: centralised rises to **76.50**, and hybrid still ranks first.
  - Narration: "Suppose campus transport cost nothing at all — a modelling assumption, not sponsorship. The campus model still reaches fewer learners, and cost is only a quarter of the score."
- **Explanation.** Action: scroll to **Why this recommendation**.
  - Narration: "Every recommendation is explained, with the outstanding approvals listed. Institutions decide."
- **Reset.** Action: press **Reset to reference scenario**. Expected result: 90.83 again.

**Part 4: Hubs, `/hubs` (3:30–4:15).**
- Narration: "The regional view shows communities, demonstration venues and the new rail stations. Positions are approximate town centres, and the venues are demonstration records, not confirmed partners."

**Part 5: close (4:15–5:00).**
- Return to the deck's slide 10 (Next steps) or to `/demo` step 08, and deliver the closing statement.

## Moving between the slides and the app

- **Into the app.** From slide 4 (How does it work?), say "Let us see it live", then switch to the browser with Alt+Tab. The `/demo` tab should already be open.
- **Back to the slides.** After the closing line, switch back to the deck at slide 5 (Who benefits?) to continue the talk, or at slide 10 (Next steps) if this is a stand-alone demo.

## Fallback plan

| Failure | What to do |
| --- | --- |
| No network or slow venue Wi-Fi | Play `WASL_Demo_Recording.mp4` (1:50, real recording of the deployed site with captions; it shows the 31-learner sequence). Narrate over it. |
| Site loads but state looks wrong | Press **Reset demo** (top of `/demo`) or **Reset to reference scenario** (planner). Reload if needed. Clearing site data also resets. |
| Projector cannot show the browser | Present slide 4, whose Delivery Planner screenshot shows the 30-learner reference state, and quote the left-hand column of the table above. |
| Local machine fallback | `npm ci`, then `npm run build`, then `npm run preview`, and open http://localhost:4173/demo. The same values are verified by `npm run test:e2e`. |

---

## About the recording (`WASL_Demo_Recording.mp4`)

This is an **actual screen recording** of the deployed prototype at https://wasl-dhafra.vercel.app, captured on 19 Dec 2026 with Playwright (Chromium, 1280×720) and encoded to H.264 MP4.

- **Captions.** The caption boxes and the "Screen recording · live prototype · captions added" label were overlaid during recording.
- **No audio.** The recording has no voice-over.
- **Unaltered.** No frames were edited or mocked up. The only edits are trimming the blank first six seconds of page load and adding a short fade in and fade out.
- **Captions file.** The caption timeline is provided as `WASL_Demo_Recording_Captions.srt`.
