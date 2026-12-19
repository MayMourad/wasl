import type {
  CommunityId,
  DeliveryModel,
  Expert,
  Facility,
  LabResource,
  LearningRequest,
  PlannerAssumptions,
  ProgrammeTemplate,
} from '../types';
import { assessAccess, type AccessResult } from './accessibility';
import {
  expertChecks,
  facilityChecks,
  kitsAtFacility,
  templateEquipment,
  maxFeasibleCohort,
  type ConstraintCheck,
} from './compatibility';
import { classifyChecks, onlyQuantityFailures, outstandingApprovals, type ApprovalItem, type ModelStatus, type RealStatus } from './constraints';
import {
  buildCostItems,
  computeCes,
  computeDss,
  computeEss,
  summariseCosts,
  type CesResult,
  type CostSummary,
  type EssResult,
} from './economics';

export const ALGORITHM_VERSION = '1.0';
export const DELIVERY_MODELS: readonly DeliveryModel[] = ['centralised', 'local', 'hybrid'];

export interface PlannerContext {
  communityId: CommunityId;
  template: ProgrammeTemplate;
  /** Unserved eligible learners in the demand group (unmet + unknown), deduplicated, single mode. */
  learners: readonly LearningRequest[];
  experts: readonly Expert[];
  facilities: readonly Facility[];
  labResources: readonly LabResource[];
  travelMatrixToCentralMin: Partial<Record<CommunityId, number>>;
  assumptions: PlannerAssumptions;
}

export interface Scenario {
  id: string;
  model: DeliveryModel;
  expertId: string;
  facilityId: string;
  variant: 'original' | 'reduced-cohort' | 'added-alternative';
  label: string | null;
  planned: number;
  travelMin: number | null;
  kitsAvailable: number | null;
  checks: ConstraintCheck[];
  access: AccessResult | null;
  ess: EssResult;
  costs: CostSummary | null;
  ces: CesResult;
  dss: number | null;
  modelStatus: ModelStatus;
  realStatus: RealStatus;
  approvals: ApprovalItem[];
  /** Id of the original scenario this variant was regenerated from. */
  derivedFrom: string | null;
  algorithmVersion: string;
}

export function resolveFacility(f: Facility, a: PlannerAssumptions): Facility {
  const o = a.overrides.facility[f.id];
  return o ? { ...f, ...o } : f;
}

export function resolveExpert(e: Expert, a: PlannerAssumptions): Expert {
  const o = a.overrides.expert[e.id];
  return o ? { ...e, ...o } : e;
}

export function resolveKits(
  facility: Pick<Facility, 'id' | 'kind'>,
  ctx: Pick<PlannerContext, 'labResources' | 'assumptions'> & { template?: ProgrammeTemplate },
): { count: number | null; unknownAvailability: boolean } {
  const facilityId = facility.id;
  // Documented (non-demo) facilities have no recorded inventory: equipment is unknown, never assumed to be zero.
  const base = facility.kind === 'documented-campus' && !ctx.labResources.some((r) => r.facilityId === facilityId)
    ? { count: null, unknownAvailability: true }
    : kitsAtFacility(facilityId, ctx.labResources, (ctx.template && templateEquipment(ctx.template)) || 'robotics-kit');
  if (facilityId in ctx.assumptions.overrides.kits) {
    return { count: ctx.assumptions.overrides.kits[facilityId] ?? null, unknownAvailability: base.unknownAvailability };
  }
  return base;
}

function travelFor(model: DeliveryModel, ctx: PlannerContext): number | null {
  const m = ctx.assumptions.models[model];
  if (m.learnerTravelMin === 'matrix') return ctx.travelMatrixToCentralMin[ctx.communityId] ?? null;
  return m.learnerTravelMin;
}

/** Venues considered for a model: central campuses (anywhere) for centralised; same-community venues otherwise. */
export function candidateVenues(model: DeliveryModel, ctx: PlannerContext): Facility[] {
  return ctx.facilities
    .filter((f) => f.supportsModels.includes(model))
    .filter((f) => (model === 'centralised' ? f.kind === 'central-campus' : f.communityId === ctx.communityId))
    .sort((a, b) => a.id.localeCompare(b.id));
}

function minEquipmentGrade(facilityId: string, resources: readonly LabResource[], equipmentType: LabResource['equipmentType'] | null): number | null {
  if (equipmentType === null) return null;
  const kits = resources.filter((r) => r.facilityId === facilityId && r.equipmentType === equipmentType);
  if (!kits.length) return null;
  return Math.max(...kits.map((k) => k.minGrade));
}

interface BuildArgs {
  id: string;
  model: DeliveryModel;
  expert: Expert;
  facility: Facility;
  planned: number;
  variant: Scenario['variant'];
  derivedFrom: string | null;
  label: string | null;
  addedCostAed: number;
}

