import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CheckList } from '../../components/CheckList';
import { CheckBadge, ChartWithTable, EmptyState, PageHeader, SourceRefs, StatusBadge } from '../../components/ui';
import { communityName, dataset } from '../../data';
import {
  DELIVERY_MODELS,
  SLOTS,
  WEIGHT_PRESETS,
  breakEvenTransport,
  costReductionPct,
  referenceSensitivity,
  resolveExpert,
  resolveFacility,
  resolveKits,
  transportSweep,
  weightSensitivity,
  type RankedScenario,
  type Scenario,
} from '../../intelligence';
import { fmt, useT, type TKey } from '../../localisation/i18n';
import { useAppState } from '../../services/AppState';
import type { CheckState, DeliveryModel, ModelAssumptions, PlannerAssumptions } from '../../types';
import { GroupSelect, Section, useReasonText } from './shared';

type CostField = 'supervisionAed' | 'learnerTransportAed' | 'expertTravelAed' | 'facilitySetupAed' | 'localFacilitatorAed' | 'digitalSetupAed' | 'otherAed';
const COST_FIELDS: CostField[] = ['supervisionAed', 'learnerTransportAed', 'expertTravelAed', 'facilitySetupAed', 'localFacilitatorAed', 'digitalSetupAed', 'otherAed'];
const CHECK_STATES: CheckState[] = ['confirmed', 'simulated-confirmed', 'unknown', 'failed'];
const TABS = ['costs', 'access', 'quality', 'resources', 'policy'] as const;
type Tab = (typeof TABS)[number];
const MODEL_COLOURS: Record<DeliveryModel, string> = { centralised: '#C9A778', local: '#626B46', hybrid: '#965341' };

/** Numeric input that only commits valid, non-negative values. Optional "unknown" toggle maps to null. */
function NumField({
  id,
  label,
  value,
  onCommit,
  allowUnknown = false,
  step = 1,
  max,
}: {
  id: string;
  label: string;
  value: number | null;
  onCommit: (v: number | null) => void;
  allowUnknown?: boolean;
  step?: number;
  max?: number;
}) {
  const { t } = useT();
  const [text, setText] = useState(value === null ? '' : String(value));
  const [error, setError] = useState(false);
  useEffect(() => {
    setText(value === null ? '' : String(value));
    setError(false);
  }, [value]);
  const unknown = value === null;
  return (
    <div className="field">
      <label htmlFor={id} className="small">
        {label}
      </label>
      <div className="row" style={{ gap: 6, flexWrap: 'nowrap' }}>
        <input
          id={id}
          className="input input-sm mono"
          inputMode="decimal"
          type="number"
          min={0}
          max={max}
          step={step}
          value={text}
          disabled={unknown && allowUnknown}
          aria-invalid={error}
          aria-describedby={error ? `${id}-err` : undefined}
          onChange={(e) => {
            const v = e.target.value;
            setText(v);
            const n = Number(v);
            const ok = v.trim() !== '' && Number.isFinite(n) && n >= 0 && (max === undefined || n <= max);
            setError(!ok);
            if (ok) onCommit(n);
          }}
        />
        {allowUnknown && (
          <label className="row xs" style={{ gap: 4, whiteSpace: 'nowrap' }}>
            <input type="checkbox" checked={unknown} onChange={(e) => onCommit(e.target.checked ? null : 0)} />
            {t('planner.cost.unknownToggle')}
          </label>
        )}
      </div>
      {error && (
        <span id={`${id}-err`} className="error-text xs">
          {t('planner.numError')}
        </span>
      )}
    </div>
  );
}

function CheckSelect({ id, label, value, onChange }: { id: string; label: string; value: CheckState; onChange: (v: CheckState) => void }) {
  const { t } = useT();
  return (
    <div className="field">
      <label htmlFor={id} className="small">
        {label}
      </label>
      <select id={id} className="input input-sm" value={value} onChange={(e) => onChange(e.target.value as CheckState)}>
        {CHECK_STATES.map((s) => (
          <option key={s} value={s}>
            {t(`common.check.${s}` as TKey)}
          </option>
        ))}
      </select>
    </div>
  );
}

function names(s: Scenario, lang: 'en' | 'ar') {
  const e = dataset.experts.find((x) => x.id === s.expertId);
  const f = dataset.facilities.find((x) => x.id === s.facilityId);
  return { expert: e?.displayName ?? s.expertId, venue: f ? (lang === 'ar' ? f.nameAr : f.nameEn) : s.facilityId };
}

