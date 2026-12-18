import type { CommunityId, DatasetMode, LearningRequest, PlannerAssumptions, Role } from '../types';
import { SCHEMA_VERSION } from '../types';
import { defaultAssumptions } from '../data';
import { validateAssumptions, validateRequest } from '../intelligence/validation';
import { dataset } from '../data';

/**
 * Anonymous demonstration state. Holds ONLY demo changes — reference datasets are bundled,
 * read-only and never written to storage, so a reset cannot delete them.
 * No real personal information is stored.
 */
export interface DemoState {
  schemaVersion: typeof SCHEMA_VERSION;
  learnerId: string;
  role: Role;
  lang: 'en' | 'ar';
  datasetMode: DatasetMode;
  userRequests: LearningRequest[];
  assumptions: PlannerAssumptions;
  selectedCommunity: CommunityId;
  updatedAt: string;
}

/** Repository abstraction: a production backend can replace this without touching the engine. */
export interface DemoStateRepository {
  load(): { state: DemoState; recovered: boolean };
  save(state: DemoState): void;
  clear(): void;
}

export const STORAGE_KEY = 'wasl.demo.v1';

function randomId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  const buf = new Uint32Array(5);
  globalThis.crypto?.getRandomValues?.(buf);
  for (let i = 0; i < 5; i++) s += chars[(buf[i] ?? Math.floor(Math.random() * 1e9)) % chars.length];
  return `DEMO-YOU-${s}`;
}

export function initialState(): DemoState {
  return {
    schemaVersion: SCHEMA_VERSION,
    learnerId: randomId(),
    role: 'student',
    lang: 'en',
    datasetMode: 'synthetic',
    userRequests: [],
    assumptions: defaultAssumptions(),
    selectedCommunity: 'MZ',
    updatedAt: new Date().toISOString(),
  };
}

const ROLES: Role[] = ['student', 'coordinator', 'provider', 'expert', 'decision-maker', 'admin'];

/** Validate persisted state; returns null if the shape is unusable. Invalid requests are dropped. */
export function parseState(raw: unknown): DemoState | null {
  if (!raw || typeof raw !== 'object') return null;
  const s = raw as Partial<DemoState>;
  if (s.schemaVersion !== SCHEMA_VERSION) return null;
  if (typeof s.learnerId !== 'string' || !s.learnerId.startsWith('DEMO-')) return null;
  const base = initialState();
  const topicIds = dataset.topics.map((t) => t.id);
  const requests = Array.isArray(s.userRequests)
    ? s.userRequests.filter((r) => r && validateRequest(r, topicIds).length === 0 && r.mode === 'synthetic' && r.origin === 'simulated')
    : [];
  let assumptions = base.assumptions;
  if (s.assumptions && typeof s.assumptions === 'object') {
    try {
      const candidate = { ...base.assumptions, ...s.assumptions } as PlannerAssumptions;
      if (candidate.models && candidate.scoring && candidate.overrides && validateAssumptions(candidate).length === 0) assumptions = candidate;
    } catch {
      /* fall back to defaults */
    }
  }
  return {
    schemaVersion: SCHEMA_VERSION,
    learnerId: s.learnerId,
    role: ROLES.includes(s.role as Role) ? (s.role as Role) : base.role,
    lang: s.lang === 'ar' ? 'ar' : 'en',
    datasetMode: s.datasetMode === 'reported' ? 'reported' : 'synthetic',
    userRequests: requests,
    assumptions,
    selectedCommunity: dataset.communities.some((c) => c.id === s.selectedCommunity) ? (s.selectedCommunity as CommunityId) : 'MZ',
    updatedAt: typeof s.updatedAt === 'string' ? s.updatedAt : base.updatedAt,
  };
}

export class LocalStorageDemoRepository implements DemoStateRepository {
  private memory: string | null = null;

  private get storage(): Storage | null {
    try {
      return typeof window !== 'undefined' ? window.localStorage : null;
    } catch {
      return null;
    }
  }

  load(): { state: DemoState; recovered: boolean } {
    let text: string | null = null;
    try {
      text = this.storage ? this.storage.getItem(STORAGE_KEY) : this.memory;
    } catch {
      text = this.memory;
    }
    if (!text) return { state: initialState(), recovered: false };
    try {
      const parsed = parseState(JSON.parse(text));
      if (parsed) return { state: parsed, recovered: false };
    } catch {
      /* corrupt JSON */
    }
    this.clear();
    return { state: initialState(), recovered: true };
  }

  save(state: DemoState): void {
    const text = JSON.stringify({ ...state, updatedAt: new Date().toISOString() });
    try {
      if (this.storage) this.storage.setItem(STORAGE_KEY, text);
      else this.memory = text;
    } catch {
      this.memory = text;
    }
  }

  clear(): void {
    try {
      this.storage?.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    this.memory = null;
  }
}
