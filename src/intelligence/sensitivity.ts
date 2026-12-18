import type { DeliveryModel, PlannerAssumptions, ScoringPolicy } from '../types';
import { rankScenarios, type RankingResult } from './ranking';
import { generateScenarios, type PlannerContext } from './scenarios';

export interface WeightPreset {
  id: 'default' | 'equal' | 'access-first' | 'quality-first' | 'cost-first';
  weights: ScoringPolicy['weights'];
}

export const WEIGHT_PRESETS: readonly WeightPreset[] = [
  { id: 'default', weights: { accessibility: 0.45, suitability: 0.3, cost: 0.25 } },
  { id: 'equal', weights: { accessibility: 1 / 3, suitability: 1 / 3, cost: 1 / 3 } },
  { id: 'access-first', weights: { accessibility: 0.6, suitability: 0.25, cost: 0.15 } },
  { id: 'quality-first', weights: { accessibility: 0.25, suitability: 0.6, cost: 0.15 } },
  { id: 'cost-first', weights: { accessibility: 0.25, suitability: 0.15, cost: 0.6 } },
];

export function withAssumptions(ctx: PlannerContext, patch: (a: PlannerAssumptions) => PlannerAssumptions): PlannerContext {
  return { ...ctx, assumptions: patch(structuredClone(ctx.assumptions)) };
}

export function runRanking(ctx: PlannerContext): RankingResult {
  return rankScenarios(generateScenarios(ctx));
}

export interface PresetOutcome {
  preset: WeightPreset['id'];
  recommendedModel: DeliveryModel | null;
  recommendedId: string | null;
  dssByModel: Record<DeliveryModel, number | null>;
}

export function weightSensitivity(ctx: PlannerContext): PresetOutcome[] {
  return WEIGHT_PRESETS.map((p) => {
    const r = runRanking(withAssumptions(ctx, (a) => ({ ...a, scoring: { ...a.scoring, weights: p.weights } })));
    const top = r.recommended ?? r.provisional;
    return {
      preset: p.id,
      recommendedModel: top?.scenario.model ?? null,
      recommendedId: top?.scenario.id ?? null,
      dssByModel: {
        centralised: r.bestByModel.centralised?.scenario.dss ?? null,
        local: r.bestByModel.local?.scenario.dss ?? null,
        hybrid: r.bestByModel.hybrid?.scenario.dss ?? null,
      },
    };
  });
}

export interface SweepPoint {
  value: number;
  centralised: number | null;
  local: number | null;
  hybrid: number | null;
  leader: DeliveryModel | null;
}

/** Vary the centralised learner-transport cost and record each model's best DSS. */
export function transportSweep(ctx: PlannerContext, values: readonly number[]): SweepPoint[] {
  return values.map((value) => {
    const r = runRanking(
      withAssumptions(ctx, (a) => ({ ...a, models: { ...a.models, centralised: { ...a.models.centralised, learnerTransportAed: value } } })),
    );
    const top = r.recommended ?? r.provisional;
    return {
      value,
      centralised: r.bestByModel.centralised?.scenario.dss ?? null,
      local: r.bestByModel.local?.scenario.dss ?? null,
      hybrid: r.bestByModel.hybrid?.scenario.dss ?? null,
      leader: top?.scenario.model ?? null,
    };
  });
}

/** Vary the AED cost reference and report the recommended model. */
export function referenceSensitivity(ctx: PlannerContext, values: readonly number[]): { value: number; leader: DeliveryModel | null }[] {
  return values.map((value) => {
    const r = runRanking(withAssumptions(ctx, (a) => ({ ...a, scoring: { ...a.scoring, costReferenceAed: value } })));
    return { value, leader: (r.recommended ?? r.provisional)?.scenario.model ?? null };
  });
}
