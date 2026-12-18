import type { ModelAssumptions, ProgrammeTemplate, RubricScores } from '../types';
import { EngineValidationError, checkAmount, type ValidationIssue } from './validation';

export type CostKey =
  | 'instructor'
  | 'materials'
  | 'supervision'
  | 'learnerTransport'
  | 'expertTravel'
  | 'facilitySetup'
  | 'localFacilitator'
  | 'digitalSetup'
  | 'other'
  | 'addedAlternative';

export interface CostItem {
  key: CostKey;
  amount: number | null;
  basis: string;
  sourceIds: string[];
}

export interface CostSummary {
  items: CostItem[];
  /** Gross economic cost. null when any component is unknown. */
  gross: number | null;
  sponsorship: number;
  /** Net organiser expenditure = max(0, gross − confirmed sponsorship). */
  net: number | null;
  perPlanned: number | null;
  perReachable: number | null;
  missing: CostKey[];
}

export function buildCostItems(
  m: ModelAssumptions,
  template: ProgrammeTemplate,
  plannedLearners: number,
  expertHourlyRate: number | null,
  addedCostAed = 0,
): CostItem[] {
  const items: CostItem[] = [
    {
      key: 'instructor',
      amount: expertHourlyRate === null ? null : expertHourlyRate * template.billableInstructorHours,
      basis: `${template.billableInstructorHours} h × AED ${expertHourlyRate ?? '?'}`,
      sourceIds: ['EST-01', 'S16'],
    },
    {
      key: 'materials',
      amount: template.materialsPerLearnerAed * plannedLearners,
      basis: `${plannedLearners} × AED ${template.materialsPerLearnerAed}`,
      sourceIds: ['EST-01'],
    },
    { key: 'supervision', amount: m.supervisionAed, basis: `${template.accompanyingStaff} accompanying staff`, sourceIds: ['EST-01'] },
    { key: 'learnerTransport', amount: m.learnerTransportAed, basis: 'Charter route assumption', sourceIds: ['EST-01', 'S15'] },
    { key: 'expertTravel', amount: m.expertTravelAed, basis: 'Expert travel assumption', sourceIds: ['EST-01'] },
    { key: 'facilitySetup', amount: m.facilitySetupAed, basis: 'Local setup assumption', sourceIds: ['EST-01'] },
    { key: 'localFacilitator', amount: m.localFacilitatorAed, basis: 'Local facilitator assumption', sourceIds: ['EST-01'] },
    { key: 'digitalSetup', amount: m.digitalSetupAed, basis: 'Digital setup assumption', sourceIds: ['EST-01'] },
    { key: 'other', amount: m.otherAed, basis: 'Other costs', sourceIds: ['EST-01'] },
  ];
  if (addedCostAed > 0) items.push({ key: 'addedAlternative', amount: addedCostAed, basis: 'User-added test alternative', sourceIds: [] });
  return items;
}

export function validateCostItems(items: readonly CostItem[], sponsorship: number): void {
  const issues: ValidationIssue[] = [];
  for (const i of items) checkAmount(`cost.${i.key}`, i.amount, issues);
  checkAmount('cost.sponsorship', sponsorship, issues, false);
  if (issues.length) throw new EngineValidationError(issues);
}

/** Sum the cost items into gross and net. Throws on negative or non-finite values. */
export function summariseCosts(items: readonly CostItem[], sponsorship: number, planned: number, reachable: number): CostSummary {
  validateCostItems(items, sponsorship);
  const missing = items.filter((i) => i.amount === null).map((i) => i.key);
  const gross = missing.length ? null : items.reduce((s, i) => s + (i.amount as number), 0);
  const net = gross === null ? null : Math.max(0, gross - sponsorship);
  return {
    items: [...items],
    gross,
    sponsorship,
    net,
    perPlanned: gross === null || planned <= 0 ? null : gross / planned,
    perReachable: gross === null || reachable <= 0 ? null : gross / reachable,
    missing,
  };
}

export interface CesResult {
  value: number | null;
  reason: 'ok' | 'zero-cost' | 'zero-reach' | 'cost-unknown';
}

/**
 * CES = 100 × min(reference / (C / R), 1). C = 0 and R > 0 → 100. R = 0 → rejected (null), never divides by zero.
 */
export function computeCes(cost: number | null, reachable: number, referenceAed: number): CesResult {
  if (reachable <= 0) return { value: null, reason: 'zero-reach' };
  if (cost === null) return { value: null, reason: 'cost-unknown' };
  if (cost === 0) return { value: 100, reason: 'zero-cost' };
  const perReach = cost / reachable;
  return { value: 100 * Math.min(referenceAed / perReach, 1), reason: 'ok' };
}

export interface EssResult {
  value: number | null;
  points: number | null;
  reason: 'ok' | 'rubric-incomplete';
}

/** ESS = 100 × total rubric points / 20 (four criteria scored 0–5). Unknown quality cannot be assumed. */
export function computeEss(rubric: RubricScores): EssResult {
  if (rubric.some((s) => s === null)) return { value: null, points: null, reason: 'rubric-incomplete' };
  const points = (rubric as number[]).reduce((a, b) => a + b, 0);
  return { value: (100 * points) / 20, points, reason: 'ok' };
}

/** DSS = wA × ACI + wE × ESS + wC × CES, with weights normalised to sum to 1. */
export function computeDss(aci: number, ess: number, ces: number, weights: { accessibility: number; suitability: number; cost: number }): number {
  const sum = weights.accessibility + weights.suitability + weights.cost;
  return (weights.accessibility * aci + weights.suitability * ess + weights.cost * ces) / sum;
}

/** Relative gross reduction versus a baseline cost: (base − cost) / base × 100. */
export function costReductionPct(base: number | null, cost: number | null): number | null {
  if (base === null || cost === null || base <= 0) return null;
  return (100 * (base - cost)) / base;
}

/**
 * Break-even charter cost: the learner-transport cost at which centralised gross cost equals a comparator.
 * sharedCost = centralised gross excluding learner transport.
 */
export function breakEvenTransport(centralisedSharedCost: number, comparatorGross: number): number {
  return Math.max(0, comparatorGross - centralisedSharedCost);
}

/** Linear scale projection: cost of delivering `workshops` identical workshops. */
export function linearProjection(grossPerWorkshop: number | null, workshops: number): number | null {
  return grossPerWorkshop === null ? null : grossPerWorkshop * workshops;
}
