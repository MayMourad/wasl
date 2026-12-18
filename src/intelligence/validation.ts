import type {
  CommunityId,
  DatasetMode,
  DeliveryFormat,
  LearningRequest,
  PlannerAssumptions,
  Slot,
  Barrier,
} from '../types';

export const COMMUNITY_IDS: readonly CommunityId[] = ['MZ', 'LIW', 'GHY', 'DHN', 'MRF', 'SIL', 'DLM'];
export const SLOTS: readonly Slot[] = ['weekday-pm', 'school-day', 'weekend', 'evening'];
export const FORMATS: readonly DeliveryFormat[] = ['in-person', 'remote', 'hybrid'];
export const MODES: readonly DatasetMode[] = ['synthetic', 'reported'];
export const BARRIERS: readonly Barrier[] = ['distance', 'transport', 'schedule', 'cost', 'information', 'accessibility', 'connectivity'];

export interface ValidationIssue {
  field: string;
  code:
    | 'required'
    | 'not-finite'
    | 'negative'
    | 'out-of-range'
    | 'invalid-enum'
    | 'invalid-date'
    | 'not-integer'
    | 'invalid-weights';
  message: string;
}

export class EngineValidationError extends Error {
  readonly issues: ValidationIssue[];
  constructor(issues: ValidationIssue[]) {
    super(`Validation failed: ${issues.map((i) => `${i.field} (${i.code})`).join(', ')}`);
    this.name = 'EngineValidationError';
    this.issues = issues;
  }
}

/** A finite, non-negative number. `null` is allowed only when `nullable` (meaning "unknown"). */
export function checkAmount(field: string, value: unknown, issues: ValidationIssue[], nullable = true): void {
  if (value === null || value === undefined) {
    if (!nullable) issues.push({ field, code: 'required', message: `${field} is required` });
    return;
  }
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    issues.push({ field, code: 'not-finite', message: `${field} must be a finite number` });
    return;
  }
  if (value < 0) issues.push({ field, code: 'negative', message: `${field} must not be negative` });
}

export function checkCount(field: string, value: unknown, issues: ValidationIssue[], nullable = true): void {
  checkAmount(field, value, issues, nullable);
  if (typeof value === 'number' && Number.isFinite(value) && !Number.isInteger(value)) {
    issues.push({ field, code: 'not-integer', message: `${field} must be a whole number` });
  }
}

export function isValidIsoDate(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  const t = Date.parse(value);
  return Number.isFinite(t) && /^\d{4}-\d{2}-\d{2}/.test(value);
}

export function validateRequest(r: Partial<LearningRequest>, knownTopicIds: readonly string[]): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  if (!r.learnerId || typeof r.learnerId !== 'string') issues.push({ field: 'learnerId', code: 'required', message: 'Anonymous learner id is required' });
  if (!r.communityId || !COMMUNITY_IDS.includes(r.communityId)) issues.push({ field: 'communityId', code: 'invalid-enum', message: 'Select a community' });
  if (typeof r.grade !== 'number' || !Number.isInteger(r.grade) || r.grade < 6 || r.grade > 12) {
    issues.push({ field: 'grade', code: 'out-of-range', message: 'Grade must be between 6 and 12' });
  }
  if (!r.topicId || !knownTopicIds.includes(r.topicId)) issues.push({ field: 'topicId', code: 'invalid-enum', message: 'Select a topic' });
  if (r.maxTravelMin !== null && r.maxTravelMin !== undefined) {
    checkAmount('maxTravelMin', r.maxTravelMin, issues);
    if (typeof r.maxTravelMin === 'number' && r.maxTravelMin > 600) issues.push({ field: 'maxTravelMin', code: 'out-of-range', message: 'Travel time must be 600 minutes or less' });
  }
  if (r.availability !== null && r.availability !== undefined) {
    if (!Array.isArray(r.availability) || r.availability.some((s) => !SLOTS.includes(s))) {
      issues.push({ field: 'availability', code: 'invalid-enum', message: 'Invalid availability slot' });
    }
  }
  if (r.preferredFormats && r.preferredFormats.some((f) => !FORMATS.includes(f))) {
    issues.push({ field: 'preferredFormats', code: 'invalid-enum', message: 'Invalid format' });
  }
  if (r.barriers && r.barriers.some((b) => !BARRIERS.includes(b))) {
    issues.push({ field: 'barriers', code: 'invalid-enum', message: 'Invalid barrier' });
  }
  if (r.maxFeeAed !== null && r.maxFeeAed !== undefined) checkAmount('maxFeeAed', r.maxFeeAed, issues);
  if (r.travelToProvisionMin !== null && r.travelToProvisionMin !== undefined) checkAmount('travelToProvisionMin', r.travelToProvisionMin, issues);
  if (!isValidIsoDate(r.createdAt)) issues.push({ field: 'createdAt', code: 'invalid-date', message: 'Invalid date' });
  if (!r.mode || !MODES.includes(r.mode)) issues.push({ field: 'mode', code: 'invalid-enum', message: 'Invalid dataset mode' });
  return issues;
}

