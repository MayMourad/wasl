import type { CatalogueCoverage, CommunityId, DatasetMode, LearningRequest, Opportunity, ProgrammeTemplate } from '../types';

export type DemandStatus = 'M' | 'U' | 'X';
export type CriterionState = 'pass' | 'fail' | 'unknown';

export interface MatchCriterion {
  id: 'topic' | 'grade' | 'eligibility' | 'format' | 'schedule' | 'travel' | 'fee' | 'access' | 'seats';
  state: CriterionState;
}

export interface RequestClassification {
  request: LearningRequest;
  status: DemandStatus;
  opportunityId: string | null;
  reason:
    | 'matched'
    | 'no-compatible-option'
    | 'coverage-incomplete'
    | 'option-details-unknown'
    | 'seats-exhausted';
  /** Evaluated criteria per opportunity considered. */
  evaluations: { opportunityId: string; criteria: MatchCriterion[] }[];
}

export interface DemandGroup {
  key: string;
  communityId: CommunityId;
  topicId: string;
  templateId: string | null;
  mode: DatasetMode;
  D: number;
  M: number;
  U: number;
  X: number;
  ineligible: number;
  /** known share = (D - X) / D */
  knownShare: number | null;
  udi: UdiResult;
  travelMedianMin: number | null;
  classifications: RequestClassification[];
  coverageComplete: boolean;
}

export interface UdiResult {
  value: number | null;
  reason: 'ok' | 'no-known-denominator';
}

/** UDI = 100 × U / (D − X). Returns null with a reason when D − X = 0. */
export function computeUdi(D: number, U: number, X: number): UdiResult {
  const known = D - X;
  if (known <= 0) return { value: null, reason: 'no-known-denominator' };
  return { value: (100 * U) / known, reason: 'ok' };
}

export function median(values: readonly number[]): number | null {
  const v = values.filter((x) => Number.isFinite(x)).slice().sort((a, b) => a - b);
  if (v.length === 0) return null;
  const mid = Math.floor(v.length / 2);
  return v.length % 2 ? (v[mid] as number) : ((v[mid - 1] as number) + (v[mid] as number)) / 2;
}

function intersects<T>(a: readonly T[], b: readonly T[]): boolean {
  return a.some((x) => b.includes(x));
}

/** Evaluate every criterion except seat capacity (allocated separately). */
export function evaluateOpportunity(r: LearningRequest, o: Opportunity): MatchCriterion[] {
  const c: MatchCriterion[] = [];
  c.push({ id: 'topic', state: o.topicId === r.topicId ? 'pass' : 'fail' });
  c.push({ id: 'grade', state: r.grade >= o.minGrade && r.grade <= o.maxGrade ? 'pass' : 'fail' });
  c.push({ id: 'eligibility', state: o.eligibleCommunities === null || o.eligibleCommunities.includes(r.communityId) ? 'pass' : 'fail' });
  const fmtOk = r.preferredFormats.length === 0 || intersects(r.preferredFormats, o.formats);
  c.push({ id: 'format', state: fmtOk ? 'pass' : 'fail' });
  if (o.slots === null || r.availability === null) c.push({ id: 'schedule', state: 'unknown' });
  else c.push({ id: 'schedule', state: intersects(r.availability, o.slots) ? 'pass' : 'fail' });

  const remoteOnly = o.formats.every((f) => f === 'remote');
  const remoteUsable = o.formats.includes('remote') && r.preferredFormats.includes('remote');
  if (remoteOnly || remoteUsable) {
    c.push({ id: 'travel', state: 'pass' });
  } else {
    const t = o.travelMinFrom[r.communityId];
    if (t === undefined || r.maxTravelMin === null) c.push({ id: 'travel', state: 'unknown' });
    else c.push({ id: 'travel', state: t <= r.maxTravelMin ? 'pass' : 'fail' });
  }
  if (o.feeAed === null) c.push({ id: 'fee', state: 'unknown' });
  else if (o.feeAed === 0) c.push({ id: 'fee', state: 'pass' });
  else if (r.maxFeeAed === null) c.push({ id: 'fee', state: 'unknown' });
  else c.push({ id: 'fee', state: o.feeAed <= r.maxFeeAed ? 'pass' : 'fail' });

  if (!r.needsStepFreeAccess) c.push({ id: 'access', state: 'pass' });
  else if (o.stepFreeAccess === null) c.push({ id: 'access', state: 'unknown' });
  else c.push({ id: 'access', state: o.stepFreeAccess ? 'pass' : 'fail' });
  return c;
}

function combine(criteria: MatchCriterion[]): CriterionState {
  if (criteria.some((c) => c.state === 'fail')) return 'fail';
  if (criteria.some((c) => c.state === 'unknown')) return 'unknown';
  return 'pass';
}

export interface ClassifyInput {
  /** Unique (deduplicated), eligible requests for one community + topic + mode. */
  requests: readonly LearningRequest[];
  opportunities: readonly Opportunity[];
  coverageComplete: boolean;
  /** Seats already allocated by earlier groups (shared across groups so a seat is used only once). */
  seatLedger?: Map<string, number>;
}

/**
 * Classify each request into exactly one of M / U / X. Seats are allocated once,
 * in deterministic order (createdAt, then learnerId), against opportunities in id order.
 */
