/**
 * Intelligence verification register — Appendix D (ENG-01 … ENG-25) plus additional regressions.
 * Each `describe` names the ENG id it verifies.
 */
import { describe, expect, it, vi } from 'vitest';
import { dataset, defaultAssumptions } from '../../src/data';
import {
  EngineValidationError,
  aggregateDemand,
  breakEvenTransport,
  buildPlannerContext,
  classifyRequests,
  compareScenarios,
  computeAci,
  computeCes,
  computeDss,
  computeEss,
  computeRpi,
  computeUdi,
  costReductionPct,
  dedupeRequests,
  discloseCount,
  linearProjection,
  runDemandIntelligence,
  runPlanner,
  transportSweep,
  validateRequest,
  weightSensitivity,
} from '../../src/intelligence';
import { baselineDemand, bestDss, plannerFor, req } from './helpers';

const topicIds = dataset.topics.map((t) => t.id);
const mz = (d = baselineDemand()) => d.groups.find((g) => g.communityId === 'MZ' && g.topicId === 'TOP-AIR')!;
const byCommunity = (id: string, d = baselineDemand()) => d.groups.find((g) => g.communityId === id && g.topicId === 'TOP-AIR')!;

describe('Baseline dataset integrity', () => {
  it('contains 122 raw synthetic records and 120 unique learners', () => {
    const d = baselineDemand();
    expect(d.rawCount).toBe(122);
    expect(d.uniqueCount).toBe(120);
    expect(d.supersededCount).toBe(2);
    expect(d.invalidCount).toBe(0);
  });
  it('matches the specified community distribution', () => {
    const d = baselineDemand();
    const counts = Object.fromEntries(d.groups.map((g) => [g.communityId, g.D]));
    expect(counts).toEqual({ MZ: 30, LIW: 24, GHY: 18, DHN: 17, MRF: 13, SIL: 10, DLM: 8 });
  });
  it('maintains D = M + U + X for every group', () => {
    for (const g of baselineDemand().groups) expect(g.M + g.U + g.X).toBe(g.D);
  });
});

describe('ENG-01 duplicate learner/topic/mode → no demand increase', () => {
  it('a resubmission by DEMO-L001 does not change D', () => {
    const before = mz();
    const dup = req({ id: 'REQ-DUP', learnerId: 'DEMO-L001', createdAt: '2026-12-18T12:00:00.000Z' });
    const after = mz(baselineDemand([dup]));
    expect(after.D).toBe(before.D);
    expect(baselineDemand([dup]).uniqueCount).toBe(120);
  });
  it('keeps the latest valid preferences', () => {
    const old = req({ id: 'A', createdAt: '2026-12-01T00:00:00.000Z', maxTravelMin: 10 });
    const latest = req({ id: 'B', createdAt: '2026-12-02T00:00:00.000Z', maxTravelMin: 90 });
    const out = dedupeRequests([latest, old], topicIds);
    expect(out.unique).toHaveLength(1);
    expect(out.unique[0]!.maxTravelMin).toBe(90);
    expect(out.superseded.map((r) => r.id)).toEqual(['A']);
  });
});

describe('ENG-02 unique eligible new learner → +1', () => {
  it('increments the Madinat Zayed group and totals', () => {
    const before = baselineDemand();
    const after = baselineDemand([req({ learnerId: 'DEMO-NEW-1' })]);
    expect(mz(after).D).toBe(mz(before).D + 1);
    expect(after.totals.D).toBe(before.totals.D + 1);
  });
  it('changing community updates the correct group (QA-02)', () => {
    const after = baselineDemand([req({ learnerId: 'DEMO-NEW-2', communityId: 'SIL', travelToProvisionMin: 85 })]);
    expect(byCommunity('SIL', after).D).toBe(11);
    expect(mz(after).D).toBe(30);
  });
});

