import type { ConstraintCheck } from './compatibility';
import type { ApprovalItem } from './constraints';
import type { RankedScenario, RankingResult } from './ranking';
import type { Scenario } from './scenarios';

/**
 * Explanations are generated only from computed outputs. They are structured (code + params)
 * so the interface can render them in English or Arabic without inventing content.
 */
export type ReasonCode =
  | 'outcome-recommended'
  | 'outcome-provisional'
  | 'outcome-no-feasible'
  | 'highest-dss'
  | 'margin-over-next'
  | 'equal-merit'
  | 'tie-break'
  | 'aci'
  | 'aci-range'
  | 'ess'
  | 'ces'
  | 'dss-formula'
  | 'cheaper-alternative-lower-score'
  | 'gross-vs-net'
  | 'reduced-cohort'
  | 'simulated-confirmations';

export interface Reason {
  code: ReasonCode;
  params: Record<string, string | number | null>;
}

export interface RejectedAlternative {
  scenarioId: string;
  model: Scenario['model'];
  status: Scenario['modelStatus'];
  failed: ConstraintCheck[];
  unknown: ConstraintCheck[];
  dss: number | null;
}

export interface Explanation {
  scenarioId: string | null;
  reasons: Reason[];
  alternatives: { scenarioId: string; model: Scenario['model']; rank: number | null; group: RankedScenario['group']; dss: number | null }[];
  rejected: RejectedAlternative[];
  approvals: ApprovalItem[];
  sourceIds: string[];
}

const SOURCES = ['SYN-01', 'SYN-02', 'EST-01', 'EST-02', 'POL-01', 'S15', 'S16'];

export function explainScenario(s: Scenario, ranking: RankingResult, weights: { accessibility: number; suitability: number; cost: number }, referenceAed: number): Reason[] {
  const reasons: Reason[] = [];
  const group = s.modelStatus === 'feasible' ? ranking.feasible : ranking.conditional;
  const me = group.find((r) => r.scenario.id === s.id);
  const idx = me ? group.indexOf(me) : -1;
  const next = idx >= 0 ? group[idx + 1] : undefined;
  if (me && me.rank === 1) reasons.push({ code: 'highest-dss', params: { dss: s.dss, count: group.length } });
  if (me && next && next.scenario.dss !== null && s.dss !== null) {
    reasons.push({ code: 'margin-over-next', params: { next: next.scenario.id, nextModel: next.scenario.model, margin: s.dss - next.scenario.dss } });
  }
  if (me && me.equivalentTo.length) reasons.push({ code: 'equal-merit', params: { ids: me.equivalentTo.join(', ') } });
  if (me && me.tieBreak) reasons.push({ code: 'tie-break', params: { rule: me.tieBreak } });
  if (s.access) {
    reasons.push({ code: 'aci', params: { reachable: s.access.reachable, target: s.access.target, aci: s.access.aci } });
    if (s.access.unknown > 0) reasons.push({ code: 'aci-range', params: { lower: s.access.aciLower, upper: s.access.aciUpper, unknown: s.access.unknown } });
  }
  reasons.push({ code: 'ess', params: { points: s.ess.points, ess: s.ess.value } });
  if (s.costs) {
    reasons.push({
      code: 'ces',
      params: { gross: s.costs.gross, reachable: s.access?.reachable ?? 0, perReach: s.costs.perReachable, ref: referenceAed, ces: s.ces.value },
    });
    if (s.costs.sponsorship > 0) reasons.push({ code: 'gross-vs-net', params: { gross: s.costs.gross, net: s.costs.net, sponsorship: s.costs.sponsorship } });
  }
  const sum = weights.accessibility + weights.suitability + weights.cost;
  reasons.push({
    code: 'dss-formula',
    params: {
      wA: weights.accessibility / sum,
      wE: weights.suitability / sum,
      wC: weights.cost / sum,
      aci: s.access?.aci ?? null,
      ess: s.ess.value,
      ces: s.ces.value,
      dss: s.dss,
    },
  });
  const cheaper = [...ranking.feasible, ...ranking.conditional]
    .map((r) => r.scenario)
    .filter((o) => o.id !== s.id && o.costs?.gross != null && s.costs?.gross != null && (o.costs.gross as number) < (s.costs.gross as number) && (o.dss ?? 0) < (s.dss ?? 0));
  const cheapest = cheaper.sort((a, b) => (a.costs?.gross ?? 0) - (b.costs?.gross ?? 0))[0];
  if (cheapest) reasons.push({ code: 'cheaper-alternative-lower-score', params: { id: cheapest.id, model: cheapest.model, gross: cheapest.costs?.gross ?? null, dss: cheapest.dss } });
  if (s.variant === 'reduced-cohort') reasons.push({ code: 'reduced-cohort', params: { planned: s.planned, from: s.derivedFrom } });
  if (s.checks.some((c) => c.simulated && c.state === 'pass')) reasons.push({ code: 'simulated-confirmations', params: {} });
  return reasons;
}

export function explainRanking(ranking: RankingResult, weights: { accessibility: number; suitability: number; cost: number }, referenceAed: number): Explanation {
  const chosen = ranking.recommended ?? ranking.provisional;
  const reasons: Reason[] = [];
  if (ranking.outcome === 'recommended') reasons.push({ code: 'outcome-recommended', params: { id: chosen?.scenario.id ?? null, model: chosen?.scenario.model ?? null } });
  else if (ranking.outcome === 'provisional-only') reasons.push({ code: 'outcome-provisional', params: { id: chosen?.scenario.id ?? null, model: chosen?.scenario.model ?? null } });
  else reasons.push({ code: 'outcome-no-feasible', params: { count: ranking.infeasible.length + ranking.insufficient.length } });
  if (chosen) reasons.push(...explainScenario(chosen.scenario, ranking, weights, referenceAed));
  const alternatives = [...ranking.feasible, ...ranking.conditional]
    .filter((r) => r.scenario.id !== chosen?.scenario.id)
    .map((r) => ({ scenarioId: r.scenario.id, model: r.scenario.model, rank: r.rank, group: r.group, dss: r.scenario.dss }));
  const rejected = [...ranking.infeasible, ...ranking.insufficient].map((r) => ({
    scenarioId: r.scenario.id,
    model: r.scenario.model,
    status: r.scenario.modelStatus,
    failed: r.scenario.checks.filter((c) => c.state === 'fail'),
    unknown: r.scenario.checks.filter((c) => c.state === 'unknown'),
    dss: r.scenario.dss,
  }));
  return {
    scenarioId: chosen?.scenario.id ?? null,
    reasons,
    alternatives,
    rejected,
    approvals: chosen?.scenario.approvals ?? [],
    sourceIds: SOURCES,
  };
}
