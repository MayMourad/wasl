import { dataset, defaultAssumptions } from '../../src/data';
import { buildPlannerContext, runDemandIntelligence, runPlanner } from '../../src/intelligence';
import type { LearningRequest, PlannerAssumptions } from '../../src/types';

export function baselineDemand(extra: LearningRequest[] = []) {
  return runDemandIntelligence(dataset, [...dataset.seedRequests, ...extra], 'synthetic');
}

export function plannerFor(patch?: (a: PlannerAssumptions) => void, extra: LearningRequest[] = [], community: LearningRequest['communityId'] = 'MZ') {
  const a = defaultAssumptions();
  patch?.(a);
  const demand = baselineDemand(extra);
  const ctx = buildPlannerContext(dataset, demand, community, 'TOP-AIR', a);
  if (!ctx) throw new Error('no context');
  return runPlanner(ctx);
}

export function bestDss(run: ReturnType<typeof runPlanner>, model: 'centralised' | 'local' | 'hybrid') {
  return run.ranking.bestByModel[model]?.scenario ?? null;
}

export function req(over: Partial<LearningRequest>): LearningRequest {
  return {
    id: 'REQ-T1',
    learnerId: 'DEMO-T001',
    communityId: 'MZ',
    grade: 11,
    topicId: 'TOP-AIR',
    templateId: 'PRG-AIR-001',
    barriers: ['distance'],
    preferredFormats: ['in-person', 'hybrid'],
    maxTravelMin: 30,
    hasTransport: true,
    availability: ['school-day'],
    needsStepFreeAccess: false,
    maxFeeAed: 0,
    travelToProvisionMin: 18,
    createdAt: '2026-12-18T10:00:00.000Z',
    mode: 'synthetic',
    state: 'active',
    origin: 'simulated',
    ...over,
  };
}