describe('ENG-03 accessible opportunity with a free seat → matched; seats allocated once', () => {
  it('Liwa club (8 seats) matches exactly 8 of 14 compatible learners', () => {
    const g = byCommunity('LIW');
    expect(g.M).toBe(8);
    expect(g.U).toBe(16);
    const club = g.classifications.filter((c) => c.opportunityId === 'DEMO-OPP-001');
    expect(club).toHaveLength(8);
    expect(g.classifications.filter((c) => c.reason === 'seats-exhausted')).toHaveLength(6);
  });
  it('a single seat is never allocated to two learners', () => {
    const opp = { ...dataset.opportunities.find((o) => o.id === 'DEMO-OPP-001')!, seats: 1 };
    const out = classifyRequests({
      requests: [req({ id: 'a', learnerId: 'a', communityId: 'LIW', availability: ['weekday-pm'] }), req({ id: 'b', learnerId: 'b', communityId: 'LIW', availability: ['weekday-pm'], createdAt: '2026-12-19T00:00:00.000Z' })],
      opportunities: [opp],
      coverageComplete: true,
    });
    expect(out.map((c) => c.status)).toEqual(['M', 'U']);
  });
});

describe('ENG-04 incomplete opportunity coverage → unknown', () => {
  it('Ghayathi (coverage not established) is all X, never U', () => {
    const g = byCommunity('GHY');
    expect(g.X).toBe(18);
    expect(g.U).toBe(0);
    expect(g.coverageComplete).toBe(false);
  });
  it('unknown opportunity details (availability null) → X', () => {
    const g = byCommunity('DLM');
    expect(g.X).toBe(2);
    expect(g.U).toBe(6);
  });
  it('lack of catalogue results is not evidence of unmet demand', () => {
    const out = classifyRequests({ requests: [req({})], opportunities: [], coverageComplete: false });
    expect(out[0]!.status).toBe('X');
  });
});

describe('ENG-05 Regional Priority Index reference fixtures', () => {
  it('Community A = 44', () => {
    const r = computeRpi({ D: 30, U: 15, X: 0, travelMedianMin: 18 });
    expect(r.status).toBe('scored');
    expect(r.value).toBeCloseTo(44, 10);
  });
  it('Community B = 73 and outranks A (QA-07)', () => {
    const b = computeRpi({ D: 12, U: 12, X: 0, travelMedianMin: 90 });
    expect(b.value).toBeCloseTo(73, 10);
    expect(b.value!).toBeGreaterThan(computeRpi({ D: 30, U: 15, X: 0, travelMedianMin: 18 }).value!);
  });
  it('in the seed data, smaller Al Sila (10) outranks larger Liwa (24)', () => {
    const d = baselineDemand();
    const sil = d.priorities.find((p) => p.group.communityId === 'SIL')!;
    const liw = d.priorities.find((p) => p.group.communityId === 'LIW')!;
    expect(sil.rank!).toBeLessThan(liw.rank!);
  });
});

describe('ENG-06 … ENG-10 baseline accessibility, cost and delivery scores', () => {
  const run = plannerFor();
  const c = bestDss(run, 'centralised')!;
  const l = bestDss(run, 'local')!;
  const h = bestDss(run, 'hybrid')!;
  it('reach is derived from learner records: 18 / 26 / 28 of 30', () => {
    expect([c.access!.reachable, l.access!.reachable, h.access!.reachable]).toEqual([18, 26, 28]);
    expect(h.access!.target).toBe(30);
  });
  it('ENG-06 ACI = 60.00 / 86.67 / 93.33', () => {
    expect(c.access!.aci).toBeCloseTo(60, 10);
    expect(l.access!.aci).toBeCloseTo(86.6667, 3);
    expect(h.access!.aci).toBeCloseTo(93.3333, 3);
  });
  it('gross costs 3,000 / 2,150 / 1,950 from components', () => {
    expect([c.costs!.gross, l.costs!.gross, h.costs!.gross]).toEqual([3000, 2150, 1950]);
  });
  it('ENG-07 hybrid AED 65 per planned learner', () => expect(h.costs!.perPlanned).toBeCloseTo(65, 10));
  it('ENG-08 hybrid AED 69.642857 per reachable learner', () => expect(h.costs!.perReachable).toBeCloseTo(69.642857, 6));
  it('CES = 39.00 / 78.60 / 93.33', () => {
    expect(c.ces.value).toBeCloseTo(39, 10);
    expect(l.ces.value).toBeCloseTo(78.6047, 3);
    expect(h.ces.value).toBeCloseTo(93.3333, 3);
  });
  it('ENG-09 DSS = 66.75 / 85.65 / 90.83', () => {
    expect(c.dss).toBeCloseTo(66.75, 10);
    expect(l.dss).toBeCloseTo(85.6512, 3);
    expect(h.dss).toBeCloseTo(90.8333, 4);
  });
  it('ENG-10 hybrid > local > centralised and hybrid is recommended', () => {
    expect(run.ranking.outcome).toBe('recommended');
    expect(run.ranking.recommended!.scenario.id).toBe(h.id);
    expect(run.ranking.feasible.map((r) => r.scenario.model)).toEqual(['hybrid', 'local', 'centralised']);
  });
  it('gross reductions versus centralised: 28.33% and 35%', () => {
    expect(costReductionPct(3000, 2150)).toBeCloseTo(28.3333, 3);
    expect(costReductionPct(3000, 1950)).toBeCloseTo(35, 10);
  });
  it('break-even charter cost: AED 650 vs local, AED 450 vs hybrid', () => {
    expect(breakEvenTransport(1500, 2150)).toBe(650);
    expect(breakEvenTransport(1500, 1950)).toBe(450);
  });
  it('linear projection for 16 workshops: 48,000 / 34,400 / 31,200', () => {
    expect([linearProjection(3000, 16), linearProjection(2150, 16), linearProjection(1950, 16)]).toEqual([48000, 34400, 31200]);
  });
});