function buildScenario(ctx: PlannerContext, b: BuildArgs): Scenario {
  const { template } = ctx;
  const m = ctx.assumptions.models[b.model];
  const policy = ctx.assumptions.scoring;
  const kits = resolveKits(b.facility, ctx);
  const travelMin = travelFor(b.model, ctx);
  const checks: ConstraintCheck[] = [
    ...expertChecks(b.expert, template, b.model, m.slots),
    ...facilityChecks({
      facility: b.facility,
      template,
      model: b.model,
      learners: b.planned,
      kits: kits.count,
      kitsAvailabilityUnknown: kits.unknownAvailability,
      minEquipmentGrade: minEquipmentGrade(b.facility.id, ctx.labResources, templateEquipment(template)),
    }),
  ];

  let access: AccessResult | null = null;
  if (travelMin === null) {
    checks.push({ id: 'reach', kind: 'data', state: 'unknown', params: { reason: 'travel-unknown' } });
  } else {
    access = assessAccess(ctx.learners, {
      model: b.model,
      travelMin,
      transportProvided: m.transportProvided,
      slots: m.slots,
      venueStepFree: b.facility.stepFreeAccess,
      capacity: Math.min(b.planned, b.facility.learnerCapacity ?? b.planned),
      minGrade: template.minGrade,
      maxGrade: template.maxGrade,
    });
    checks.push({ id: 'reach', kind: 'hard', state: access.reachable > 0 ? 'pass' : 'fail', params: { reachable: access.reachable, target: access.target } });
  }

  const ess = computeEss(m.rubric);
  const threshold = policy.essThreshold;
  if (ess.value === null) checks.push({ id: 'ess-threshold', kind: 'data', state: 'unknown', params: { threshold } });
  else checks.push({ id: 'ess-threshold', kind: 'hard', state: ess.value >= threshold ? 'pass' : 'fail', params: { ess: ess.value, threshold } });

  const items = buildCostItems(m, template, b.planned, b.expert.hourlyRateAed, b.addedCostAed);
  const reachable = access?.reachable ?? 0;
  const costs = summariseCosts(items, m.confirmedSponsorshipAed, b.planned, reachable);
  checks.push({ id: 'cost-data', kind: 'data', state: costs.gross === null ? 'unknown' : 'pass', params: { missing: costs.missing.join(',') } });

  const costForScore = policy.costBasis === 'net' ? costs.net : costs.gross;
  const ces = computeCes(costForScore, reachable, policy.costReferenceAed);
  const aci = access?.aciLower ?? null;
  const dss = aci !== null && ess.value !== null && ces.value !== null ? computeDss(aci, ess.value, ces.value, policy.weights) : null;

  let modelStatus = classifyChecks(checks);
  // Reach uncertainty (unknown learner attributes) cannot yield a definitive "feasible" status.
  if (modelStatus === 'feasible' && access && access.unknown > 0) modelStatus = 'conditional';

  return {
    id: b.id,
    model: b.model,
    expertId: b.expert.id,
    facilityId: b.facility.id,
    variant: b.variant,
    label: b.label,
    planned: b.planned,
    travelMin,
    kitsAvailable: kits.count,
    checks,
    access,
    ess,
    costs,
    ces,
    dss,
    modelStatus,
    realStatus: 'not-approved-pending-confirmation',
    approvals: outstandingApprovals(checks, b.model === 'centralised' && (m.learnerTransportAed ?? 0) > 0),
    derivedFrom: b.derivedFrom,
    algorithmVersion: ALGORITHM_VERSION,
  };
}

const MODEL_CODE: Record<DeliveryModel, string> = { centralised: 'C', local: 'L', hybrid: 'H' };

/**
 * Deterministic enumeration of programme–expert–venue–equipment–transport combinations for
 * centralised, local and hybrid delivery. Quantity shortfalls regenerate a smaller valid cohort
 * (labelled variant) when it still meets the template minimum.
 */
export function generateScenarios(ctx: PlannerContext): Scenario[] {
  const out: Scenario[] = [];
  const target = ctx.learners.length;
  if (target === 0) return out;
  const planned = Math.min(ctx.template.plannedCohort, target);
  const experts = ctx.experts.map((e) => resolveExpert(e, ctx.assumptions)).sort((a, b) => a.id.localeCompare(b.id));
  for (const model of DELIVERY_MODELS) {
    const venues = candidateVenues(model, ctx).map((f) => resolveFacility(f, ctx.assumptions));
    for (const facility of venues) {
      for (const expert of experts) {
        const id = `SCN-${MODEL_CODE[model]}-${expert.id}-${facility.id}`;
        const s = buildScenario(ctx, { id, model, expert, facility, planned, variant: 'original', derivedFrom: null, label: null, addedCostAed: 0 });
        out.push(s);
        if (s.modelStatus === 'infeasible' && onlyQuantityFailures(s.checks)) {
          const kits = resolveKits(facility, ctx).count;
          const n = maxFeasibleCohort(facility, ctx.template, kits);
          if (n !== null && n >= ctx.template.minimumCohort && n < planned) {
            out.push(
              buildScenario(ctx, { id: `${id}-R${n}`, model, expert, facility, planned: n, variant: 'reduced-cohort', derivedFrom: id, label: null, addedCostAed: 0 }),
            );
          }
        }
      }
    }
  }
  for (const x of ctx.assumptions.extraCandidates) {
    const base = out.find((s) => s.model === x.model && s.variant === 'original' && s.modelStatus !== 'infeasible');
    if (!base) continue;
    const expert = experts.find((e) => e.id === base.expertId);
    const facility = ctx.facilities.find((f) => f.id === base.facilityId);
    if (!expert || !facility) continue;
    out.push(
      buildScenario(ctx, {
        id: x.id,
        model: x.model,
        expert,
        facility: resolveFacility(facility, ctx.assumptions),
        planned: base.planned,
        variant: 'added-alternative',
        derivedFrom: base.id,
        label: x.label,
        addedCostAed: x.addedCostAed,
      }),
    );
  }
  return out;
}
