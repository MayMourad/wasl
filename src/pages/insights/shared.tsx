import type { ReactNode } from 'react';
import { communityName } from '../../data';
import type { Reason } from '../../intelligence';
import { fmt, useT, type TKey, type TParams } from '../../localisation/i18n';
import { useAppState } from '../../services/AppState';
import type { CommunityId, DatasetMode } from '../../types';

const TWO_DP = new Set(['dss', 'margin', 'aci', 'ess', 'ces', 'perReach', 'lower', 'upper', 'wA', 'wE', 'wC']);
const ZERO_DP = new Set(['gross', 'net', 'sponsorship', 'ref', 'reachable', 'target', 'count', 'planned', 'points', 'unknown']);

/** Render an engine reason (code + params) in the current language. Content comes only from computed outputs. */
export function useReasonText() {
  const { t } = useT();
  return (r: Reason): string => {
    const p: TParams = {};
    for (const [k, v] of Object.entries(r.params)) {
      if (typeof v === 'number') p[k] = TWO_DP.has(k) ? fmt(v, 2) : ZERO_DP.has(k) ? fmt(v) : String(v);
      else p[k] = v;
    }
    for (const k of ['model', 'nextModel'] as const) {
      const v = r.params[k];
      if (typeof v === 'string') p[k] = t(`common.model.${v}` as TKey);
    }
    if (typeof r.params.rule === 'string') p.rule = t(`tie.${r.params.rule}` as TKey);
    return t(`reason.${r.code}` as TKey, p);
  };
}

export function ModeSwitch() {
  const { t } = useT();
  const { state, dispatch } = useAppState();
  const modes: DatasetMode[] = ['synthetic', 'reported'];
  return (
    <fieldset className="stack" style={{ gap: 6, border: 0, padding: 0, margin: 0 }}>
      <legend className="small" style={{ fontWeight: 600 }}>
        {t('insights.modeLabel')}
      </legend>
      <div className="tabs" role="radiogroup" aria-label={t('insights.modeLabel')}>
        {modes.map((m) => (
          <button key={m} type="button" role="radio" aria-checked={state.datasetMode === m} aria-selected={state.datasetMode === m} onClick={() => dispatch({ type: 'mode', mode: m })}>
            {t(`insights.mode.${m}` as TKey)}
          </button>
        ))}
      </div>
      <p className="xs muted">{t('insights.modeNote')}</p>
    </fieldset>
  );
}

/** Demand-group selector for the reference topic (Applied AI & Robotics). */
export function GroupSelect({ id = 'group-select', label }: { id?: string; label?: string }) {
  const { t, lang } = useT();
  const { state, dispatch, demand } = useAppState();
  const groups = demand.groups.filter((g) => g.topicId === 'TOP-AIR');
  const ids = groups.length ? groups.map((g) => g.communityId) : [state.selectedCommunity];
  return (
    <div className="field" style={{ maxWidth: 360 }}>
      <label htmlFor={id}>{label ?? t('planner.group')}</label>
      <select id={id} className="input" value={state.selectedCommunity} onChange={(e) => dispatch({ type: 'community', communityId: e.target.value as CommunityId })}>
        {ids.map((c) => {
          const g = groups.find((x) => x.communityId === c);
          return (
            <option key={c} value={c}>
              {communityName(c, lang)}
              {g ? ` — D ${g.D} · U ${g.U} · X ${g.X}` : ''}
            </option>
          );
        })}
      </select>
    </div>
  );
}

export function Section({ title, children, id }: { title?: string; children: ReactNode; id?: string }) {
  return (
    <section className="block" id={id}>
      <div className="container stack">
        {title && <h2 style={{ fontSize: 'var(--fs-xl)' }}>{title}</h2>}
        {children}
      </div>
    </section>
  );
}
