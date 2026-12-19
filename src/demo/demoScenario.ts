import { dataset } from '../data';
import type { CommunityId, LearningRequest, PlannerAssumptions } from '../types';

/**
 * Guided-demo helpers. Everything here produces ordinary inputs for the real engine:
 * a learning request (validated and dispatched like any form submission) or a change to
 * planner assumptions. No result is hard-coded; the demo page reads the engine's output.
 */

export const DEMO_COMMUNITY: CommunityId = 'MZ';
export const DEMO_TOPIC = 'TOP-AIR';

export function sampleRequest(learnerId: string, now = new Date()): LearningRequest {
  return {
    id: `REQ-DEMO-${now.getTime().toString(36).toUpperCase()}`,
    learnerId,
    communityId: DEMO_COMMUNITY,
    grade: 10,
    topicId: DEMO_TOPIC,
    templateId: dataset.templates.find((tp) => tp.topicId === DEMO_TOPIC)?.id ?? null,
    barriers: ['distance', 'transport'],
    preferredFormats: ['in-person', 'hybrid'],
    maxTravelMin: 30,
    hasTransport: false,
    availability: ['weekday-pm'],
    needsStepFreeAccess: false,
    maxFeeAed: null,
    travelToProvisionMin: dataset.provisionProxyMin[DEMO_COMMUNITY] ?? null,
    createdAt: now.toISOString(),
    mode: 'synthetic',
    state: 'active',
    origin: 'simulated',
    demoSession: true,
  };
}

export type DemoConstraintId = 'no-kits-hybrid' | 'longer-hybrid-travel' | 'expert-unavailable' | 'free-transport';

export const DEMO_CONSTRAINTS: { id: DemoConstraintId; apply: (a: PlannerAssumptions) => void }[] = [
  {
    // Robotics kits at the hybrid venue (demo STEM lab) become unavailable.
    id: 'no-kits-hybrid',
    apply: (a) => {
      a.overrides.kits['DEMO-F03'] = 0;
    },
  },
  {
    // Learners would need 60 minutes each way to reach the hybrid venue.
    id: 'longer-hybrid-travel',
    apply: (a) => {
      a.models.hybrid.learnerTravelMin = 60;
    },
  },
  {
    // The lead demo expert's availability fails the mandatory check.
    id: 'expert-unavailable',
    apply: (a) => {
      a.overrides.expert['DEMO-E01'] = { ...a.overrides.expert['DEMO-E01'], availability: 'failed' };
    },
  },
  {
    // A sponsor-free charter: centralised learner transport costs nothing.
    id: 'free-transport',
    apply: (a) => {
      a.models.centralised.learnerTransportAed = 0;
    },
  },
];

export function withConstraint(base: PlannerAssumptions, id: DemoConstraintId): PlannerAssumptions {
  const next = structuredClone(base);
  DEMO_CONSTRAINTS.find((c) => c.id === id)!.apply(next);
  return next;
}
