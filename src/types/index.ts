/**
 * WASL domain types — schemaVersion 1.
 * Unknown values are represented as `null`, never as zero.
 */

export const SCHEMA_VERSION = 1 as const;

/** Field-level evidence classification (report p.13). */
export type EvidenceOrigin = 'verified' | 'reported' | 'estimated' | 'simulated' | 'unverified';

/** Dataset modes are never pooled silently (ENG-18 / QA-17). */
export type DatasetMode = 'synthetic' | 'reported';

export type CommunityId = 'MZ' | 'LIW' | 'GHY' | 'DHN' | 'MRF' | 'SIL' | 'DLM';

export type Slot = 'weekday-pm' | 'school-day' | 'weekend' | 'evening';

export type DeliveryFormat = 'in-person' | 'remote' | 'hybrid';

export type DeliveryModel = 'centralised' | 'local' | 'hybrid';

export type Barrier =
  | 'distance'
  | 'transport'
  | 'schedule'
  | 'cost'
  | 'information'
  | 'accessibility'
  | 'connectivity';

export type Role = 'student' | 'coordinator' | 'provider' | 'expert' | 'decision-maker' | 'admin';

export interface Community {
  id: CommunityId;
  nameEn: string;
  nameAr: string;
  /** Approximate town-centre coordinates; nullable when not documented. */
  lat: number | null;
  lon: number | null;
  coordinateOrigin: EvidenceOrigin;
  sourceIds: string[];
}

export interface Topic {
  id: string;
  nameEn: string;
  nameAr: string;
  parentId: string | null;
  aliases: string[];
}

export interface LearningRequest {
  /** Stable request id */
  id: string;
  /** Anonymous learner identifier, e.g. DEMO-L001 */
  learnerId: string;
  communityId: CommunityId;
  grade: number;
  topicId: string;
  templateId: string | null;
  barriers: Barrier[];
  preferredFormats: DeliveryFormat[];
  /** Maximum acceptable one-way travel (minutes). null = unknown. */
  maxTravelMin: number | null;
  /** Whether the learner has independent transport to a local venue. null = unknown. */
  hasTransport: boolean | null;
  /** Available time slots. null = unknown. */
  availability: Slot[] | null;
  needsStepFreeAccess: boolean;
  /** Maximum affordable fee in AED. null = unknown. */
  maxFeeAed: number | null;
  /** Modelled one-way travel to current suitable provision (minutes). null = unknown. */
  travelToProvisionMin: number | null;
  createdAt: string;
  mode: DatasetMode;
  state: 'active' | 'withdrawn';
  origin: EvidenceOrigin;
  /** Whether this was created in the current browser demo session. */
  demoSession?: boolean;
}

export interface Opportunity {
  id: string;
  titleEn: string;
  titleAr: string;
  topicId: string;
  providerId: string | null;
  communityId: CommunityId | null;
  /** Communities whose learners are eligible (e.g. a school-mediated local club). null = open to all. */
  eligibleCommunities: CommunityId[] | null;
  venueLabel: string;
  minGrade: number;
  maxGrade: number;
  formats: DeliveryFormat[];
  slots: Slot[] | null;
  /** Seats currently available. null = unknown */
  seats: number | null;
  feeAed: number | null;
  /** Modelled one-way travel time from each community (minutes). Missing key = unknown */
  travelMinFrom: Partial<Record<CommunityId, number>>;
  stepFreeAccess: boolean | null;
  dates: string | null;
  includedInMatching: boolean;
  status: 'demo' | 'reference-information' | 'historical';
  origin: EvidenceOrigin;
  sourceIds: string[];
  summaryEn: string;
  summaryAr: string;
}

/** Declared catalogue coverage per community/topic for the synthetic fixture. */
export interface CatalogueCoverage {
  communityId: CommunityId;
  topicId: string;
  complete: boolean;
  note: string;
}

export type CheckState = 'confirmed' | 'simulated-confirmed' | 'unknown' | 'failed';

export interface Expert {
  id: string;
  displayName: string;
  orgId: string;
  expertiseTopicIds: string[];
  stages: [number, number];
  formats: DeliveryFormat[];
  qualification: CheckState;
  safeguardingCheck: CheckState;
  availability: CheckState;
  availableSlots: Slot[];
  hourlyRateAed: number | null;
  baseCommunityId: CommunityId | null;
  participation: 'demonstration-only';
  origin: EvidenceOrigin;
  bioEn: string;
  bioAr: string;
}

export interface Organisation {
  id: string;
  nameEn: string;
  nameAr: string;
  type: 'school' | 'university' | 'provider' | 'community-centre' | 'government';
  participation: 'demonstration-only' | 'documented-not-confirmed';
  origin: EvidenceOrigin;
  sourceIds: string[];
}