describe('ENG-11 centralised gross 1,500, reach 30, ESS 100 → DSS 100 (centralised can rank first)', () => {
  it('pure functions', () => {
    const ces = computeCes(1500, 30, 65).value!;
    expect(ces).toBe(100);
    expect(computeDss(computeAci(30, 30)!, 100, ces, { accessibility: 0.45, suitability: 0.3, cost: 0.25 })).toBeCloseTo(100, 10);
  });
  it('through the planner: zero transport cost and universal access make centralised rank first', () => {
    const run = plannerFor((a) => {
      a.models.centralised.learnerTransportAed = 0;
      a.models.centralised.learnerTravelMin = 0;
      a.models.centralised.slots = ['weekend', 'weekday-pm', 'school-day', 'evening'];
    });
    const top = run.ranking.recommended!.scenario;
    expect(top.model).toBe('centralised');
    expect(top.costs!.gross).toBe(1500);
    expect(top.access!.reachable).toBe(30);
    expect(top.dss).toBeCloseTo(100, 10);
  });
});

describe('ENG-12 capacity shortfall → reject original, regenerate valid smaller cohort (QA-03)', () => {
  it('hybrid venue capacity 24', () => {
    const run = plannerFor((a) => {
      a.overrides.facility['DEMO-F03'] = { learnerCapacity: 24 };
    });
    const orig = run.scenarios.find((s) => s.id === 'SCN-H-DEMO-E01-DEMO-F03')!;
    expect(orig.modelStatus).toBe('infeasible');
    expect(orig.checks.find((c) => c.id === 'venue-capacity')!.state).toBe('fail');
    const variant = run.scenarios.find((s) => s.id === 'SCN-H-DEMO-E01-DEMO-F03-R24')!;
    expect(variant.modelStatus).toBe('feasible');
    expect(variant.planned).toBe(24);
    expect(variant.costs!.items.find((i) => i.key === 'materials')!.amount).toBe(480);
    expect(variant.access!.reachable).toBe(24);
  });
});

describe('ENG-13 9 kits for 30 learners at 1:3 → reject original (QA-04)', () => {
  it('rejects the 30-learner plan and regenerates a 27-learner variant', () => {
    const run = plannerFor((a) => {
      a.overrides.kits['DEMO-F03'] = 9;
    });
    const orig = run.scenarios.find((s) => s.id === 'SCN-H-DEMO-E01-DEMO-F03')!;
    expect(orig.modelStatus).toBe('infeasible');
    expect(orig.checks.find((c) => c.id === 'equipment-kits')!.params).toMatchObject({ have: 9, need: 10 });
    expect(run.ranking.feasible.some((r) => r.scenario.id === orig.id)).toBe(false);
    expect(run.scenarios.find((s) => s.id === 'SCN-H-DEMO-E01-DEMO-F03-R27')).toBeDefined();
  });
  it('removing all kits rejects hybrid with no regenerated variant', () => {
    const run = plannerFor((a) => {
      a.overrides.kits['DEMO-F03'] = 0;
    });
    expect(run.scenarios.filter((s) => s.model === 'hybrid' && s.modelStatus !== 'infeasible')).toHaveLength(0);
    expect(run.ranking.recommended!.scenario.model).toBe('local');
  });
});