export default function PlannerPage() {
  const { t, lang } = useT();
  const { planner, plannerIssues, plannerError, state, dispatch } = useAppState();
  const reasonText = useReasonText();
  const [tab, setTab] = useState<Tab>('costs');
  const a = state.assumptions;
  const set = (fn: (d: PlannerAssumptions) => void) => {
    const d = structuredClone(a);
    fn(d);
    dispatch({ type: 'assumptions', assumptions: d });
  };
  const setModel = (m: DeliveryModel, fn: (d: ModelAssumptions) => void) => set((d) => fn(d.models[m]));

  const sens = useMemo(() => {
    if (!planner || planner.context.learners.length === 0) return null;
    try {
      return {
        weights: weightSensitivity(planner.context),
        sweep: transportSweep(planner.context, [0, 500, 1000, 1500, 2000, 2500, 3000]),
        reference: referenceSensitivity(planner.context, [40, 50, 65, 80, 100]),
      };
    } catch {
      return null;
    }
  }, [planner]);

  const header = (
    <PageHeader index="05" eyebrow="WASL Insights" title={t('planner.title')} lede={t('planner.lede')}>
      <nav className="steps-nav row small" aria-label={t('planner.title')}>
        {(['group', 'compare', 'assumptions', 'explanation', 'sensitivity'] as const).map((s, i) => (
          <a key={s} href={`#step-${s}`}>
            {t(`planner.step${i + 1}` as TKey)}
          </a>
        ))}
      </nav>
    </PageHeader>
  );

  if (plannerError) {
    return (
      <>
        {header}
        <Section>
          <p className="callout" role="alert">
            {plannerError}
          </p>
          <button type="button" className="btn btn-secondary" onClick={() => dispatch({ type: 'reset-assumptions' })}>
            {t('planner.resetAll')}
          </button>
        </Section>
      </>
    );
  }

  const ranking = planner?.ranking;
  const target = planner?.context.learners.length ?? 0;
  const tpl = dataset.templates[0]!;
  const chosen = ranking ? (ranking.recommended ?? ranking.provisional) : null;
  const best = ranking?.bestByModel;
  const centralGross = best?.centralised?.scenario.costs?.gross ?? null;

  // Break-even charter cost (centralised gross = comparator gross)
  const cs = best?.centralised?.scenario.costs;
  const lt = cs?.items.find((i) => i.key === 'learnerTransport')?.amount ?? null;
  const shared = cs?.gross != null && lt !== null ? cs.gross - lt : null;
  const be = (m: DeliveryModel) => {
    const g = best?.[m]?.scenario.costs?.gross ?? null;
    return shared === null || g === null ? null : breakEvenTransport(shared, g);
  };

  const venueIds = Array.from(new Set(planner?.scenarios.map((s) => s.facilityId) ?? []));
  const expertIds = Array.from(new Set(planner?.scenarios.map((s) => s.expertId) ?? []));
  const ctxRes = { labResources: dataset.labResources, assumptions: a };
  const allRanked: { label: RankedScenario['group']; list: RankedScenario[] }[] = ranking
    ? [
        { label: 'feasible', list: ranking.feasible },
        { label: 'conditional', list: ranking.conditional },
        { label: 'insufficient-evidence', list: ranking.insufficient },
        { label: 'infeasible', list: ranking.infeasible },
      ]
    : [];
  const totalCandidates = allRanked.reduce((n, g) => n + g.list.length, 0);
  const w = a.scoring.weights;
  const wSum = w.accessibility + w.suitability + w.cost;
  const chartData = DELIVERY_MODELS.map((m) => {
    const s = best?.[m]?.scenario;
    return { name: t(`common.model.${m}` as TKey), ACI: s?.access?.aci ?? null, ESS: s?.ess.value ?? null, CES: s?.ces.value ?? null, DSS: s?.dss ?? null };
  });

  return (
    <>
      {header}
      <Section id="step-group">
        <div className="grid-2">
          <GroupSelect />
          <dl className="dl-grid">
            <dt>{t('planner.template')}</dt>
            <dd>
              {lang === 'ar' ? tpl.titleAr : tpl.titleEn} <span className="tag">{tpl.id}</span>
            </dd>
            <dt>{t('planner.target')}</dt>
            <dd className="mono">
              {target} <span className="xs muted">{t('planner.targetNote')}</span>
            </dd>
            <dt>{t('planner.planned')}</dt>
            <dd className="mono">{tpl.plannedCohort}</dd>
            <dt>{t('common.community')}</dt>
            <dd>{communityName(state.selectedCommunity, lang)}</dd>
          </dl>
        </div>
        {plannerIssues.length > 0 && (
          <p className="callout" role="alert">
            {t('planner.invalid')} <span className="xs mono">{plannerIssues.map((i) => i.field).join(', ')}</span>
          </p>
        )}
      </Section>

      {!planner || target === 0 || !ranking ? (
        <Section>
          <EmptyState>{t('planner.noTarget')}</EmptyState>
        </Section>
      ) : (
        <>
          <Section id="step-compare">
            <div className={`outcome ${ranking.outcome === 'provisional-only' ? 'provisional' : ranking.outcome === 'no-feasible' ? 'none' : ''}`} role="status" aria-live="polite">
              <p className="eyebrow">{t(ranking.outcome === 'recommended' ? 'planner.recommended' : ranking.outcome === 'provisional-only' ? 'planner.provisional' : 'planner.noFeasible')}</p>
              <p style={{ fontSize: 'var(--fs-xl)', margin: 0 }} className="serif-accent">
                {ranking.outcome === 'no-feasible' ? t('planner.noFeasible') : chosen ? t(`common.modelLong.${chosen.scenario.model}` as TKey) : ''}
              </p>
              <p>{planner.explanation.reasons[0] ? reasonText(planner.explanation.reasons[0]) : null}</p>
              {ranking.outcome === 'no-feasible' && <p className="small">{t('planner.noFeasibleBody')}</p>}
              <p className="small muted">{t('planner.notApproved')}</p>
            </div>

            <h2 className="section-title">{t('planner.compareTitle')}</h2>
            <figure className="decision-strip" aria-labelledby="ds-cap">
              <figcaption id="ds-cap" className="spread">
                <span className="label">{t('planner.stripTitle')}</span>
                <span className="xs muted mono" dir="ltr">
                  DSS = {fmt(w.accessibility / wSum, 2)}·ACI + {fmt(w.suitability / wSum, 2)}·ESS + {fmt(w.cost / wSum, 2)}·CES
                </span>
              </figcaption>
              <div className="ds-axis" aria-hidden="true">
                {[0, 25, 50, 75, 100].map((v) => (
                  <span key={v} style={{ insetInlineStart: `${v}%` }}>
                    {v}
                  </span>
                ))}
              </div>
              <ul className="list-plain ds-rows">
                {DELIVERY_MODELS.map((m) => {
                  const sc = best?.[m]?.scenario;
                  const parts =
                    sc && sc.access?.aci != null && sc.ess.value != null && sc.ces.value != null
                      ? [
                          { k: 'ACI', v: ((w.accessibility / wSum) * sc.access.aci) },
                          { k: 'ESS', v: ((w.suitability / wSum) * sc.ess.value) },
                          { k: 'CES', v: ((w.cost / wSum) * sc.ces.value) },
                        ]
                      : null;
                  const isTop = !!sc && sc.id === chosen?.scenario.id;
                  return (
                    <li key={m} className={`ds-row m-${m} ${isTop ? 'top' : ''}`}>
                      <span className="ds-name">{t(`common.model.${m}` as TKey)}</span>
                      <span className="ds-track">
                        {parts
                          ? parts.map((p) => (
                              <span key={p.k} className={`seg seg-${p.k}`} style={{ inlineSize: `${p.v}%` }} title={`${p.k} ${fmt(p.v, 2)}`}>
                                <span className="seg-l">{p.k}</span>
                              </span>
                            ))
                          : null}
                      </span>
                      <span className="ds-val num">{sc ? fmt(sc.dss, 2) : '—'}</span>
                    </li>
                  );
                })}
              </ul>
              <p className="xs muted" style={{ margin: 0 }}>
                {t('planner.stripNote')}
              </p>
            </figure>
            <div className="compare">
              {DELIVERY_MODELS.map((m) => {
                const r = best?.[m] ?? null;
                const s = r?.scenario;
                const isTop = !!s && s.id === chosen?.scenario.id;
                if (!s) {
                  return (
                    <div key={m} className="col">
                      <h3 style={{ fontSize: 'var(--fs-lg)' }}>{t(`common.modelLong.${m}` as TKey)}</h3>
                      <p className="muted small">{t('planner.noScenario')}</p>
                    </div>
                  );
                }
                const n = names(s, lang);
                const failed = s.checks.filter((c) => c.state === 'fail');
                const pending = s.checks.filter((c) => c.state === 'unknown');
                const red = m === 'centralised' ? null : costReductionPct(centralGross, s.costs?.gross ?? null);
                return (
                  <div key={m} className={`col ${isTop ? 'top' : ''}`} data-testid={`compare-${m}`}>
                    <div className="spread">
                      <h3 style={{ fontSize: 'var(--fs-lg)' }}>{t(`common.modelLong.${m}` as TKey)}</h3>
                      {r?.rank != null && <span className="tag mono">#{r.rank}</span>}
                    </div>
                    <StatusBadge status={s.modelStatus} />
                    <div>
                      <span className="dss" data-testid={`dss-${m}`}>
                        {fmt(s.dss, 2)}
                      </span>
                      <span className="xs muted"> {t('planner.dss')}</span>
                    </div>
                    {s.access && (
                      <div className="reach-dots" aria-hidden="true">
                        {Array.from({ length: Math.min(s.access.target, 60) }).map((_, k) => (
                          <i key={k} className={k < s.access!.reachable ? 'r' : k < s.access!.reachable + s.access!.unknown ? 'u' : ''} />
                        ))}
                      </div>
                    )}
                    {s.costs?.gross != null && (
                      <div className="cost-bar" aria-hidden="true">
                        <span style={{ inlineSize: `${Math.min(100, (100 * s.costs.gross) / Math.max(1, ...DELIVERY_MODELS.map((mm) => best?.[mm]?.scenario.costs?.gross ?? 0)))}%` }} />
                      </div>
                    )}
                    <div className="metric-row">
                      <span>{t('planner.reach')}</span>
                      <span className="v">{s.access ? t('planner.reach.of', { r: s.access.reachable, t: s.access.target }) : '—'}</span>
                      <span>{t('planner.aci')}</span>
                      <span className="v">
                        {fmt(s.access?.aci, 2)}
                        {s.access && s.access.unknown > 0 && (
                          <span className="xs muted">
                            {' '}
                            ({fmt(s.access.aciLower, 1)}–{fmt(s.access.aciUpper, 1)})
                          </span>
                        )}
                      </span>
                      <span>{t('planner.ess')}</span>
                      <span className="v">{fmt(s.ess.value, 2)}</span>
                      <span>{t('planner.gross')}</span>
                      <span className="v">{s.costs?.gross == null ? t('common.unknown') : `${t('common.aed')} ${fmt(s.costs.gross)}`}</span>
                      <span>{t('planner.net')}</span>
                      <span className="v">{s.costs?.net == null ? '—' : `${t('common.aed')} ${fmt(s.costs.net)}`}</span>
                      <span>{t('planner.perPlanned')}</span>
                      <span className="v">{fmt(s.costs?.perPlanned, 2)}</span>
                      <span>{t('planner.perReach')}</span>
                      <span className="v">{fmt(s.costs?.perReachable, 2)}</span>
                      <span>{t('planner.ces')}</span>
                      <span className="v">{fmt(s.ces.value, 2)}</span>
                      {red !== null && (
                        <>
                          <span>{t('planner.reduction')}</span>
                          <span className="v">{fmt(red, 2)}%</span>
                        </>
                      )}
                    </div>
                    <details>
                      <summary className="small">{t('planner.resources')}</summary>
                      <dl className="dl-grid xs" style={{ marginBlockStart: 6 }}>
                        <dt>{t('planner.expert')}</dt>
                        <dd>{n.expert}</dd>
                        <dt>{t('planner.venue')}</dt>
                        <dd>{n.venue}</dd>
                        <dt>{t('planner.kits')}</dt>
                        <dd className="mono">{s.kitsAvailable ?? t('common.unknown')}</dd>
                        <dt>{t('planner.travel')}</dt>
                        <dd className="mono">{s.travelMin === null ? '—' : `${s.travelMin} ${t('common.minutes')}`}</dd>
                        <dt>{t('planner.planned')}</dt>
                        <dd className="mono">{s.planned}</dd>
                      </dl>
                      {s.variant !== 'original' && <p className="xs muted">{t(`planner.variant.${s.variant}` as TKey)}</p>}
                      <p className="xs mono muted">{s.id}</p>
                    </details>
                    {s.costs && (
                      <details>
                        <summary className="small">{t('planner.costBreakdown')}</summary>
                        <table className="table xs">
                          <tbody>
                            {s.costs.items.map((i) => (
                              <tr key={i.key}>
                                <td>{t(`planner.costItem.${i.key}` as TKey)}</td>
                                <td className="num mono">{i.amount === null ? '?' : fmt(i.amount)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </details>
                    )}
                    {(failed.length > 0 || pending.length > 0) && (
                      <details open={failed.length > 0}>
                        <summary className="small">
                          {failed.length > 0 ? `${t('planner.failed')} (${failed.length})` : ''}
                          {failed.length > 0 && pending.length > 0 ? ' · ' : ''}
                          {pending.length > 0 ? `${t('planner.pending')} (${pending.length})` : ''}
                        </summary>
                        <CheckList checks={[...failed, ...pending]} />
                      </details>
                    )}
                  </div>
                );
              })}
            </div>
            <ChartWithTable
              title={t('planner.chartTitle')}
              summary={chartData.map((d) => `${d.name}: DSS ${fmt(d.DSS, 2)}`).join('; ')}
              chart={
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                    <CartesianGrid stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="name" reversed={lang === 'ar'} tick={{ fontSize: 12, fill: 'var(--text-2)' }} />
                    <YAxis domain={[0, 100]} orientation={lang === 'ar' ? 'right' : 'left'} tick={{ fontSize: 12, fill: 'var(--text-2)' }} />
                    <Tooltip formatter={(v) => (typeof v === 'number' ? fmt(v, 2) : String(v))} />
                    <Legend />
                    <Bar dataKey="ACI" fill="#626B46" isAnimationActive={false} />
                    <Bar dataKey="ESS" fill="#392C40" isAnimationActive={false} />
                    <Bar dataKey="CES" fill="#C9A778" isAnimationActive={false} />
                    <Bar dataKey="DSS" fill="#965341" isAnimationActive={false} />
                  </BarChart>
                </ResponsiveContainer>
              }
              table={
                <table className="table">
                  <thead>
                    <tr>
                      <th>{t('planner.statusLabel')}</th>
                      <th className="num">ACI</th>
                      <th className="num">ESS</th>
                      <th className="num">CES</th>
                      <th className="num">DSS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {chartData.map((d) => (
                      <tr key={d.name}>
                        <td>{d.name}</td>
                        <td className="num mono">{fmt(d.ACI, 2)}</td>
                        <td className="num mono">{fmt(d.ESS, 2)}</td>
                        <td className="num mono">{fmt(d.CES, 2)}</td>
                        <td className="num mono">{fmt(d.DSS, 2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              }
            />
          </Section>

          <Section id="step-assumptions" title={t('planner.assumptionsTitle')}>
            <div className="spread">
              <p className="small muted">{t('planner.assumptionsNote')}</p>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => dispatch({ type: 'reset-assumptions' })}>
                {t('planner.resetAll')}
              </button>
            </div>
            <div className="tabs" role="tablist" aria-label={t('planner.assumptionsTitle')}>
              {TABS.map((x) => (
                <button key={x} id={`tab-${x}`} role="tab" type="button" aria-selected={tab === x} aria-controls={`panel-${x}`} onClick={() => setTab(x)}>
                  {t(`planner.tab.${x}` as TKey)}
                </button>
              ))}
            </div>
            <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} className="panel">
              {tab === 'costs' && (
                <div className="stack">
                  <div className="table-wrap" tabIndex={0}>
                    <table className="table">
                      <thead>
                        <tr>
                          <th>{t('planner.costBreakdown')}</th>
                          {DELIVERY_MODELS.map((m) => (
                            <th key={m}>{t(`common.model.${m}` as TKey)}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {[...COST_FIELDS, 'confirmedSponsorshipAed' as const].map((f) => (
                          <tr key={f}>
                            <th scope="row" className="small">
                              {t(`planner.cost.${f}` as TKey)} ({t('common.aed')})
                            </th>
                            {DELIVERY_MODELS.map((m) => (
                              <td key={m}>
                                <NumField
                                  id={`cost-${m}-${f}`}
                                  label={`${t(`planner.cost.${f}` as TKey)} — ${t(`common.model.${m}` as TKey)}`}
                                  value={a.models[m][f]}
                                  allowUnknown={f !== 'confirmedSponsorshipAed'}
                                  step={50}
                                  onCommit={(v) =>
                                    setModel(m, (d) => {
                                      if (f === 'confirmedSponsorshipAed') d.confirmedSponsorshipAed = v ?? 0;
                                      else d[f] = v;
                                    })
                                  }
                                />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <h3 className="small">{t('planner.cost.instructorRate')}</h3>
                  <div className="assume-grid">
                    {expertIds.map((id) => {
                      const e = dataset.experts.find((x) => x.id === id);
                      if (!e) return null;
                      const r = resolveExpert(e, a);
                      return (
                        <NumField
                          key={id}
                          id={`rate-${id}`}
                          label={`${e.displayName} (${t('common.aed')}${t('connect.perHour')})`}
                          value={r.hourlyRateAed}
                          allowUnknown
                          step={5}
                          onCommit={(v) =>
                            set((d) => {
                              d.overrides.expert[id] = { ...d.overrides.expert[id], hourlyRateAed: v };
                            })
                          }
                        />
                      );
                    })}
                  </div>
                  <p className="xs muted">
                    <SourceRefs ids={['EST-01', 'S15', 'S16']} />
                  </p>
                </div>
              )}
              {tab === 'access' && (
                <div className="grid-3">
                  {DELIVERY_MODELS.map((m) => {
                    const ma = a.models[m];
                    const matrixN = planner.context.travelMatrixToCentralMin[planner.context.communityId];
                    return (
                      <fieldset key={m} className="stack" style={{ border: 0, padding: 0, margin: 0 }}>
                        <legend style={{ fontWeight: 600 }}>{t(`common.modelLong.${m}` as TKey)}</legend>
                        {m === 'centralised' && matrixN !== undefined && (
                          <label className="row small" style={{ gap: 6 }}>
                            <input type="checkbox" checked={ma.learnerTravelMin === 'matrix'} onChange={(e) => setModel(m, (d) => (d.learnerTravelMin = e.target.checked ? 'matrix' : matrixN))} />
                            {t('planner.access.matrix', { n: matrixN })}
                          </label>
                        )}
                        {ma.learnerTravelMin !== 'matrix' && (
                          <NumField id={`travel-${m}`} label={t('planner.access.travel')} value={ma.learnerTravelMin} step={5} max={600} onCommit={(v) => setModel(m, (d) => (d.learnerTravelMin = v ?? 0))} />
                        )}
                        <label className="row small" style={{ gap: 6 }}>
                          <input type="checkbox" checked={ma.transportProvided} onChange={(e) => setModel(m, (d) => (d.transportProvided = e.target.checked))} />
                          {t('planner.access.transport')}
                        </label>
                        <div className="small" style={{ fontWeight: 600 }}>
                          {t('planner.access.slots')}
                        </div>
                        {SLOTS.map((sl) => (
                          <label key={sl} className="row small" style={{ gap: 6 }}>
                            <input
                              type="checkbox"
                              checked={ma.slots.includes(sl)}
                              onChange={(e) => setModel(m, (d) => (d.slots = e.target.checked ? [...d.slots, sl] : d.slots.filter((x) => x !== sl)))}
                            />
                            {t(`common.slot.${sl}` as TKey)}
                          </label>
                        ))}
                      </fieldset>
                    );
                  })}
                </div>
              )}
              {tab === 'quality' && (
                <div className="stack">
                  <p className="xs muted">{t('planner.rubric.scale')}</p>
                  <div className="table-wrap" tabIndex={0}>
                    <table className="table">
                      <thead>
                        <tr>
                          <th>{t('planner.ess')}</th>
                          {DELIVERY_MODELS.map((m) => (
                            <th key={m}>{t(`common.model.${m}` as TKey)}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {[0, 1, 2, 3].map((i) => (
                          <tr key={i}>
                            <th scope="row" className="small">
                              {t(`planner.rubric.${i}` as TKey)}
                            </th>
                            {DELIVERY_MODELS.map((m) => {
                              const v = a.models[m].rubric[i] ?? null;
                              return (
                                <td key={m}>
                                  <label className="visually-hidden" htmlFor={`rub-${m}-${i}`}>
                                    {t(`planner.rubric.${i}` as TKey)} — {t(`common.model.${m}` as TKey)}
                                  </label>
                                  <select
                                    id={`rub-${m}-${i}`}
                                    className="input input-sm"
                                    value={v === null ? '' : String(v)}
                                    onChange={(e) =>
                                      setModel(m, (d) => {
                                        d.rubric[i] = e.target.value === '' ? null : Number(e.target.value);
                                      })
                                    }
                                  >
                                    <option value="">{t('planner.rubric.unknown')}</option>
                                    {[0, 1, 2, 3, 4, 5].map((n) => (
                                      <option key={n} value={n}>
                                        {n}
                                      </option>
                                    ))}
                                  </select>
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                        <tr>
                          <th scope="row" className="small">
                            ESS
                          </th>
                          {DELIVERY_MODELS.map((m) => (
                            <td key={m} className="mono">
                              {fmt(best?.[m]?.scenario.ess.value, 2)}
                            </td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <p className="xs muted">
                    <SourceRefs ids={['POL-01']} />
                  </p>
                </div>
              )}
              {tab === 'resources' && (
                <div className="stack">
                  <div className="assume-grid">
                    {venueIds.map((id) => {
                      const base = dataset.facilities.find((f) => f.id === id);
                      if (!base) return null;
                      const f = resolveFacility(base, a);
                      const venue = lang === 'ar' ? f.nameAr : f.nameEn;
                      const kits = resolveKits(f, ctxRes).count;
                      return (
                        <fieldset key={id} className="panel-flat stack" style={{ margin: 0 }}>
                          <legend className="small" style={{ fontWeight: 600 }}>
                            {venue}
                          </legend>
                          <NumField
                            id={`cap-${id}`}
                            label={t('planner.res.capacity', { venue })}
                            value={f.learnerCapacity}
                            allowUnknown
                            onCommit={(v) => set((d) => (d.overrides.facility[id] = { ...d.overrides.facility[id], learnerCapacity: v }))}
                          />
                          <NumField id={`kits-${id}`} label={t('planner.res.kits', { venue })} value={kits} allowUnknown onCommit={(v) => set((d) => (d.overrides.kits[id] = v))} />
                          <CheckSelect
                            id={`perm-${id}`}
                            label={t('planner.res.permission', { venue })}
                            value={f.permission}
                            onChange={(v) => set((d) => (d.overrides.facility[id] = { ...d.overrides.facility[id], permission: v }))}
                          />
                          <NumField
                            id={`mbps-${id}`}
                            label={t('planner.res.connectivity', { venue })}
                            value={f.connectivityMbps}
                            allowUnknown
                            onCommit={(v) => set((d) => (d.overrides.facility[id] = { ...d.overrides.facility[id], connectivityMbps: v }))}
                          />
                        </fieldset>
                      );
                    })}
                    {expertIds.map((id) => {
                      const e0 = dataset.experts.find((x) => x.id === id);
                      if (!e0) return null;
                      const e = resolveExpert(e0, a);
                      return (
                        <fieldset key={id} className="panel-flat stack" style={{ margin: 0 }}>
                          <legend className="small" style={{ fontWeight: 600 }}>
                            {e.displayName}
                          </legend>
                          <CheckSelect
                            id={`avail-${id}`}
                            label={t('planner.res.expertAvailability', { expert: e.displayName })}
                            value={e.availability}
                            onChange={(v) => set((d) => (d.overrides.expert[id] = { ...d.overrides.expert[id], availability: v }))}
                          />
                        </fieldset>
                      );
                    })}
                  </div>
                </div>
              )}
              {tab === 'policy' && (
                <div className="stack">
                  <p className="small" style={{ fontWeight: 600 }}>
                    {t('planner.policy.weights')}
                  </p>
                  <div className="assume-grid">
                    {(
                      [
                        ['accessibility', 'planner.policy.wA'],
                        ['suitability', 'planner.policy.wE'],
                        ['cost', 'planner.policy.wC'],
                      ] as const
                    ).map(([k, key]) => (
                      <NumField key={k} id={`w-${k}`} label={t(key)} value={w[k]} step={0.05} max={1} onCommit={(v) => set((d) => (d.scoring.weights[k] = v ?? 0))} />
                    ))}
                  </div>
                  <p className="xs mono">
                    {wSum > 0
                      ? t('planner.policy.normalised', { a: fmt((100 * w.accessibility) / wSum, 1), e: fmt((100 * w.suitability) / wSum, 1), c: fmt((100 * w.cost) / wSum, 1) })
                      : t('planner.invalid')}
                  </p>
                  <div className="assume-grid">
                    <NumField id="ref" label={t('planner.policy.reference')} value={a.scoring.costReferenceAed} step={5} onCommit={(v) => v !== null && v > 0 && set((d) => (d.scoring.costReferenceAed = v))} />
                    <NumField id="thr" label={t('planner.policy.threshold')} value={a.scoring.essThreshold} max={100} step={5} onCommit={(v) => set((d) => (d.scoring.essThreshold = v ?? 0))} />
                    <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
                      <legend className="small">{t('planner.policy.basis')}</legend>
                      {(['gross', 'net'] as const).map((b) => (
                        <label key={b} className="row small" style={{ gap: 6 }}>
                          <input type="radio" name="basis" checked={a.scoring.costBasis === b} onChange={() => set((d) => (d.scoring.costBasis = b))} />
                          {t(`planner.policy.${b}` as TKey)}
                        </label>
                      ))}
                    </fieldset>
                  </div>
                  <p className="xs muted">
                    {t('planner.policy.note')} <SourceRefs ids={['POL-01', 'POL-02']} />
                  </p>
                </div>
              )}
            </div>
            <div className="row">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  set((d) => {
                    d.extraCandidates.push({ id: `ALT-C-${d.extraCandidates.length + 1}`, model: 'centralised', label: 'Test +AED 5,000', addedCostAed: 5000 });
                  })
                }
              >
                {t('planner.addAlt')}
              </button>
              {a.extraCandidates.length > 0 && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => set((d) => (d.extraCandidates = []))}>
                  {t('planner.removeAlts')} ({a.extraCandidates.length})
                </button>
              )}
              <span className="xs muted">{t('planner.addAltNote')}</span>
            </div>
          </Section>

          <Section id="step-explanation" title={t('planner.explainTitle')}>
            <ul className="reason-list" data-testid="reasons">
              {planner.explanation.reasons.map((r, i) => (
                <li key={`${r.code}-${i}`} className={r.code === 'dss-formula' || r.code === 'ces' ? 'formula' : undefined}>
                  {reasonText(r)}
                </li>
              ))}
            </ul>
            {chosen && (
              <>
                <h3 style={{ fontSize: 'var(--fs-lg)' }}>{t('planner.approvals')}</h3>
                <ul className="list-plain">
                  {planner.explanation.approvals.map((ap) => (
                    <li key={ap.id} className="row small" style={{ paddingBlock: 4 }}>
                      <CheckBadge state={ap.state === 'simulated-only' ? 'simulated-confirmed' : 'unknown'} />
                      {t(`planner.approval.${ap.id}` as TKey)} — <span className="muted">{t(`planner.approvalState.${ap.state}` as TKey)}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {planner.explanation.alternatives.length > 0 && (
              <>
                <h3 style={{ fontSize: 'var(--fs-lg)' }}>{t('planner.alternatives')}</h3>
                <ul className="reason-list">
                  {planner.explanation.alternatives.map((x) => (
                    <li key={x.scenarioId}>
                      <span className="mono">#{x.rank ?? '—'}</span> {t(`common.model.${x.model}` as TKey)} · <span className="mono xs">{x.scenarioId}</span> · {t(`planner.groupLabel.${x.group}` as TKey)} · DSS{' '}
                      <span className="mono">{fmt(x.dss, 2)}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {planner.explanation.rejected.length > 0 && (
              <details>
                <summary>
                  {t('planner.rejected')} ({planner.explanation.rejected.length})
                </summary>
                <ul className="reason-list">
                  {planner.explanation.rejected.map((x) => (
                    <li key={x.scenarioId}>
                      <div>
                        {t(`common.model.${x.model}` as TKey)} · <span className="mono xs">{x.scenarioId}</span> · <StatusBadge status={x.status} />
                      </div>
                      <CheckList checks={[...x.failed, ...x.unknown]} />
                    </li>
                  ))}
                </ul>
              </details>
            )}
            <p className="small">
              <Link to="/insights/evidence">{t('planner.evidenceLink')}</Link> <SourceRefs ids={planner.explanation.sourceIds} />
            </p>
          </Section>

          <Section title={t('planner.allCandidates', { n: totalCandidates })}>
            <p className="small muted">{t('planner.candidatesNote')}</p>
            <div className="table-wrap" tabIndex={0}>
              <table className="table" data-testid="candidates">
                <thead>
                  <tr>
                    <th className="num">{t('planner.rank')}</th>
                    <th>ID</th>
                    <th>{t('planner.statusLabel')}</th>
                    <th>{t('planner.expert')}</th>
                    <th>{t('planner.venue')}</th>
                    <th className="num">{t('planner.planned')}</th>
                    <th className="num">ACI</th>
                    <th className="num">ESS</th>
                    <th className="num">{t('planner.gross')}</th>
                    <th className="num">DSS</th>
                  </tr>
                </thead>
                {allRanked.map((g) =>
                  g.list.length ? (
                    <tbody key={g.label}>
                      <tr>
                        <th colSpan={10} className="small" style={{ background: 'var(--surface-2)' }}>
                          {t(`planner.groupLabel.${g.label}` as TKey)} ({g.list.length})
                        </th>
                      </tr>
                      {g.list.map((r) => {
                        const s = r.scenario;
                        const n = names(s, lang);
                        return (
                          <tr key={s.id} className={s.id === chosen?.scenario.id ? 'highlight' : undefined}>
                            <td className="num mono">{r.rank ?? '—'}</td>
                            <td className="mono xs">
                              {s.id}
                              {r.paretoOptimal && (
                                <span className="badge b-verified" title={t('planner.pareto')} style={{ marginInlineStart: 4 }}>
                                  P
                                </span>
                              )}
                              {r.equivalentTo.length > 0 && <div className="xs muted">{t('planner.equalMerit', { ids: r.equivalentTo.join(', ') })}</div>}
                            </td>
                            <td>
                              <StatusBadge status={s.modelStatus} />
                            </td>
                            <td className="small">{n.expert}</td>
                            <td className="small">{n.venue}</td>
                            <td className="num mono">{s.planned}</td>
                            <td className="num mono">{fmt(s.access?.aci, 1)}</td>
                            <td className="num mono">{fmt(s.ess.value, 0)}</td>
                            <td className="num mono">{fmt(s.costs?.gross)}</td>
                            <td className="num mono">{fmt(s.dss, 2)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  ) : null,
                )}
              </table>
            </div>
            <p className="xs muted">P = {t('planner.pareto')}</p>
          </Section>

          <Section id="step-sensitivity" title={t('planner.sensTitle')}>
            {sens ? (
              <>
                <h3 style={{ fontSize: 'var(--fs-lg)' }}>{t('planner.sensWeights')}</h3>
                <div className="table-wrap" tabIndex={0}>
                  <table className="table">
                    <thead>
                      <tr>
                        <th>{t('planner.policy.weights')}</th>
                        {DELIVERY_MODELS.map((m) => (
                          <th key={m} className="num">
                            DSS {t(`common.model.${m}` as TKey)}
                          </th>
                        ))}
                        <th>{t('planner.recommended')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sens.weights.map((p) => (
                        <tr key={p.preset}>
                          <td>{t(`planner.preset.${p.preset}` as TKey)}</td>
                          {DELIVERY_MODELS.map((m) => (
                            <td key={m} className="num mono">
                              {fmt(p.dssByModel[m], 2)}
                            </td>
                          ))}
                          <td>{p.recommendedModel ? t(`common.model.${p.recommendedModel}` as TKey) : t('planner.noFeasible')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="xs muted mono" dir="ltr">
                  {WEIGHT_PRESETS.map((p) => `${p.id}: ${fmt(p.weights.accessibility, 2)}/${fmt(p.weights.suitability, 2)}/${fmt(p.weights.cost, 2)}`).join(' · ')}
                </p>

                <ChartWithTable
                  title={t('planner.sensTransport')}
                  summary={sens.sweep.map((p) => `AED ${p.value}: ${p.leader ?? '—'}`).join('; ')}
                  chart={
                    <ResponsiveContainer width="100%" height={260}>
                      <LineChart data={sens.sweep} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                        <CartesianGrid stroke="var(--border)" />
                        <XAxis dataKey="value" reversed={lang === 'ar'} tick={{ fontSize: 12, fill: 'var(--text-2)' }} />
                        <YAxis domain={[0, 100]} orientation={lang === 'ar' ? 'right' : 'left'} tick={{ fontSize: 12, fill: 'var(--text-2)' }} />
                        <Tooltip formatter={(v) => (typeof v === 'number' ? fmt(v, 2) : String(v))} />
                        <Legend />
                        {DELIVERY_MODELS.map((m) => (
                          <Line key={m} type="monotone" dataKey={m} name={t(`common.model.${m}` as TKey)} stroke={MODEL_COLOURS[m]} strokeWidth={2} dot={{ r: 3 }} isAnimationActive={false} />
                        ))}
                      </LineChart>
                    </ResponsiveContainer>
                  }
                  table={
                    <table className="table">
                      <thead>
                        <tr>
                          <th className="num">{t('planner.cost.learnerTransportAed')}</th>
                          {DELIVERY_MODELS.map((m) => (
                            <th key={m} className="num">
                              {t(`common.model.${m}` as TKey)}
                            </th>
                          ))}
                          <th>{t('planner.recommended')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sens.sweep.map((p) => (
                          <tr key={p.value}>
                            <td className="num mono">{fmt(p.value)}</td>
                            <td className="num mono">{fmt(p.centralised, 2)}</td>
                            <td className="num mono">{fmt(p.local, 2)}</td>
                            <td className="num mono">{fmt(p.hybrid, 2)}</td>
                            <td>{p.leader ? t(`common.model.${p.leader}` as TKey) : '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  }
                />
                <p className="small muted">{t('planner.sensTransportNote')}</p>
                {be('local') !== null && be('hybrid') !== null && <p className="small">{t('planner.breakEven', { l: fmt(be('local')), h: fmt(be('hybrid')) })}</p>}

                <h3 style={{ fontSize: 'var(--fs-lg)' }}>{t('planner.sensReference')}</h3>
                <div className="row">
                  {sens.reference.map((r) => (
                    <span key={r.value} className="tag">
                      {t('common.aed')} {r.value}: {r.leader ? t(`common.model.${r.leader}` as TKey) : '—'}
                    </span>
                  ))}
                </div>
              </>
            ) : (
              <EmptyState>{t('planner.noTarget')}</EmptyState>
            )}
          </Section>
        </>
      )}
    </>
  );
}
