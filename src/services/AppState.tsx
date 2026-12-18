import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, type ReactNode } from 'react';
import { dataset, defaultAssumptions } from '../data';
import {
  buildPlannerContext,
  runDemandIntelligence,
  runPlanner,
  validateAssumptions,
  type DemandIntelligence,
  type PlannerRun,
  type ValidationIssue,
} from '../intelligence';
import { LocalStorageDemoRepository, initialState, type DemoState, type DemoStateRepository } from '../repositories/DemoStateRepository';
import type { CommunityId, DatasetMode, LearningRequest, PlannerAssumptions, Role } from '../types';

export type MyRequest = LearningRequest & { superseded: boolean; withdrawn: boolean };

type Action =
  | { type: 'role'; role: Role }
  | { type: 'lang'; lang: 'en' | 'ar' }
  | { type: 'mode'; mode: DatasetMode }
  | { type: 'submit'; request: LearningRequest }
  | { type: 'withdraw'; requestId: string }
  | { type: 'assumptions'; assumptions: PlannerAssumptions }
  | { type: 'reset-assumptions' }
  | { type: 'community'; communityId: CommunityId }
  | { type: 'reset-demo' };

function reducer(state: DemoState, a: Action): DemoState {
  switch (a.type) {
    case 'role':
      return { ...state, role: a.role };
    case 'lang':
      return { ...state, lang: a.lang };
    case 'mode':
      return { ...state, datasetMode: a.mode };
    case 'submit':
      return { ...state, userRequests: [...state.userRequests, a.request] };
    case 'withdraw': {
      const target = state.userRequests.find((r) => r.id === a.requestId);
      if (!target) return state;
      const withdrawal: LearningRequest = { ...target, id: `${target.id}-W`, state: 'withdrawn', createdAt: new Date().toISOString() };
      return { ...state, userRequests: [...state.userRequests, withdrawal] };
    }
    case 'assumptions':
      return { ...state, assumptions: a.assumptions };
    case 'reset-assumptions':
      return { ...state, assumptions: defaultAssumptions() };
    case 'community':
      return { ...state, selectedCommunity: a.communityId };
    case 'reset-demo': {
      // Clears demo changes only; keeps language and the anonymous id. Reference data is untouched.
      const fresh = initialState();
      return { ...fresh, lang: state.lang, learnerId: state.learnerId, role: state.role };
    }
  }
}

interface AppStateValue {
  state: DemoState;
  recovered: boolean;
  dispatch: (a: Action) => void;
  /** All requests visible to the engine: bundled seed + this browser's demo submissions. */
  allRequests: LearningRequest[];
  demand: DemandIntelligence;
  planner: PlannerRun | null;
  plannerIssues: ValidationIssue[];
  plannerError: string | null;
  myRequests: MyRequest[];
  resetDemo: () => void;
}

const Ctx = createContext<AppStateValue | null>(null);

export function AppStateProvider({ children, repository }: { children: ReactNode; repository?: DemoStateRepository }) {
  const repo = useRef<DemoStateRepository>(repository ?? new LocalStorageDemoRepository());
  const loaded = useMemo(() => repo.current.load(), []);
  const [state, dispatch] = useReducer(reducer, loaded.state);

  useEffect(() => {
    repo.current.save(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
  }, [state.lang]);

  const allRequests = useMemo(() => [...dataset.seedRequests, ...state.userRequests], [state.userRequests]);
  const demand = useMemo(() => runDemandIntelligence(dataset, allRequests, state.datasetMode), [allRequests, state.datasetMode]);

  const lastValid = useRef<PlannerAssumptions>(state.assumptions);
  const plannerIssues = useMemo(() => validateAssumptions(state.assumptions), [state.assumptions]);
  const { planner, plannerError } = useMemo(() => {
    const assumptions = plannerIssues.length ? lastValid.current : state.assumptions;
    if (!plannerIssues.length) lastValid.current = state.assumptions;
    try {
      const ctx = buildPlannerContext(dataset, demand, state.selectedCommunity, 'TOP-AIR', assumptions);
      return { planner: ctx ? runPlanner(ctx) : null, plannerError: null };
    } catch (e) {
      return { planner: null, plannerError: e instanceof Error ? e.message : String(e) };
    }
  }, [demand, state.selectedCommunity, state.assumptions, plannerIssues]);

  const myRequests = useMemo(() => {
    const mine = state.userRequests.filter((r) => r.learnerId === state.learnerId);
    const latest = new Map<string, LearningRequest>();
    for (const r of mine) latest.set(`${r.learnerId}|${r.topicId}|${r.mode}`, r);
    return mine
      .filter((r) => r.state === 'active')
      .map((r) => {
        const last = latest.get(`${r.learnerId}|${r.topicId}|${r.mode}`);
        return { ...r, superseded: last?.id !== r.id, withdrawn: last?.state === 'withdrawn' };
      });
  }, [state.userRequests, state.learnerId]);

  const resetDemo = useCallback(() => {
    repo.current.clear();
    dispatch({ type: 'reset-demo' });
  }, []);

  const value: AppStateValue = {
    state,
    recovered: loaded.recovered,
    dispatch,
    allRequests,
    demand,
    planner,
    plannerIssues,
    plannerError,
    myRequests,
    resetDemo,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppState(): AppStateValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAppState must be used inside AppStateProvider');
  return v;
}

export type { Action };
