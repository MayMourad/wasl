import type { CheckState, DeliveryModel, Expert, Facility, LabResource, ProgrammeTemplate, Slot } from '../types';

/**
 * Constraint check categories:
 *  - hard: a known failure makes the scenario infeasible; unknown → conditional.
 *  - operational: real-world confirmation (permission, availability, safeguarding). Unknown → conditional.
 *  - data: score-critical input. Unknown → insufficient evidence.
 */
export type CheckKind = 'hard' | 'operational' | 'data';
export type CheckResultState = 'pass' | 'fail' | 'unknown';

export type CheckId =
  | 'expert-topic'
  | 'expert-stage'
  | 'expert-format'
  | 'expert-schedule'
  | 'expert-qualification'
  | 'expert-safeguarding'
  | 'expert-availability'
  | 'venue-capacity'
  | 'venue-occupancy'
  | 'venue-computers'
  | 'equipment-kits'
  | 'equipment-age'
  | 'connectivity'
  | 'venue-permission'
  | 'venue-availability'
  | 'supervision'
  | 'reach'
  | 'ess-threshold'
  | 'cost-data';

export interface ConstraintCheck {
  id: CheckId;
  kind: CheckKind;
  state: CheckResultState;
  /** Machine-readable detail for explanation rendering. */
  params: Record<string, string | number | null>;
  /** True when the failure is a resource quantity shortfall that a smaller cohort could resolve. */
  quantity?: boolean;
  /** True when "pass" relies on a simulated (synthetic) confirmation. */
  simulated?: boolean;
}

function fromCheckState(s: CheckState): { state: CheckResultState; simulated: boolean } {
  if (s === 'confirmed') return { state: 'pass', simulated: false };
  if (s === 'simulated-confirmed') return { state: 'pass', simulated: true };
  if (s === 'failed') return { state: 'fail', simulated: false };
  return { state: 'unknown', simulated: false };
}

export function requiredFormat(model: DeliveryModel): 'in-person' | 'remote' {
  return model === 'hybrid' ? 'remote' : 'in-person';
}

/** Staff on site in addition to learners: accompanying staff + expert (in person) or local facilitator (hybrid). */
export function staffOnSite(template: ProgrammeTemplate): number {
  return template.accompanyingStaff + 1;
}

/** Equipment type a template's kit requirement refers to, or null when it needs no shared kits. */
export function templateEquipment(template: ProgrammeTemplate): 'robotics-kit' | 'sensor-kit' | null {
  if (template.learnersPerKit === null || template.equipmentType === null) return null;
  return template.equipmentType ?? 'robotics-kit';
}

export function kitsRequired(template: ProgrammeTemplate, learners: number): number {
  if (templateEquipment(template) === null || template.learnersPerKit === null) return 0;
  return Math.ceil(learners / template.learnersPerKit);
}

export function expertChecks(expert: Expert, template: ProgrammeTemplate, model: DeliveryModel, slots: readonly Slot[]): ConstraintCheck[] {
  const checks: ConstraintCheck[] = [];
  checks.push({ id: 'expert-topic', kind: 'hard', state: expert.expertiseTopicIds.includes(template.topicId) ? 'pass' : 'fail', params: { expert: expert.id } });
  const stageOk = expert.stages[0] <= template.minGrade && expert.stages[1] >= template.maxGrade;
  checks.push({ id: 'expert-stage', kind: 'hard', state: stageOk ? 'pass' : 'fail', params: { from: expert.stages[0], to: expert.stages[1] } });
  const fmt = requiredFormat(model);
  checks.push({ id: 'expert-format', kind: 'hard', state: expert.formats.includes(fmt) ? 'pass' : 'fail', params: { format: fmt } });
  checks.push({ id: 'expert-schedule', kind: 'hard', state: expert.availableSlots.some((s) => slots.includes(s)) ? 'pass' : 'fail', params: { slots: slots.join(',') } });
  const q = fromCheckState(expert.qualification);
  checks.push({ id: 'expert-qualification', kind: 'operational', state: q.state, simulated: q.simulated, params: {} });
  const sg = fromCheckState(expert.safeguardingCheck);
  checks.push({ id: 'expert-safeguarding', kind: 'operational', state: sg.state, simulated: sg.simulated, params: {} });
  const av = fromCheckState(expert.availability);
  checks.push({ id: 'expert-availability', kind: 'operational', state: av.state, simulated: av.simulated, params: {} });
  return checks;
}

