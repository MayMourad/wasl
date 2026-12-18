/**
 * WASL Intelligence — public entry point.
 * Pure, deterministic functions. No network, no AI service, no UI dependency.
 */
import type { CommunityId, DatasetMode, LearningRequest, PlannerAssumptions } from '../types';
import type { ReferenceDataset } from '../data';
import { aggregateDemand, type DemandGroup } from './demand';
import { computeRpi, rankPriorities, type RpiResult } from './equity';
import { dedupeRequests } from './validation';
import { generateScenarios, type PlannerContext, type Scenario } from './scenarios';
import { rankScenarios, type RankingResult } from './ranking';
import { explainRanking, type Explanation } from './explainability';
import { assertValidAssumptions } from './validation';

export * from './validation';
export * from './demand';
export * from './accessibility';
export * from './equity';
export * from './compatibility';
export * from './constraints';
export * from './economics';
export * from './scenarios';
export * from './ranking';
export * from './explainability';
export * from './sensitivity';

export interface DemandIntelligence {
  mode: DatasetMode;
  rawCount: number;
  uniqueCount: number;
  supersededCount: number;
  invalidCount: number;
  groups: DemandGroup[];
  priorities: { group: DemandGroup; rpi: RpiResult; rank: number | null }[];
  totals: { D: number; M: number; U: number; X: number };
}

export function runDemandIntelligence(ds: ReferenceDataset, requests: readonly LearningRequest[], mode: DatasetMode): DemandIntelligence {
  const inMode = requests.filter((r) => r.mode === mode);
  const topicIds = ds.topics.map((t) => t.id);
  const dd = dedupeRequests(inMode, topicIds);
  const groups = aggregateDemand({ uniqueRequests: dd.unique, opportunities: ds.opportunities, coverage: ds.coverage, templates: ds.templates, mode });
  const ranked = rankPriorities(groups, (g) => computeRpi(g, ds.equityPolicy), (g) => g.key);
  const totals = groups.reduce((t, g) => ({ D: t.D + g.D, M: t.M + g.M, U: t.U + g.U, X: t.X + g.X }), { D: 0, M: 0, U: 0, X: 0 });
  return {
    mode,
    rawCount: inMode.length,
    uniqueCount: dd.unique.length,
    supersededCount: dd.superseded.length,
    invalidCount: dd.invalid.length,
    groups,
    priorities: ranked.map((r) => ({ group: r.item, rpi: r.rpi, rank: r.rank })),
    totals,
  };
}

export interface PlannerRun {
  context: PlannerContext;
  scenarios: Scenario[];
  ranking: RankingResult;
  explanation: Explanation;
}

/** Build a planner context for one demand group: target = unserved eligible learners (U + X). */
export function buildPlannerContext(
  ds: ReferenceDataset,
  demand: DemandIntelligence,
  communityId: CommunityId,
  topicId: string,
  assumptions: PlannerAssumptions,
): PlannerContext | null {
  const template = ds.templates.find((t) => t.topicId === topicId);
  if (!template) return null;
  const group = demand.groups.find((g) => g.communityId === communityId && g.topicId === topicId);
  const learners = group ? group.classifications.filter((c) => c.status !== 'M').map((c) => c.request) : [];
  return {
    communityId,
    template,
    learners,
    experts: ds.experts,
    facilities: ds.facilities,
    labResources: ds.labResources,
    travelMatrixToCentralMin: ds.travelMatrixToCentralMin,
    assumptions,
  };
}

export function runPlanner(ctx: PlannerContext): PlannerRun {
  assertValidAssumptions(ctx.assumptions);
  const scenarios = generateScenarios(ctx);
  const ranking = rankScenarios(scenarios);
  const explanation = explainRanking(ranking, ctx.assumptions.scoring.weights, ctx.assumptions.scoring.costReferenceAed);
  return { context: ctx, scenarios, ranking, explanation };
}
