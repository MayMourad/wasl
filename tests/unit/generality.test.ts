import { describe, expect, it } from 'vitest';
import { dataset, defaultAssumptions } from '../../src/data';
import { buildPlannerContext, runDemandIntelligence, runPlanner, kitsRequired } from '../../src/intelligence';
import { req } from './helpers';

// v0.3: the engine is template-driven, not tied to the AI & robotics reference case (GEN-01…04).
const codeReqs = Array.from({ length: 16 }, (_, i) =>
  req({ id: `REQ-GEN-${i}`, learnerId: `DEMO-G${String(i).padStart(3, '0')}`, topicId: 'TOP-CODE', templateId: 'PRG-CODE-001', grade: 10 + (i % 3), communityId: 'MZ' }),
);

function plan(topicId: string) {
  const demand = runDemandIntelligence(dataset, [...dataset.seedRequests, ...codeReqs], 'synthetic');
  const ctx = buildPlannerContext(dataset, demand, 'MZ', topicId, defaultAssumptions());
  if (!ctx) throw new Error('no template for ' + topicId);
  return runPlanner(ctx);
}

describe('GEN engine generality beyond the reference programme', () => {
  it('GEN-01 a second discipline (Coding & Data) gets its own template and demand group', () => {
    const run = plan('TOP-CODE');
    expect(run.context.template.id).toBe('PRG-CODE-001');
    expect(run.context.learners.length).toBe(16);
    expect(run.scenarios.length).toBeGreaterThan(0);
  });
  it('GEN-02 a programme without shared kits has no kit constraint', () => {
    const run = plan('TOP-CODE');
    expect(kitsRequired(run.context.template, 24)).toBe(0);
    for (const s of run.scenarios) expect(s.checks.some((c) => c.id === 'equipment-kits')).toBe(false);
  });
  it('GEN-03 expert matching follows the topic and grade band of the template', () => {
    const run = plan('TOP-CODE');
    const experts = new Set(run.scenarios.map((s) => s.expertId));
    for (const id of experts) {
      const e = dataset.experts.find((x) => x.id === id)!;
      const s = run.scenarios.find((x) => x.expertId === id)!;
      const topicOk = s.checks.find((c) => c.id === 'expert-topic')!;
      expect(topicOk.state === 'pass').toBe(e.expertiseTopicIds.includes('TOP-CODE'));
    }
    expect(run.ranking.recommended ?? run.ranking.provisional).not.toBeNull();
  });
  it('GEN-04 the AI & robotics reference fixture is unchanged by the extra discipline', () => {
    const run = plan('TOP-AIR');
    expect(run.ranking.bestByModel.hybrid?.scenario.dss).toBeCloseTo(90.83, 2);
    expect(run.ranking.bestByModel.local?.scenario.dss).toBeCloseTo(85.65, 2);
    expect(run.ranking.bestByModel.centralised?.scenario.dss).toBeCloseTo(66.75, 2);
  });
});
