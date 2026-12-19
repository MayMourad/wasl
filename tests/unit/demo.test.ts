import { describe, expect, it } from 'vitest';
import { defaultAssumptions } from '../../src/data';
import { validateRequest } from '../../src/intelligence';
import { dataset } from '../../src/data';
import { sampleRequest, withConstraint, type DemoConstraintId } from '../../src/demo/demoScenario';
import { baselineDemand, plannerFor } from './helpers';

// v0.3 guided demo: the scripted steps must produce these engine outputs (DEMO-01…06).
const top = (r: ReturnType<typeof plannerFor>) => (r.ranking.recommended ?? r.ranking.provisional)?.scenario ?? null;
const run = (id?: DemoConstraintId) =>
  plannerFor((a) => {
    if (id) Object.assign(a, withConstraint(defaultAssumptions(), id));
  });

describe('DEMO guided demonstration fixtures', () => {
  it('DEMO-01 sample request is valid and adds one unmet learner in Madinat Zayed', () => {
    const r = sampleRequest('DEMO-JUDGE', new Date('2026-12-19T09:00:00Z'));
    expect(validateRequest(r, dataset.topics.map((t) => t.id))).toEqual([]);
    const before = baselineDemand();
    const after = baselineDemand([r]);
    expect(after.totals.D).toBe(before.totals.D + 1);
    expect(after.totals.U).toBe(before.totals.U + 1);
    const p = plannerFor(undefined, [r]);
    expect(p.context.learners.length).toBe(31);
    expect(top(p)?.model).toBe('hybrid');
  });
  it('DEMO-02 reference: hybrid recommended (90.83)', () => {
    const r = run();
    expect(r.ranking.outcome).toBe('recommended');
    expect(top(r)?.model).toBe('hybrid');
    expect(top(r)?.dss).toBeCloseTo(90.83, 2);
  });
  it('DEMO-03 no kits at the hybrid venue: hybrid infeasible, local recommended', () => {
    const r = run('no-kits-hybrid');
    expect(r.ranking.bestByModel.hybrid?.scenario.modelStatus).toBe('infeasible');
    expect(top(r)?.model).toBe('local');
    expect(top(r)?.dss).toBeCloseTo(85.65, 2);
  });
  it('DEMO-04 60-minute hybrid travel: hybrid falls to 67.50, local recommended', () => {
    const r = run('longer-hybrid-travel');
    expect(r.ranking.bestByModel.hybrid?.scenario.dss).toBeCloseTo(67.5, 2);
    expect(top(r)?.model).toBe('local');
  });
  it('DEMO-05 lead expert unavailable: only a conditional (provisional) plan remains', () => {
    const r = run('expert-unavailable');
    expect(r.ranking.outcome).toBe('provisional-only');
    expect(top(r)?.dss).toBeCloseTo(89.7, 2);
  });
  it('DEMO-06 free charter: centralised improves to 76.50 but stays third', () => {
    const r = run('free-transport');
    expect(r.ranking.bestByModel.centralised?.scenario.costs?.gross).toBe(1500);
    expect(r.ranking.bestByModel.centralised?.scenario.dss).toBeCloseTo(76.5, 2);
    expect(top(r)?.model).toBe('hybrid');
  });
});
