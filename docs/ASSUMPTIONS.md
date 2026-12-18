# Modelling assumptions and deviations

These are the choices made while implementing the WASL Master Report v1.0. Each is visible or editable in the app where it affects results.

## Assumptions

| # | Assumption | Where |
| --- | --- | --- |
| A1 | Planner target = unserved eligible learners in the group (**U + X**). Unknown learners are included in the target but can only be reached if their attributes allow it; their uncertainty is shown as an ACI range. | `buildPlannerContext` |
| A2 | Each delivery model has its own rubric (centralised 5/5/5/5, local 5/5/4/4, hybrid 5/4/4/4), giving ESS 100 / 90 / 85 as in the reference scenario. Editable. | `planning-model.json` |
| A3 | Centralised delivery runs at a modelled venue outside the region (DEMO-F01); learner travel uses the modelled matrix (MZ 150 min). | EST-02 |
| A4 | Documented HCT campuses (REF-F-HCT-MZ/DHN) are shown with unknown capacity and no kit inventory → *insufficient evidence*, never assumed suitable. | `resolveKits` |
| A5 | RPI travel burden uses a proxy: minutes to the nearest documented campus (S09), not evidence of suitable provision. | EST-02, `provisionProxyMin` |
| A6 | Seat allocation is a single global pass ordered by request `createdAt`; ties by id. | `aggregateDemand` |
| A7 | In-person opportunities list `eligibleCommunities`; a learner outside them fails the eligibility criterion instead of becoming unknown. | `evaluateOpportunity` |
| A8 | Staff on site = accompanying staff + 1 instructor; kits required = ceil(learners / 3). | `compatibility.ts` |
| A9 | Cost components are planning assumptions (EST-01) benchmarked against published price points (S15, S16), not quotations. | Planner → Costs |
| A10 | Passenger-km avoided uses a hypothetical 320 km round trip; it is not an emissions claim. | Impact |
| A11 | The 480-learner scale scenario is linear (16 identical workshops); no economies of scale. | Impact |

## Deviations from the report / prompt

| Item | Deviation | Reason |
| --- | --- | --- |
| Map | Local SVG coordinate projection (equirectangular, graticule, scale bar) instead of Leaflet tiles | No external tile requests, works offline, no basemap licensing; community positions are approximate and labelled estimated. No coastline is drawn rather than inventing one. |
| Remote lab | REM-LAB-001 is listed but marked *not integrated* | No remote-lab service exists to integrate. |
| Mediated contact (Connect) | Button explains the P1 workflow; no messages are sent | Safeguarding: no unrestricted contact between minors and adults. |
| Reported mode | Present but empty | No primary data has been collected; nothing is fabricated. |
| Authentication | Role switch only | Explicitly a demonstration aid; production auth is P2. |