export function kitsAtFacility(
  facilityId: string,
  resources: readonly LabResource[],
  equipmentType: LabResource['equipmentType'] = 'robotics-kit',
): { count: number | null; unknownAvailability: boolean } {
  const kits = resources.filter((r) => r.facilityId === facilityId && r.equipmentType === equipmentType && r.availability !== 'failed');
  if (kits.length === 0) return { count: 0, unknownAvailability: false };
  if (kits.some((k) => k.quantity === null)) return { count: null, unknownAvailability: true };
  return { count: kits.reduce((s, k) => s + (k.quantity as number), 0), unknownAvailability: kits.some((k) => k.availability === 'unknown') };
}

function qty(id: CheckId, have: number | null, need: number, quantity = true): ConstraintCheck {
  if (have === null) return { id, kind: 'data', state: 'unknown', params: { have: null, need }, quantity };
  return { id, kind: 'hard', state: have >= need ? 'pass' : 'fail', params: { have, need }, quantity };
}

export interface FacilityCheckInput {
  facility: Facility;
  template: ProgrammeTemplate;
  model: DeliveryModel;
  learners: number;
  kits: number | null;
  kitsAvailabilityUnknown: boolean;
  minEquipmentGrade: number | null;
}

export function facilityChecks(i: FacilityCheckInput): ConstraintCheck[] {
  const { facility: f, template: t, model, learners } = i;
  const checks: ConstraintCheck[] = [];
  checks.push(qty('venue-capacity', f.learnerCapacity, learners));
  checks.push(qty('venue-occupancy', f.totalOccupancy, learners + staffOnSite(t)));
  if (t.computersRequired) checks.push(qty('venue-computers', f.computers, learners));
  if (templateEquipment(t) !== null) {
    const kitCheck = qty('equipment-kits', i.kits, kitsRequired(t, learners));
    if (kitCheck.state === 'pass' && i.kitsAvailabilityUnknown) {
      checks.push({ ...kitCheck, kind: 'operational', state: 'unknown' });
    } else checks.push(kitCheck);
  }
  if (i.minEquipmentGrade !== null) {
    checks.push({ id: 'equipment-age', kind: 'hard', state: i.minEquipmentGrade <= t.minGrade ? 'pass' : 'fail', params: { minGrade: i.minEquipmentGrade } });
  }
  if (model === 'hybrid') {
    if (f.connectivityMbps === null) checks.push({ id: 'connectivity', kind: 'operational', state: 'unknown', params: { need: t.hybridMinMbps, have: null } });
    else checks.push({ id: 'connectivity', kind: 'hard', state: f.connectivityMbps >= t.hybridMinMbps ? 'pass' : 'fail', params: { need: t.hybridMinMbps, have: f.connectivityMbps } });
  }
  const p = fromCheckState(f.permission);
  checks.push({ id: 'venue-permission', kind: 'operational', state: p.state, simulated: p.simulated, params: {} });
  const a = fromCheckState(f.availability);
  checks.push({ id: 'venue-availability', kind: 'operational', state: a.state, simulated: a.simulated, params: {} });
  checks.push({ id: 'supervision', kind: 'hard', state: t.accompanyingStaff >= 2 ? 'pass' : 'fail', params: { staff: t.accompanyingStaff }, simulated: true });
  return checks;
}

/** Largest cohort that satisfies all known quantity constraints at a facility. */
export function maxFeasibleCohort(f: Facility, t: ProgrammeTemplate, kits: number | null): number | null {
  const limits: number[] = [t.plannedCohort];
  const needsKits = templateEquipment(t) !== null && t.learnersPerKit !== null;
  if (f.learnerCapacity === null || f.totalOccupancy === null || (needsKits && kits === null)) return null;
  limits.push(f.learnerCapacity, f.totalOccupancy - staffOnSite(t));
  if (needsKits) limits.push((kits as number) * (t.learnersPerKit as number));
  if (t.computersRequired) {
    if (f.computers === null) return null;
    limits.push(f.computers);
  }
  return Math.max(0, Math.min(...limits));
}
