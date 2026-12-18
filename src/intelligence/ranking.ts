import type { DeliveryModel } from '../types';
import type { Scenario } from './scenarios';

export interface RankedScenario {
  scenario: Scenario;
  /** Rank within its group (feasible or conditional); null when not rankable. */
  rank: number | null;
  group: 'feasible' | 'conditional' | 'insufficient-evidence' | 'infeasible';
  /** Ids of scenarios with an identical objective profile (equal merit). */
  equivalentTo: string[];
  /** Which tie-break decided its position relative to the next scenario, if any. */
  tieBreak: 'aci' | 'ess' | 'gross-cost' | 'id' | null;
  paretoOptimal: boolean;
}

export type PlannerOutcome = 'recommended' | 'provisional-only' | 'no-feasible';

export interface RankingResult {
  outcome: PlannerOutcome;
  recommended: RankedScenario | null;
  provisional: RankedScenario | null;
  feasible: RankedScenario[];
  conditional: RankedScenario[];
  insufficient: RankedScenario[];
  infeasible: RankedScenario[];
  /** Best scenario per delivery model (for side-by-side comparison). */
  bestByModel: Record<DeliveryModel, RankedScenario | null>;
}

const EPS = 1e-9;

function grossOf(s: Scenario): number {
  return s.costs?.gross ?? Number.POSITIVE_INFINITY;
}

/** Compare by unrounded DSS, then ACI, ESS, lower gross cost, then stable id. */
export function compareScenarios(a: Scenario, b: Scenario): number {
  const d = (b.dss ?? -1) - (a.dss ?? -1);
  if (Math.abs(d) > EPS) return d;
  const aci = (b.access?.aci ?? -1) - (a.access?.aci ?? -1);
  if (Math.abs(aci) > EPS) return aci;
  const ess = (b.ess.value ?? -1) - (a.ess.value ?? -1);
  if (Math.abs(ess) > EPS) return ess;
  const cost = grossOf(a) - grossOf(b);
  if (Math.abs(cost) > EPS) return cost;
  return a.id.localeCompare(b.id);
}

function tieBreakBetween(a: Scenario, b: Scenario): RankedScenario['tieBreak'] {
  if (Math.abs((a.dss ?? 0) - (b.dss ?? 0)) > EPS) return null;
  if (Math.abs((a.access?.aci ?? 0) - (b.access?.aci ?? 0)) > EPS) return 'aci';
  if (Math.abs((a.ess.value ?? 0) - (b.ess.value ?? 0)) > EPS) return 'ess';
  if (Math.abs(grossOf(a) - grossOf(b)) > EPS) return 'gross-cost';
  return 'id';
}

function dominates(a: Scenario, b: Scenario): boolean {
  const av = [a.access?.aci ?? -1, a.ess.value ?? -1, -grossOf(a)];
  const bv = [b.access?.aci ?? -1, b.ess.value ?? -1, -grossOf(b)];
  return av.every((x, i) => x >= (bv[i] as number) - EPS) && av.some((x, i) => x > (bv[i] as number) + EPS);
}

function rankGroup(list: Scenario[], group: RankedScenario['group']): RankedScenario[] {
  const sorted = list.slice().sort(compareScenarios);
  return sorted.map((s, i) => {
    const next = sorted[i + 1];
    const equivalentTo = sorted.filter((o) => o.id !== s.id && Math.abs((o.dss ?? 0) - (s.dss ?? 0)) <= EPS).map((o) => o.id);
    return {
      scenario: s,
      rank: i + 1,
      group,
      equivalentTo,
      tieBreak: next ? tieBreakBetween(s, next) : null,
      paretoOptimal: !sorted.some((o) => o.id !== s.id && dominates(o, s)),
    };
  });
}

function unranked(list: Scenario[], group: RankedScenario['group']): RankedScenario[] {
  return list
    .slice()
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((scenario) => ({ scenario, rank: null, group, equivalentTo: [], tieBreak: null, paretoOptimal: false }));
}

/**
 * Feasible-in-model scenarios are ranked as executable candidates; conditional scenarios are ranked
 * separately as provisional. Infeasible and insufficient-evidence scenarios are never ranked.
 */
export function rankScenarios(scenarios: readonly Scenario[]): RankingResult {
  const feasible = rankGroup(scenarios.filter((s) => s.modelStatus === 'feasible' && s.dss !== null), 'feasible');
  const conditional = rankGroup(scenarios.filter((s) => s.modelStatus === 'conditional' && s.dss !== null), 'conditional');
  const insufficient = unranked(
    scenarios.filter((s) => s.modelStatus === 'insufficient-evidence' || ((s.modelStatus === 'feasible' || s.modelStatus === 'conditional') && s.dss === null)),
    'insufficient-evidence',
  );
  const infeasible = unranked(scenarios.filter((s) => s.modelStatus === 'infeasible'), 'infeasible');
  const recommended = feasible[0] ?? null;
  const provisional = conditional[0] ?? null;
  const outcome: PlannerOutcome = recommended ? 'recommended' : provisional ? 'provisional-only' : 'no-feasible';
  const all = [...feasible, ...conditional, ...insufficient, ...infeasible];
  const bestByModel = {} as Record<DeliveryModel, RankedScenario | null>;
  for (const m of ['centralised', 'local', 'hybrid'] as DeliveryModel[]) {
    bestByModel[m] = all.find((r) => r.scenario.model === m && r.scenario.variant !== 'added-alternative') ?? null;
  }
  return { outcome, recommended, provisional, feasible, conditional, insufficient, infeasible, bestByModel };
}
