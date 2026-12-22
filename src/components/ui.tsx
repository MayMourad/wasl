import { useState, type ReactNode } from 'react';
import { RoomPlate } from '../modules/majlis/RoomPlate';
import { Link } from 'react-router-dom';
import { Info } from 'lucide-react';
import type { CheckState, EvidenceOrigin, Role } from '../types';
import type { ModelStatus } from '../intelligence';
import { useT, type TKey } from '../localisation/i18n';
import { useAppState } from '../services/AppState';
import { sourceById } from '../data';

export function OriginBadge({ origin, compact = false }: { origin: EvidenceOrigin; compact?: boolean }) {
  const { t } = useT();
  return (
    <span className={`badge b-${origin}`} title={`${t('origin.title')}: ${t(`origin.${origin}` as TKey)}`}>
      <span className="dot" aria-hidden="true" />
      {compact ? <span className="visually-hidden">{t('origin.title')}: </span> : null}
      {t(`origin.${origin}` as TKey)}
    </span>
  );
}

export function StatusBadge({ status }: { status: ModelStatus }) {
  const { t } = useT();
  return <span className={`badge s-${status}`}>{t(`planner.status.${status}` as TKey)}</span>;
}

export function CheckBadge({ state }: { state: CheckState }) {
  const { t } = useT();
  const cls = state === 'failed' ? 's-infeasible' : state === 'unknown' ? 's-conditional' : state === 'simulated-confirmed' ? 'b-simulated' : 's-feasible';
  return <span className={`badge ${cls}`}>{t(`common.check.${state}` as TKey)}</span>;
}

export function SourceRefs({ ids }: { ids: string[] }) {
  if (!ids.length) return null;
  return (
    <span className="row" style={{ gap: 4, display: 'inline-flex' }}>
      {ids.map((id) => {
        const s = sourceById(id);
        return (
          <Link key={id} to={`/insights/evidence#${id}`} className="tag plain" title={s?.title ?? id}>
            {id}
          </Link>
        );
      })}
    </span>
  );
}

export function PageHeader({
  eyebrow,
  title,
  lede,
  children,
  index,
  accent,
}: {
  eyebrow?: string;
  title: string;
  lede?: string;
  children?: ReactNode;
  /** Module index shown as a mono numeral (e.g. "01"). */
  index?: string;
  /** Optional trailing phrase rendered in the editorial serif. */
  accent?: string;
}) {
  // The eyebrow stays a prop for call-site compatibility but is no longer rendered:
  // the room plate does the wayfinding, and the header nav already names the module.
  void eyebrow;
  return (
    <header className={`page-head ${index ? 'has-plate' : ''}`}>
      <div className="container head-grid">
        <div className="head-title">
          {index && <RoomPlate index={index} />}
          <h1>
            {title}
            {accent ? (
              <>
                {' '}
                <span className="accent-phrase">{accent}</span>
              </>
            ) : null}
          </h1>
        </div>
        {(lede || children) && (
          <div className="aside">
            {lede && <p className="lede">{lede}</p>}
            {children}
          </div>
        )}
      </div>
    </header>
  );
}

export function Kpi({ value, label, sub }: { value: ReactNode; label: string; sub?: ReactNode }) {
  return (
    <div className="kpi">
      <div className="value">{value}</div>
      <div className="label">{label}</div>
      {sub ? <div className="xs muted">{sub}</div> : null}
    </div>
  );
}

/** Wraps a chart with an accessible, toggleable data table alternative. */
export function ChartWithTable({ title, chart, table, summary }: { title: string; chart: ReactNode; table: ReactNode; summary?: string }) {
  const { t } = useT();
  const [show, setShow] = useState(false);
  return (
    <figure style={{ margin: 0 }}>
      <figcaption className="spread" style={{ marginBlockEnd: 'var(--s-3)' }}>
        <strong>{title}</strong>
        <button type="button" className="btn btn-ghost btn-sm" aria-expanded={show} onClick={() => setShow((s) => !s)}>
          {show ? t('common.hideTable') : t('common.showTable')}
        </button>
      </figcaption>
      <div aria-hidden={show ? true : undefined} role="img" aria-label={summary ?? title}>
        {chart}
      </div>
      {show ? <div style={{ marginBlockStart: 'var(--s-4)' }}>{table}</div> : <div className="visually-hidden">{table}</div>}
    </figure>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>;
}

const INSTITUTIONAL: Role[] = ['coordinator', 'provider', 'decision-maker', 'admin', 'expert'];

/** Transparent role notice — explicitly not access control. */
export function RoleNotice({ allowed = INSTITUTIONAL }: { allowed?: Role[] }) {
  const { state, dispatch } = useAppState();
  const { t } = useT();
  if (allowed.includes(state.role)) return null;
  return (
    <div className="container" style={{ marginBlockStart: 'var(--s-4)' }}>
      <div className="callout accent row" role="note">
        <Info size={16} aria-hidden="true" />
        <span>{t('notice.roleView', { role: t(`role.${state.role}` as TKey) })}</span>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => dispatch({ type: 'role', role: 'decision-maker' })}>
          {t('notice.switchRole')}
        </button>
      </div>
    </div>
  );
}

export function Meter({ value, max = 100, tone = 'ink', label }: { value: number | null; max?: number; tone?: 'ink' | 'olive' | 'terra' | 'sand'; label: string }) {
  const pct = value === null ? 0 : Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="bar-track" role="meter" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value ?? undefined} aria-label={label}>
      <div className={`bar-fill ${tone === 'ink' ? '' : tone}`} style={{ width: `${pct}%` }} />
    </div>
  );
}