export function classifyRequests(input: ClassifyInput): RequestClassification[] {
  const ledger = input.seatLedger ?? new Map<string, number>();
  const opps = input.opportunities.filter((o) => o.includedInMatching).slice().sort((a, b) => a.id.localeCompare(b.id));
  const reqs = input.requests.slice().sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.learnerId.localeCompare(b.learnerId));
  const out: RequestClassification[] = [];
  for (const r of reqs) {
    const evaluations: RequestClassification['evaluations'] = [];
    let matched: string | null = null;
    let sawUnknown = false;
    let sawSeatsExhausted = false;
    for (const o of opps) {
      if (o.topicId !== r.topicId) continue;
      const criteria = evaluateOpportunity(r, o);
      const used = ledger.get(o.id) ?? 0;
      if (o.seats === null) criteria.push({ id: 'seats', state: 'unknown' });
      else criteria.push({ id: 'seats', state: used < o.seats ? 'pass' : 'fail' });
      evaluations.push({ opportunityId: o.id, criteria });
      const state = combine(criteria);
      if (state === 'pass') {
        matched = o.id;
        ledger.set(o.id, used + 1);
        break;
      }
      if (state === 'unknown') sawUnknown = true;
      const onlySeatsFail = criteria.every((c) => c.id === 'seats' ? c.state === 'fail' : c.state === 'pass');
      if (onlySeatsFail) sawSeatsExhausted = true;
    }
    if (matched) out.push({ request: r, status: 'M', opportunityId: matched, reason: 'matched', evaluations });
    else if (sawUnknown) out.push({ request: r, status: 'X', opportunityId: null, reason: 'option-details-unknown', evaluations });
    else if (!input.coverageComplete) out.push({ request: r, status: 'X', opportunityId: null, reason: 'coverage-incomplete', evaluations });
    else out.push({ request: r, status: 'U', opportunityId: null, reason: sawSeatsExhausted ? 'seats-exhausted' : 'no-compatible-option', evaluations });
  }
  return out;
}

export interface AggregateInput {
  uniqueRequests: readonly LearningRequest[];
  opportunities: readonly Opportunity[];
  coverage: readonly CatalogueCoverage[];
  templates: readonly ProgrammeTemplate[];
  mode: DatasetMode;
}

function templateFor(templates: readonly ProgrammeTemplate[], topicId: string): ProgrammeTemplate | null {
  return templates.find((t) => t.topicId === topicId) ?? null;
}

export function isEligible(r: LearningRequest, templates: readonly ProgrammeTemplate[]): boolean {
  const t = templateFor(templates, r.topicId);
  return !t || (r.grade >= t.minGrade && r.grade <= t.maxGrade);
}

/**
 * Aggregate unique requests by community × topic for ONE dataset mode (modes are never pooled).
 * Seats are allocated in a single global pass ordered by submission time, so each existing seat is
 * used at most once regardless of grouping. D counts eligible requests; D = M + U + X always holds.
 */
export function aggregateDemand(input: AggregateInput): DemandGroup[] {
  const inMode = input.uniqueRequests.filter((r) => r.mode === input.mode);
  const eligible = inMode.filter((r) => isEligible(r, input.templates));
  const ledger = new Map<string, number>();
  const ordered = eligible.slice().sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.learnerId.localeCompare(b.learnerId));
  const byRequest = new Map<string, RequestClassification>();
  for (const r of ordered) {
    const cov = input.coverage.find((c) => c.communityId === r.communityId && c.topicId === r.topicId);
    const [cls] = classifyRequests({ requests: [r], opportunities: input.opportunities, coverageComplete: cov?.complete ?? false, seatLedger: ledger });
    if (cls) byRequest.set(r.id, cls);
  }
  const keys = new Map<string, LearningRequest[]>();
  for (const r of inMode) {
    const k = `${r.communityId}|${r.topicId}`;
    const list = keys.get(k) ?? [];
    list.push(r);
    keys.set(k, list);
  }
  const groups: DemandGroup[] = [];
  for (const k of [...keys.keys()].sort()) {
    const list = keys.get(k) ?? [];
    const [communityId, topicId] = k.split('|') as [CommunityId, string];
    const template = templateFor(input.templates, topicId);
    const elig = list.filter((r) => isEligible(r, input.templates));
    const classifications = elig.map((r) => byRequest.get(r.id)).filter((c): c is RequestClassification => !!c);
    const M = classifications.filter((c) => c.status === 'M').length;
    const U = classifications.filter((c) => c.status === 'U').length;
    const X = classifications.filter((c) => c.status === 'X').length;
    const D = elig.length;
    const travel = elig.map((r) => r.travelToProvisionMin).filter((t): t is number => t !== null);
    const cov = input.coverage.find((c) => c.communityId === communityId && c.topicId === topicId);
    groups.push({
      key: `${k}|${input.mode}`,
      communityId,
      topicId,
      templateId: template?.id ?? null,
      mode: input.mode,
      D,
      M,
      U,
      X,
      ineligible: list.length - elig.length,
      knownShare: D === 0 ? null : (D - X) / D,
      udi: computeUdi(D, U, X),
      travelMedianMin: median(travel),
      classifications,
      coverageComplete: cov?.complete ?? false,
    });
  }
  return groups;
}
