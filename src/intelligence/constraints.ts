import type { ConstraintCheck } from './compatibility';

/**
 * Model status (report p.12):
 *  - infeasible: any known mandatory failure → excluded from executable options.
 *  - insufficient-evidence: missing score-critical data → no definitive rank.
 *  - conditional: model constraints pass, operational confirmations pending → separate provisional group.
 *  - feasible: all synthetic requirements satisfied — never equal to real approval.
 */
export type ModelStatus = 'feasible' | 'conditional' | 'infeasible' | 'insufficient-evidence';

/** Real-world status is never "approved" in P0: institutions retain approval authority. */
export type RealStatus = 'not-approved-pending-confirmation';

export function classifyChecks(checks: readonly ConstraintCheck[]): ModelStatus {
  if (checks.some((c) => c.state === 'fail')) return 'infeasible';
  if (checks.some((c) => c.state === 'unknown' && c.kind === 'data')) return 'insufficient-evidence';
  if (checks.some((c) => c.state === 'unknown')) return 'conditional';
  return 'feasible';
}

export function failedChecks(checks: readonly ConstraintCheck[]): ConstraintCheck[] {
  return checks.filter((c) => c.state === 'fail');
}

export function unknownChecks(checks: readonly ConstraintCheck[]): ConstraintCheck[] {
  return checks.filter((c) => c.state === 'unknown');
}

/** True when every failure is a resource-quantity shortfall a smaller cohort could resolve. */
export function onlyQuantityFailures(checks: readonly ConstraintCheck[]): boolean {
  const fails = failedChecks(checks);
  return fails.length > 0 && fails.every((c) => c.quantity === true);
}

export type ApprovalId =
  | 'facility-permission'
  | 'facility-availability'
  | 'expert-availability'
  | 'expert-safeguarding'
  | 'expert-qualification'
  | 'cost-quotations'
  | 'parental-consent'
  | 'school-approval'
  | 'transport-safeguarding';

export interface ApprovalItem {
  id: ApprovalId;
  state: 'unknown' | 'simulated-only';
}

/** Outstanding real-world approvals. Simulated confirmations still require real confirmation. */
export function outstandingApprovals(checks: readonly ConstraintCheck[], transportUsed: boolean): ApprovalItem[] {
  const map: Partial<Record<ConstraintCheck['id'], ApprovalId>> = {
    'venue-permission': 'facility-permission',
    'venue-availability': 'facility-availability',
    'expert-availability': 'expert-availability',
    'expert-safeguarding': 'expert-safeguarding',
    'expert-qualification': 'expert-qualification',
  };
  const items: ApprovalItem[] = [];
  for (const c of checks) {
    const id = map[c.id];
    if (!id) continue;
    if (c.state === 'unknown') items.push({ id, state: 'unknown' });
    else if (c.state === 'pass' && c.simulated) items.push({ id, state: 'simulated-only' });
  }
  items.push({ id: 'cost-quotations', state: 'unknown' });
  items.push({ id: 'school-approval', state: 'unknown' });
  items.push({ id: 'parental-consent', state: 'unknown' });
  if (transportUsed) items.push({ id: 'transport-safeguarding', state: 'unknown' });
  return items;
}