describe('ENG-14 ESS < 70 → reject (QA-20: low cost cannot override quality)', () => {
  it('hybrid rubric 12/20 (ESS 60) is infeasible even though cheapest', () => {
    const run = plannerFor((a) => {
      a.models.hybrid.rubric = [3, 3, 3, 3];
    });
    const h = run.scenarios.find((s) => s.id === 'SCN-H-DEMO-E01-DEMO-F03')!;
    expect(h.ess.value).toBe(60);
    expect(h.modelStatus).toBe('infeasible');
    expect(run.ranking.recommended!.scenario.model).toBe('local');
  });
  it('ESS formula', () => {
    expect(computeEss([5, 4, 4, 4]).value).toBe(85);
    expect(computeEss([5, 5, 4, 4]).value).toBe(90);
    expect(computeEss([5, null, 4, 4]).value).toBeNull();
  });
});

describe('ENG-15 zero reach → reject without division by zero', () => {
  it('CES rejects R = 0', () => {
    expect(computeCes(1000, 0, 65)).toEqual({ value: null, reason: 'zero-reach' });
    expect(computeCes(0, 5, 65).value).toBe(100);
  });
  it('a scenario no learner can attend is infeasible and unranked', () => {
    const run = plannerFor((a) => {
      a.models.hybrid.slots = [];
    });
    const h = run.scenarios.find((s) => s.id === 'SCN-H-DEMO-E01-DEMO-F03')!;
    expect(h.access!.reachable).toBe(0);
    expect(h.dss).toBeNull();
    expect(h.modelStatus).toBe('infeasible');
    expect(computeAci(0, 0)).toBeNull();
  });
});

describe('ENG-16 missing essential cost / travel → conditional or insufficient evidence (QA-08, QA-22)', () => {
  it('unknown cost component → insufficient evidence, no score', () => {
    const run = plannerFor((a) => {
      a.models.local.expertTravelAed = null;
    });
    const l = run.scenarios.find((s) => s.id === 'SCN-L-DEMO-E01-DEMO-F02')!;
    expect(l.costs!.gross).toBeNull();
    expect(l.modelStatus).toBe('insufficient-evidence');
    expect(run.ranking.insufficient.some((r) => r.scenario.id === l.id)).toBe(true);
  });
  it('unknown travel → insufficient evidence', () => {
    const a = defaultAssumptions();
    const ctx = buildPlannerContext(dataset, baselineDemand(), 'MZ', 'TOP-AIR', a)!;
    const run = runPlanner({ ...ctx, travelMatrixToCentralMin: {} });
    const c = run.scenarios.find((s) => s.id === 'SCN-C-DEMO-E01-DEMO-F01')!;
    expect(c.modelStatus).toBe('insufficient-evidence');
  });
  it('documented campus with unknown capacity is insufficient evidence, not assumed', () => {
    const run = plannerFor();
    const hct = run.scenarios.find((s) => s.id === 'SCN-L-DEMO-E01-REF-F-HCT-MZ')!;
    expect(hct.modelStatus).toBe('insufficient-evidence');
    expect(hct.dss).not.toBeNull(); // scores may be computed but no definitive rank is given
    expect(run.ranking.feasible.concat(run.ranking.conditional).some((r) => r.scenario.id === hct.id)).toBe(false);
  });
  it('unknown rubric → no definitive ranking', () => {
    const run = plannerFor((a) => {
      a.models.local.rubric = [5, 5, null, 4];
    });
    const l = run.scenarios.find((s) => s.id === 'SCN-L-DEMO-E01-DEMO-F02')!;
    expect(l.modelStatus).toBe('insufficient-evidence');
  });
});

