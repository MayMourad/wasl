/**
 * Reference dataset loader. Datasets are versioned JSON, separated by evidence class:
 *   reference/  — published or reported context (communities, research figures)
 *   estimated/  — modelled assumptions (cost model, travel matrix, policy)
 *   simulated/  — synthetic demonstration records (requests, resources)
 *   evidence/   — source register and field-level provenance
 * The loader validates on import; reference data is never written to browser storage.
 */
import communitiesJson from './reference/communities.json';
import figuresJson from './reference/research-figures.json';
import planningJson from './estimated/planning-model.json';
import requestsJson from './simulated/requests.json';
import resourcesJson from './simulated/resources.json';
import sourcesJson from './evidence/sources.json';
import fieldEvidenceJson from './evidence/field-evidence.json';
import type {
  CatalogueCoverage,
  Community,
  CommunityId,
  EquityPolicy,
  EvidenceSource,
  Expert,
  Facility,
  FieldEvidence,
  LabResource,
  LearningRequest,
  ModelAssumptions,
  Opportunity,
  Organisation,
  PlannerAssumptions,
  ProgrammeTemplate,
  ResearchFigure,
  ScoringPolicy,
  Topic,
  DeliveryModel,
} from '../types';

export interface ReferenceDataset {
  communities: Community[];
  topics: Topic[];
  figures: ResearchFigure[];
  seedRequests: LearningRequest[];
  templates: ProgrammeTemplate[];
  organisations: Organisation[];
  experts: Expert[];
  facilities: Facility[];
  labResources: LabResource[];
  opportunities: Opportunity[];
  coverage: CatalogueCoverage[];
  sources: EvidenceSource[];
  fieldEvidence: FieldEvidence[];
  travelMatrixToCentralMin: Partial<Record<CommunityId, number>>;
  provisionProxyMin: Partial<Record<CommunityId, number>>;
  defaultModels: Record<DeliveryModel, ModelAssumptions>;
  defaultScoring: ScoringPolicy;
  equityPolicy: EquityPolicy;
  algorithmVersion: string;
}

export const dataset: ReferenceDataset = Object.freeze({
  communities: communitiesJson.communities as Community[],
  topics: communitiesJson.topics as Topic[],
  figures: figuresJson.figures as ResearchFigure[],
  seedRequests: requestsJson.records as LearningRequest[],
  templates: resourcesJson.templates as ProgrammeTemplate[],
  organisations: resourcesJson.organisations as Organisation[],
  experts: resourcesJson.experts as unknown as Expert[],
  facilities: resourcesJson.facilities as Facility[],
  labResources: resourcesJson.labResources as LabResource[],
  opportunities: resourcesJson.opportunities as Opportunity[],
  coverage: resourcesJson.coverage as CatalogueCoverage[],
  sources: sourcesJson.sources as EvidenceSource[],
  fieldEvidence: fieldEvidenceJson.fields as FieldEvidence[],
  travelMatrixToCentralMin: planningJson.travelMatrixToCentralMin as Partial<Record<CommunityId, number>>,
  provisionProxyMin: planningJson.provisionProxyMin as Partial<Record<CommunityId, number>>,
  defaultModels: planningJson.models as unknown as Record<DeliveryModel, ModelAssumptions>,
  defaultScoring: planningJson.scoring as ScoringPolicy,
  equityPolicy: planningJson.equity as EquityPolicy,
  algorithmVersion: planningJson.algorithmVersion,
});

export function defaultAssumptions(): PlannerAssumptions {
  return {
    models: structuredClone(dataset.defaultModels),
    scoring: structuredClone(dataset.defaultScoring),
    overrides: { facility: {}, kits: {}, expert: {} },
    extraCandidates: [],
  };
}

export const REFERENCE_GROUP = { communityId: 'MZ' as CommunityId, topicId: 'TOP-AIR', templateId: 'PRG-AIR-001' };

export function sourceById(id: string): EvidenceSource | undefined {
  return dataset.sources.find((s) => s.id === id);
}

export function communityName(id: CommunityId | null, lang: 'en' | 'ar'): string {
  if (!id) return lang === 'ar' ? 'خارج الظفرة' : 'Outside Al Dhafra';
  const c = dataset.communities.find((x) => x.id === id);
  return c ? (lang === 'ar' ? c.nameAr : c.nameEn) : id;
}

export function topicName(id: string, lang: 'en' | 'ar'): string {
  const t = dataset.topics.find((x) => x.id === id);
  return t ? (lang === 'ar' ? t.nameAr : t.nameEn) : id;
}
