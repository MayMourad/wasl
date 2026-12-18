# Data dictionary

All datasets are static JSON in `src/data/`, versioned with `schemaVersion: 1`, loaded and frozen by `src/data/index.ts`. Types live in `src/types/index.ts`.

## Evidence classes (`origin`)

| Value | Meaning |
| --- | --- |
| `verified` | Verified / published by an identified public source (linked in the register) |
| `reported` | Reported by a source but not independently verified |
| `estimated` | Derived estimate or model value — method stated in the source entry |
| `simulated` | Synthetic demonstration record created for this prototype |
| `unverified` | Operational assumption with no source yet |

## Files

| File | Content | Records |
| --- | --- | --- |
| `reference/communities.json` | 7 communities (MZ, LIW, GHY, DHN, MRF, SIL, DLM) with approximate coordinates (`estimated`, EST-03) and 5 topics | 7 + 5 |
| `reference/research-figures.json` | Headline figures with source ids (population 325,735; 38 schools; 21,078 students; ≈4,800 secondary estimate; Emirati Coder ~500 target; 480-learner modelled scenario) | 6 |
| `evidence/sources.json` | Evidence register: S01–S18 public sources, A1–A4 supplied documents (no URL), SYN-*, EST-*, POL-*, D01–D18 design references | 47 |
| `evidence/field-evidence.json` | Field-level provenance (entity, field path, source, origin, assumption) | 23 |
| `simulated/requests.json` | Seeded synthetic learning requests (`scripts/generate-synthetic.mjs`, seed 20261218) | 122 raw → 120 unique |
| `simulated/resources.json` | Programme template, organisations, experts, facilities, lab resources, opportunities, catalogue coverage | 1 / 5 / 5 / 9 / 8 / 9 / 7 |
| `estimated/planning-model.json` | Travel matrix to modelled central campus, per-model default assumptions, scoring policy, equity policy, provision-travel proxy | — |

## LearningRequest (`simulated/requests.json → records[]`)

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | `REQ-…`; user submissions `REQ-YOU-…` |
| `learnerId` | string | Pseudonymous `DEMO-L###` / `DEMO-YOU-#####`; no names or contact data |
| `communityId` | CommunityId | Home community |
| `grade` | 6–12 | |
| `topicId`, `templateId` | string / null | Requested topic; template if one exists |
| `barriers` | Barrier[] | Self-reported barriers |
| `preferredFormats` | (`in-person`\|`remote`\|`hybrid`)[] | At least one |
| `maxTravelMin` | number \| null | One-way minutes; null = unknown |
| `hasTransport` | boolean \| null | Independent transport |
| `availability` | Slot[] \| null | `weekday-pm`, `school-day`, `weekend`, `evening`; null = unknown |
| `needsStepFreeAccess` | boolean \| null | |
| `maxFeeAed` | number \| null | |
| `travelToProvisionMin` | number \| null | Modelled proxy (EST-02) |
| `createdAt` | ISO date | Ordering for "latest wins" and seat allocation |
| `mode` | `synthetic` \| `reported` | Never pooled |
| `state` | `active` \| `withdrawn` | |
| `origin` | EvidenceOrigin | `simulated` for all seed records |

## Facility

`id, orgId, nameEn/Ar, communityId, lat/lon, locationPrecision (community-centroid | outside-region-modelled | documented), kind, learnerCapacity, totalOccupancy, computers, stepFreeAccess, connectivityMbps, permission, availability, existence, supportsModels, origin, sourceIds, notesEn`. `null` always means **unknown**, never zero. Check states: `confirmed | simulated-confirmed | unknown | failed`.

## Expert

`id, displayName (Demo …), orgId, expertiseTopicIds, stages [min,max], formats, qualification, safeguardingCheck, availability, availableSlots, hourlyRateAed, baseCommunityId, participation (demonstration-only | documented-not-confirmed), origin, bioEn/Ar`.

## Opportunity

`id, titleEn/Ar, topicId, providerId, communityId, venueLabel, minGrade, maxGrade, formats, slots, seats, feeAed, travelMinFrom, stepFreeAccess, dates, includedInMatching, status, origin, sourceIds, summaryEn/Ar, eligibleCommunities`. Reference and historical programmes are `includedInMatching: false` and never counted as available seats.

## LabResource

`id, nameEn/Ar, category (physical | portable | remote | simulation), equipmentType, quantity, facilityId, topicIds, minGrade, safetyNotesEn, operational, availability, origin`.

## Planner assumptions (persisted in the browser)

`PlannerAssumptions = { models: Record<centralised|local|hybrid, ModelAssumptions>, scoring: ScoringPolicy, overrides: ResourceOverrides, extraCandidates }`. `ModelAssumptions` holds learner travel (`number | 'matrix'`), transport provision, slots, seven nullable cost components, confirmed sponsorship and a four-criterion 0–5 rubric. Stored under `localStorage['wasl.demo.v1']`.