describe('ENG-17 negative / non-finite values → validation error', () => {
  it('negative cost', () => {
    expect(() => plannerFor((a) => (a.models.local.facilitySetupAed = -5))).toThrow(EngineValidationError);
  });
  it('non-finite cost and weight', () => {
    expect(() => plannerFor((a) => (a.models.hybrid.digitalSetupAed = Number.NaN))).toThrow(EngineValidationError);
    expect(() => plannerFor((a) => (a.scoring.weights.cost = Number.POSITIVE_INFINITY))).toThrow(EngineValidationError);
  });
  it('invalid counts', () => {
    expect(() => plannerFor((a) => (a.overrides.kits['DEMO-F03'] = 2.5))).toThrow(EngineValidationError);
    expect(validateRequest(req({ grade: 15 }), topicIds).map((i) => i.field)).toContain('grade');
    expect(validateRequest(req({ maxTravelMin: -1 }), topicIds).map((i) => i.code)).toContain('negative');
  });
  it('invalid requests are excluded from demand', () => {
    const d = baselineDemand([req({ learnerId: 'BAD', grade: 3 })]);
    expect(d.invalidCount).toBe(1);
    expect(d.uniqueCount).toBe(120);
  });
});

describe('ENG-18 modes isolated and labelled (QA-17)', () => {
  it('a reported-mode request never changes synthetic demand', () => {
    const reported = req({ learnerId: 'R-1', mode: 'reported', origin: 'reported' });
    const syn = runDemandIntelligence(dataset, [...dataset.seedRequests, reported], 'synthetic');
    const rep = runDemandIntelligence(dataset, [...dataset.seedRequests, reported], 'reported');
    expect(syn.uniqueCount).toBe(120);
    expect(rep.uniqueCount).toBe(1);
    expect(rep.groups.every((g) => g.mode === 'reported')).toBe(true);
  });
  it('aggregateDemand ignores records of other modes', () => {
    const groups = aggregateDemand({ uniqueRequests: [req({ mode: 'reported' })], opportunities: [], coverage: [], templates: dataset.templates, mode: 'synthetic' });
    expect(groups).toHaveLength(0);
  });
});

describe('ENG-19 unknown permission → no approved programme (QA-19)', () => {
  it('hybrid becomes conditional; local is recommended as feasible; nothing is approved', () => {
    const run = plannerFor((a) => {
      a.overrides.facility['DEMO-F03'] = { permission: 'unknown' };
    });
    const h = run.scenarios.find((s) => s.id === 'SCN-H-DEMO-E01-DEMO-F03')!;
    expect(h.modelStatus).toBe('conditional');
    expect(h.approvals.find((x) => x.id === 'facility-permission')!.state).toBe('unknown');
    expect(run.ranking.conditional.some((r) => r.scenario.id === h.id)).toBe(true);
    expect(run.ranking.recommended!.scenario.model).toBe('local');
    expect(run.scenarios.every((s) => s.realStatus === 'not-approved-pending-confirmation')).toBe(true);
  });
  it('unknown expert availability keeps alternative expert conditional', () => {
    const run = plannerFor();
    const e3 = run.scenarios.find((s) => s.id === 'SCN-H-DEMO-E03-DEMO-F03')!;
    expect(e3.modelStatus).toBe('conditional');
  });
});

describe('ENG-20 all fail → explicit no-feasible result', () => {
  it('returns outcome "no-feasible" with reasons', () => {
    const run = plannerFor((a) => {
      for (const m of ['centralised', 'local', 'hybrid'] as const) a.models[m].rubric = [1, 1, 1, 1];
    });
    expect(run.ranking.outcome).toBe('no-feasible');
    expect(run.ranking.recommended).toBeNull();
    expect(run.explanation.reasons[0]!.code).toBe('outcome-no-feasible');
    expect(run.explanation.rejected.length).toBeGreaterThan(0);
  });
});

describe('ENG-21 same data and parameters → identical outputs', () => {
  it('is deterministic', () => {
    expect(JSON.stringify(plannerFor().ranking)).toBe(JSON.stringify(plannerFor().ranking));
    expect(JSON.stringify(baselineDemand().priorities)).toBe(JSON.stringify(baselineDemand().priorities));
  });
});