export function validateAssumptions(a: PlannerAssumptions): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  for (const [model, m] of Object.entries(a.models)) {
    const p = `models.${model}`;
    if (m.learnerTravelMin !== 'matrix') checkAmount(`${p}.learnerTravelMin`, m.learnerTravelMin, issues, false);
    checkAmount(`${p}.supervisionAed`, m.supervisionAed, issues);
    checkAmount(`${p}.learnerTransportAed`, m.learnerTransportAed, issues);
    checkAmount(`${p}.expertTravelAed`, m.expertTravelAed, issues);
    checkAmount(`${p}.facilitySetupAed`, m.facilitySetupAed, issues);
    checkAmount(`${p}.localFacilitatorAed`, m.localFacilitatorAed, issues);
    checkAmount(`${p}.digitalSetupAed`, m.digitalSetupAed, issues);
    checkAmount(`${p}.otherAed`, m.otherAed, issues);
    checkAmount(`${p}.confirmedSponsorshipAed`, m.confirmedSponsorshipAed, issues, false);
    if (m.slots.some((s) => !SLOTS.includes(s))) issues.push({ field: `${p}.slots`, code: 'invalid-enum', message: 'Invalid slot' });
    m.rubric.forEach((score, i) => {
      if (score === null) return;
      if (!Number.isFinite(score) || score < 0 || score > 5) {
        issues.push({ field: `${p}.rubric[${i}]`, code: 'out-of-range', message: 'Rubric scores must be 0–5' });
      }
    });
  }
  const w = a.scoring.weights;
  for (const [k, v] of Object.entries(w)) checkAmount(`scoring.weights.${k}`, v, issues, false);
  if (Number.isFinite(w.accessibility + w.suitability + w.cost) && w.accessibility + w.suitability + w.cost <= 0) {
    issues.push({ field: 'scoring.weights', code: 'invalid-weights', message: 'At least one objective weight must be positive' });
  }
  checkAmount('scoring.costReferenceAed', a.scoring.costReferenceAed, issues, false);
  if (a.scoring.costReferenceAed === 0) issues.push({ field: 'scoring.costReferenceAed', code: 'out-of-range', message: 'Cost reference must be positive' });
  checkAmount('scoring.essThreshold', a.scoring.essThreshold, issues, false);
  for (const [fid, f] of Object.entries(a.overrides.facility)) {
    if ('learnerCapacity' in f) checkCount(`overrides.facility.${fid}.learnerCapacity`, f.learnerCapacity, issues);
    if ('totalOccupancy' in f) checkCount(`overrides.facility.${fid}.totalOccupancy`, f.totalOccupancy, issues);
    if ('connectivityMbps' in f) checkAmount(`overrides.facility.${fid}.connectivityMbps`, f.connectivityMbps, issues);
  }
  for (const [fid, k] of Object.entries(a.overrides.kits)) checkCount(`overrides.kits.${fid}`, k, issues);
  for (const [eid, e] of Object.entries(a.overrides.expert)) {
    if ('hourlyRateAed' in e) checkAmount(`overrides.expert.${eid}.hourlyRateAed`, e.hourlyRateAed, issues);
  }
  for (const x of a.extraCandidates) checkAmount(`extraCandidates.${x.id}.addedCostAed`, x.addedCostAed, issues, false);
  return issues;
}

export function assertValidAssumptions(a: PlannerAssumptions): void {
  const issues = validateAssumptions(a);
  if (issues.length) throw new EngineValidationError(issues);
}

export interface DedupeResult {
  unique: LearningRequest[];
  superseded: LearningRequest[];
  invalid: { request: LearningRequest; issues: ValidationIssue[] }[];
}

/**
 * Deduplicate on learnerId + topicId + mode. The latest valid submission replaces earlier ones.
 * Withdrawn latest submissions remove the learner from active demand.
 */
export function dedupeRequests(requests: readonly LearningRequest[], knownTopicIds: readonly string[]): DedupeResult {
  const invalid: DedupeResult['invalid'] = [];
  const latest = new Map<string, LearningRequest>();
  const superseded: LearningRequest[] = [];
  const ordered = [...requests].sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
  for (const r of ordered) {
    const issues = validateRequest(r, knownTopicIds);
    if (issues.length) {
      invalid.push({ request: r, issues });
      continue;
    }
    const key = `${r.learnerId}|${r.topicId}|${r.mode}`;
    const prev = latest.get(key);
    if (prev) superseded.push(prev);
    latest.set(key, r);
  }
  const unique = [...latest.values()]
    .filter((r) => r.state === 'active')
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.learnerId.localeCompare(b.learnerId));
  return { unique, superseded, invalid };
}