export interface Facility {
  id: string;
  orgId: string;
  nameEn: string;
  nameAr: string;
  communityId: CommunityId | null;
  /** Coordinates: community centroid unless a documented precise location exists. */
  lat: number | null;
  lon: number | null;
  locationPrecision: 'community-centroid' | 'outside-region-modelled' | 'documented';
  kind: 'central-campus' | 'community-hub' | 'school-lab' | 'documented-campus';
  learnerCapacity: number | null;
  totalOccupancy: number | null;
  computers: number | null;
  stepFreeAccess: boolean | null;
  connectivityMbps: number | null;
  permission: CheckState;
  availability: CheckState;
  existence: EvidenceOrigin;
  supportsModels: DeliveryModel[];
  origin: EvidenceOrigin;
  sourceIds: string[];
  notesEn: string;
}

export interface LabResource {
  id: string;
  nameEn: string;
  nameAr: string;
  category: 'physical' | 'portable' | 'remote' | 'simulation';
  equipmentType: 'robotics-kit' | 'computer' | 'sensor-kit' | 'remote-lab' | 'simulation';
  quantity: number | null;
  facilityId: string | null;
  topicIds: string[];
  minGrade: number;
  safetyNotesEn: string;
  operational: 'demonstration-record' | 'not-integrated' | 'in-browser-simulation';
  availability: CheckState;
  origin: EvidenceOrigin;
}

export interface ProgrammeTemplate {
  id: string;
  titleEn: string;
  titleAr: string;
  topicId: string;
  minGrade: number;
  maxGrade: number;
  plannedCohort: number;
  minimumCohort: number;
  durationHours: number;
  billableInstructorHours: number;
  /** Learners sharing one equipment kit; null = the programme needs no shared kits. */
  learnersPerKit: number | null;
  /** Equipment type the kit requirement refers to (default 'robotics-kit'). */
  equipmentType?: 'robotics-kit' | 'sensor-kit' | null;
  computersRequired: boolean;
  accompanyingStaff: number;
  hybridMinMbps: number;
  materialsPerLearnerAed: number;
  essThreshold: number;
}

export type RubricScores = [number | null, number | null, number | null, number | null];

/** Editable per-model delivery assumptions. */
export interface ModelAssumptions {
  /** One-way learner travel minutes to the venue; 'matrix' = use the modelled travel matrix for the community. */
  learnerTravelMin: number | 'matrix';
  transportProvided: boolean;
  slots: Slot[];
  /** Fixed cost components (AED). null = unknown. */
  supervisionAed: number | null;
  learnerTransportAed: number | null;
  expertTravelAed: number | null;
  facilitySetupAed: number | null;
  localFacilitatorAed: number | null;
  digitalSetupAed: number | null;
  otherAed: number | null;
  confirmedSponsorshipAed: number;
  rubric: RubricScores;
  rubricNotes: [string, string, string, string];
}

export interface ScoringPolicy {
  weights: { accessibility: number; suitability: number; cost: number };
  costReferenceAed: number;
  costBasis: 'gross' | 'net';
  essThreshold: number;
}

export interface EquityPolicy {
  weights: { volume: number; gap: number; travel: number };
  volumeSaturation: number;
  travelSaturationMin: number;
  smallSampleThreshold: number;
}

export interface ResourceOverrides {
  facility: Record<string, Partial<Pick<Facility, 'learnerCapacity' | 'totalOccupancy' | 'permission' | 'availability' | 'connectivityMbps'>>>;
  kits: Record<string, number | null>;
  expert: Record<string, Partial<Pick<Expert, 'availability' | 'safeguardingCheck' | 'hourlyRateAed'>>>;
}

export interface PlannerAssumptions {
  models: Record<DeliveryModel, ModelAssumptions>;
  scoring: ScoringPolicy;
  overrides: ResourceOverrides;
  /** Extra candidate scenarios added by the user (e.g. sensitivity tests). */
  extraCandidates: ExtraCandidate[];
}

export interface ExtraCandidate {
  id: string;
  model: DeliveryModel;
  label: string;
  addedCostAed: number;
}

export interface EvidenceSource {
  id: string;
  title: string;
  publisher: string;
  url: string | null;
  asOf: string | null;
  category:
    | 'official-statistics'
    | 'published-programme'
    | 'market-benchmark'
    | 'derived-estimate'
    | 'reference-geography'
    | 'synthetic-dataset'
    | 'unverified-assumption'
    | 'competition-document'
    | 'design-reference'
    | 'technical-reference'
    | 'comparator';
  origin: EvidenceOrigin;
  usedFor: string;
  limitation: string;
}

export interface FieldEvidence {
  entityType: string;
  entityId: string;
  fieldPath: string;
  sourceId: string | null;
  origin: EvidenceOrigin;
  asOf: string | null;
  assumptions: string;
}

export interface ResearchFigure {
  id: string;
  labelEn: string;
  labelAr: string;
  value: number;
  display: string;
  unitEn: string;
  origin: EvidenceOrigin;
  sourceIds: string[];
  noteEn: string;
}