describe('ENG-22 network / AI disabled → calculations still operate (QA-15, QA-24)', () => {
  it('runs with fetch unavailable', () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockImplementation(() => {
      throw new Error('network disabled');
    });
    const run = plannerFor();
    expect(run.ranking.recommended!.scenario.dss).toBeCloseTo(90.8333, 4);
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });
});

describe('ENG-23 U = 0 → no intervention priority', () => {
  it('fixture', () => {
    const r = computeRpi({ D: 30, U: 0, X: 0, travelMedianMin: 20 });
    expect(r.status).toBe('no-intervention');
    expect(r.value).toBeNull();
  });
  it('Al Dhannah (all matched) receives no rank', () => {
    const p = baselineDemand().priorities.find((x) => x.group.communityId === 'DHN')!;
    expect(p.group.U).toBe(0);
    expect(p.rank).toBeNull();
  });
  it('missing travel → evidence review, not zero', () => {
    expect(computeRpi({ D: 10, U: 5, X: 0, travelMedianMin: null }).status).toBe('evidence-review');
  });
});

describe('ENG-24 D = X → UDI null, not zero', () => {
  it('fixture "unknown only"', () => {
    expect(computeUdi(30, 0, 30)).toEqual({ value: null, reason: 'no-known-denominator' });
    expect(computeRpi({ D: 30, U: 0, X: 30, travelMedianMin: null }).status).toBe('evidence-review');
  });
  it('Ghayathi', () => {
    const g = byCommunity('GHY');
    expect(g.udi.value).toBeNull();
    const p = baselineDemand().priorities.find((x) => x.group.communityId === 'GHY')!;
    expect(p.rpi.status).toBe('evidence-review');
  });
  it('UDI for Madinat Zayed = 100 with counts', () => {
    const g = mz();
    expect([g.D, g.M, g.U, g.X]).toEqual([30, 0, 30, 0]);
    expect(g.udi.value).toBe(100);
  });
});

describe('ENG-25 ties: ACI, ESS, gross cost, stable id; equivalence disclosed', () => {
  it('an identical alternative is disclosed as equal merit and broken by id', () => {
    const run = plannerFor((a) => {
      a.extraCandidates = [{ id: 'SCN-X-ZZZ', model: 'hybrid', label: 'Copy', addedCostAed: 0 }];
    });
    const top = run.ranking.feasible[0]!;
    expect(top.equivalentTo).toContain('SCN-X-ZZZ');
    expect(top.tieBreak).toBe('id');
    expect(run.ranking.feasible[1]!.scenario.id).toBe('SCN-X-ZZZ');
  });
  it('comparator order of tie-breaks', () => {
    const base = plannerFor().ranking.recommended!.scenario;
    const higherAci = { ...base, id: 'Z', access: { ...base.access!, aci: 99 } };
    expect(compareScenarios(higherAci, base)).toBeLessThan(0);
    const cheaper = { ...base, id: 'Z', costs: { ...base.costs!, gross: 1000 } };
    expect(compareScenarios(cheaper, base)).toBeLessThan(0);
    const sameButLaterId = { ...base, id: 'ZZZ' };
    expect(compareScenarios(base, sameButLaterId)).toBeLessThan(0);
  });
});

