import type { DeliveryModel, LearningRequest, Slot } from '../types';

export interface DeliveryConditions {
  model: DeliveryModel;
  travelMin: number;
  transportProvided: boolean;
  slots: readonly Slot[];
  venueStepFree: boolean | null;
  /** Seats in this plan (planned cohort, capped by capacity). */
  capacity: number;
  minGrade: number;
  maxGrade: number;
}

export type LearnerAccessFactor = 'eligibility' | 'travel' | 'transport' | 'schedule' | 'access' | 'format';

export interface LearnerAccess {
  learnerId: string;
  state: 'reachable' | 'unreachable' | 'unknown';
  failed: LearnerAccessFactor[];
  unknown: LearnerAccessFactor[];
  withinCapacity: boolean;
}

export interface AccessResult {
  target: number;
  knownReachable: number;
  unknown: number;
  /** Reachable learners counted once, capped by capacity. */
  reachable: number;
  beyondCapacity: number;
  aci: number | null;
  aciLower: number | null;
  aciUpper: number | null;
  learners: LearnerAccess[];
  failCounts: Partial<Record<LearnerAccessFactor, number>>;
}

/** ACI = 100 × reachable / target. Returns null if target = 0. */
export function computeAci(reachable: number, target: number): number | null {
  if (target <= 0) return null;
  return (100 * reachable) / target;
}

export function assessLearner(r: LearningRequest, c: DeliveryConditions): LearnerAccess {
  const failed: LearnerAccessFactor[] = [];
  const unknown: LearnerAccessFactor[] = [];
  if (r.grade < c.minGrade || r.grade > c.maxGrade) failed.push('eligibility');
  if (r.maxTravelMin === null) unknown.push('travel');
  else if (c.travelMin > r.maxTravelMin) failed.push('travel');
  if (c.travelMin > 0 && !c.transportProvided) {
    if (r.hasTransport === null) unknown.push('transport');
    else if (!r.hasTransport) failed.push('transport');
  }
  if (r.availability === null) unknown.push('schedule');
  else if (!r.availability.some((s) => c.slots.includes(s))) failed.push('schedule');
  if (r.needsStepFreeAccess) {
    if (c.venueStepFree === null) unknown.push('access');
    else if (!c.venueStepFree) failed.push('access');
  }
  const acceptable = c.model === 'hybrid' ? ['hybrid', 'in-person'] : ['in-person', 'hybrid'];
  if (r.preferredFormats.length > 0 && !r.preferredFormats.some((f) => acceptable.includes(f))) failed.push('format');
  const state = failed.length ? 'unreachable' : unknown.length ? 'unknown' : 'reachable';
  return { learnerId: r.learnerId, state, failed, unknown, withinCapacity: false };
}

/**
 * Assess reach for a delivery configuration. Each learner is counted once; reachable learners
 * are admitted in deterministic order (createdAt, learnerId) up to capacity.
 * Uncertain learners produce an ACI range: lower = known/target, upper = min(known+unknown, cap)/target.
 */
export function assessAccess(learners: readonly LearningRequest[], c: DeliveryConditions): AccessResult {
  const ordered = learners.slice().sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.learnerId.localeCompare(b.learnerId));
  const seen = new Set<string>();
  const results: LearnerAccess[] = [];
  for (const r of ordered) {
    if (seen.has(r.learnerId)) continue;
    seen.add(r.learnerId);
    results.push(assessLearner(r, c));
  }
  const cap = Math.max(0, Math.floor(c.capacity));
  let admitted = 0;
  for (const a of results) {
    if (a.state === 'reachable' && admitted < cap) {
      a.withinCapacity = true;
      admitted += 1;
    }
  }
  const knownReachable = results.filter((a) => a.state === 'reachable').length;
  const unknown = results.filter((a) => a.state === 'unknown').length;
  const target = results.length;
  const reachable = Math.min(knownReachable, cap);
  const upperReach = Math.min(knownReachable + unknown, cap);
  const failCounts: AccessResult['failCounts'] = {};
  for (const a of results) for (const f of a.failed) failCounts[f] = (failCounts[f] ?? 0) + 1;
  return {
    target,
    knownReachable,
    unknown,
    reachable,
    beyondCapacity: Math.max(0, knownReachable - cap),
    aci: computeAci(reachable, target),
    aciLower: computeAci(reachable, target),
    aciUpper: computeAci(upperReach, target),
    learners: results,
    failCounts,
  };
}