describe('Additional regressions', () => {
  it('sponsorship reduces net organiser cost but not gross economic cost (QA-06)', () => {
    const run = plannerFor((a) => {
      a.models.centralised.confirmedSponsorshipAed = 1500;
    });
    const c = bestDss(run, 'centralised')!;
    expect(c.costs!.gross).toBe(3000);
    expect(c.costs!.net).toBe(1500);
    expect(c.dss).toBeCloseTo(66.75, 10); // default ranking uses gross cost
  });
  it('net cost basis is an explicit sensitivity option', () => {
    const run = plannerFor((a) => {
      a.models.centralised.confirmedSponsorshipAed = 1500;
      a.scoring.costBasis = 'net';
    });
    expect(bestDss(run, 'centralised')!.ces.value).toBeCloseTo(78, 6);
  });
  it('sponsorship never produces negative net cost', () => {
    const run = plannerFor((a) => (a.models.hybrid.confirmedSponsorshipAed = 5000));
    expect(bestDss(run, 'hybrid')!.costs!.net).toBe(0);
  });
  it('adding an unrelated expensive alternative does not alter existing scores or order', () => {
    const before = plannerFor();
    const after = plannerFor((a) => {
      a.extraCandidates = [{ id: 'SCN-X-EXP', model: 'centralised', label: 'Expensive', addedCostAed: 20000 }];
    });
    const scores = (r: typeof before) => r.scenarios.filter((s) => !s.id.startsWith('SCN-X')).map((s) => [s.id, s.dss]);
    expect(scores(after)).toEqual(scores(before));
    expect(after.ranking.feasible.filter((r) => r.scenario.id !== 'SCN-X-EXP').map((r) => r.scenario.id)).toEqual(before.ranking.feasible.map((r) => r.scenario.id));
  });
  it('transport cost changes recalculate gross cost and rankings (QA-05)', () => {
    const run = plannerFor((a) => (a.models.centralised.learnerTransportAed = 500));
    expect(bestDss(run, 'centralised')!.costs!.gross).toBe(2000);
    const sweep = transportSweep(buildPlannerContext(dataset, baselineDemand(), 'MZ', 'TOP-AIR', defaultAssumptions())!, [0, 1500, 3000]);
    expect(sweep[0]!.centralised!).toBeGreaterThan(sweep[2]!.centralised!);
    expect(sweep.every((p) => p.leader === 'hybrid')).toBe(true); // reach, not cost, limits centralised at baseline
  });
  it('weight sensitivity reports a recommendation per preset', () => {
    const res = weightSensitivity(buildPlannerContext(dataset, baselineDemand(), 'MZ', 'TOP-AIR', defaultAssumptions())!);
    expect(res).toHaveLength(5);
    expect(res.find((r) => r.preset === 'quality-first')!.dssByModel.centralised).toBeGreaterThan(0);
  });
  it('small known samples are flagged; reported small cells are suppressed', () => {
    expect(computeRpi({ D: 4, U: 4, X: 0, travelMedianMin: 30 }).smallSample).toBe(true);
    expect(discloseCount(3, 'reported')).toEqual({ value: null, suppressed: true });
    expect(discloseCount(3, 'synthetic')).toEqual({ value: 3, suppressed: false });
  });
  it('unknown reachable learners produce an ACI range and a conditional status', () => {
    const run = plannerFor(undefined, [], 'DLM');
    const h = run.scenarios.find((s) => s.model === 'hybrid' && s.facilityId === 'DEMO-F06' && s.expertId === 'DEMO-E01')!;
    expect(h.access!.unknown).toBe(2);
    expect(h.access!.aciUpper!).toBeGreaterThan(h.access!.aciLower!);
    expect(h.modelStatus).not.toBe('feasible');
  });
  it('explanation is generated from computed outputs', () => {
    const run = plannerFor();
    const codes = run.explanation.reasons.map((r) => r.code);
    expect(codes).toEqual(expect.arrayContaining(['outcome-recommended', 'highest-dss', 'aci', 'ess', 'ces', 'dss-formula']));
    const aci = run.explanation.reasons.find((r) => r.code === 'aci')!;
    expect(aci.params).toMatchObject({ reachable: 28, target: 30 });
    expect(run.explanation.rejected.some((r) => r.failed.some((c) => c.id === 'expert-topic'))).toBe(true);
    expect(run.explanation.approvals.map((a) => a.id)).toEqual(expect.arrayContaining(['facility-permission', 'parental-consent', 'cost-quotations']));
  });
  it('a new submission changes planner target and reach', () => {
    const run = plannerFor(undefined, [req({ learnerId: 'DEMO-NEW-3', availability: ['school-day'] })]);
    const h = bestDss(run, 'hybrid')!;
    expect(h.access!.target).toBe(31);
    expect(h.access!.knownReachable).toBe(29);
    expect(h.access!.reachable).toBe(29);
    expect(h.access!.aci).toBeCloseTo((100 * 29) / 31, 10);
  });
});
