import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { communityName, dataset, defaultAssumptions } from '../data';
import { buildPlannerContext, computeRpi, runDemandIntelligence, runPlanner, validateRequest } from '../intelligence';
import { DEMO_COMMUNITY, DEMO_CONSTRAINTS, DEMO_TOPIC, sampleRequest, withConstraint, type DemoConstraintId } from '../demo/demoScenario';
import { OriginBadge, StatusBadge } from '../components/ui';
import { fmt, useT, type TKey } from '../localisation/i18n';
import { useAppState } from '../services/AppState';
import { useReasonText } from './insights/shared';
import { DELIVERY_MODELS } from '../intelligence';
import type { DeliveryModel } from '../types';
import type { Scenario } from '../intelligence';

const STEPS = ['reference', 'request', 'demand', 'equity', 'match', 'compare', 'change', 'close'] as const;

function resourceNames(s: Scenario, lang: 'en' | 'ar') {
  const e = dataset.experts.find((x) => x.id === s.expertId);
  const f = dataset.facilities.find((x) => x.id === s.facilityId);
  return { expert: e?.displayName ?? s.expertId, venue: f ? (lang === 'ar' ? f.nameAr : f.nameEn) : s.facilityId };
}

/** Engine output for the bundled seed data and default assumptions: the 30-learner reference fixture. */
function useReferenceRun() {
  return useMemo(() => {
    const demand = runDemandIntelligence(dataset, dataset.seedRequests, 'synthetic');
    const ctx = buildPlannerContext(dataset, demand, DEMO_COMMUNITY, DEMO_TOPIC, defaultAssumptions());
    return ctx ? runPlanner(ctx) : null;
  }, []);
}

export default function DemoPage() {
  const { t, lang } = useT();
  const { state, dispatch, demand, planner, myRequests, resetDemo } = useAppState();
  const reasonText = useReasonText();
  const reference = useReferenceRun();
  const [active, setActive] = useState<string>('reference');
  const [pulse, setPulse] = useState(0);
  const outcomeRef = useRef<HTMLDivElement>(null);

  // Keep the selected group on the demo community so the planner shows the reference case.
  useEffect(() => {
    if (state.selectedCommunity !== DEMO_COMMUNITY) dispatch({ type: 'community', communityId: DEMO_COMMUNITY });
    if (state.datasetMode !== 'synthetic') dispatch({ type: 'mode', mode: 'synthetic' });
    if (state.role !== 'decision-maker') dispatch({ type: 'role', role: 'decision-maker' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Progress rail follows the step in view.
  useEffect(() => {
    const els = STEPS.map((s) => document.getElementById(`demo-${s}`)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id.replace('demo-', ''));
      },
      { rootMargin: '-40% 0px -55% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const demoReq = myRequests.find((r) => r.id.startsWith('REQ-DEMO-') && !r.superseded && !r.withdrawn) ?? null;
  const seedDemand = useMemo(() => runDemandIntelligence(dataset, dataset.seedRequests, 'synthetic'), []);
  const baseD = seedDemand.totals;
  const { D, M, U, X } = demand.totals;

  const submitSample = () => {
    const r = sampleRequest(state.learnerId);
    if (validateRequest(r, dataset.topics.map((x) => x.id)).length) return;
    dispatch({ type: 'submit', request: r });
    setPulse((n) => n + 1);
  };

  const activeConstraint: DemoConstraintId | null = useMemo(() => {
    const cur = JSON.stringify(state.assumptions);
    for (const c of DEMO_CONSTRAINTS) if (JSON.stringify(withConstraint(defaultAssumptions(), c.id)) === cur) return c.id;
    return null;
  }, [state.assumptions]);
  const assumptionsAreDefault = useMemo(() => JSON.stringify(state.assumptions) === JSON.stringify(defaultAssumptions()), [state.assumptions]);

  const applyConstraint = (id: DemoConstraintId | null) => {
    if (id === null) dispatch({ type: 'reset-assumptions' });
    else dispatch({ type: 'assumptions', assumptions: withConstraint(defaultAssumptions(), id) });
    setPulse((n) => n + 1);
  };

  useEffect(() => {
    if (!pulse || !outcomeRef.current) return;
    const el = outcomeRef.current;
    el.classList.remove('bump');
    void el.offsetWidth;
    el.classList.add('bump');
  }, [pulse, planner]);

  // Equity: live seed-data comparison (smaller Al Sila vs larger Liwa) plus the specification fixtures.
  const pr = (id: string) => demand.priorities.find((p) => p.group.communityId === id && p.group.topicId === DEMO_TOPIC) ?? null;
  const sil = pr('SIL');
  const liw = pr('LIW');
  const fixA = computeRpi({ D: 30, U: 15, X: 0, travelMedianMin: 18 }).value;
  const fixB = computeRpi({ D: 12, U: 12, X: 0, travelMedianMin: 90 }).value;

  const ranking = planner?.ranking ?? null;
  const chosen = ranking ? (ranking.recommended ?? ranking.provisional) : null;
  const best = ranking?.bestByModel;
  const refBest = reference?.ranking.bestByModel;
  const target = planner?.context.learners.length ?? 0;
  const w = state.assumptions.scoring.weights;
  const wSum = w.accessibility + w.suitability + w.cost;

  const resetAll = () => {
    resetDemo();
    dispatch({ type: 'community', communityId: DEMO_COMMUNITY });
    dispatch({ type: 'role', role: 'decision-maker' });
    setPulse((n) => n + 1);
    document.getElementById('demo-reference')?.scrollIntoView({ block: 'start' });
  };

  const stepHead = (n: number, key: string) => (
    <header className="demo-step-head">
      <span className="demo-n num">{String(n).padStart(2, '0')}</span>
      <div>
        <p className="label">{t(`demo.${key}.kicker` as TKey)}</p>
        <h2 className="demo-h" id={`demo-${key}-h`}>{t(`demo.${key}.title` as TKey)}</h2>
      </div>
    </header>
  );

  return (
    <div className="demo">
      <section className="demo-hero">
        <div className="container demo-hero-grid">
          <div>
            <h1 className="demo-title">{t('demo.title')}</h1>
            <p className="lede">{t('demo.lede')}</p>
          </div>
          <aside className="demo-hero-aside stack">
            <div className="row">
              <OriginBadge origin="simulated" />
              <span className="xs muted">{t('demo.syntheticNote')}</span>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={resetAll}>
              {t('demo.reset')}
            </button>
            <p className="xs muted">{t('demo.resetNote')}</p>
          </aside>
        </div>
      </section>

      <div className="container demo-body">
        <nav className="demo-rail" aria-label={t('demo.railLabel')}>
          <ol className="list-plain">
            {STEPS.map((s, i) => (
              <li key={s}>
                <a href={`#demo-${s}`} aria-current={active === s ? 'step' : undefined}>
                  <span className="idx">{String(i + 1).padStart(2, '0')}</span> {t(`demo.${s}.kicker` as TKey)}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="demo-steps">
          {/* 01 Reference */}
          <section id="demo-reference" className="demo-step" aria-labelledby="demo-reference-h">
            {stepHead(1, 'reference')}
            <p className="demo-copy">{t('demo.reference.body')}</p>
            <dl className="demo-facts">
              <div>
                <dt>{t('demo.reference.records')}</dt>
                <dd className="num">{fmt(seedDemand.uniqueCount)}</dd>
              </div>
              <div>
                <dt>{t('demo.reference.communities')}</dt>
                <dd className="num">{dataset.communities.length}</dd>
              </div>
              <div>
                <dt>{t('demo.reference.workshop')}</dt>
                <dd className="num">{reference?.context.learners.length ?? '—'}</dd>
              </div>
              <div>
                <dt>{t('demo.reference.models')}</dt>
                <dd className="num">3</dd>
              </div>
            </dl>
            <p className="small">
              <Link to="/insights/evidence#src-SYN-01">{t('demo.reference.dataset')}</Link> · <Link to="/insights/evidence">{t('demo.reference.evidence')}</Link>
            </p>
          </section>

          {/* 02 Request */}
          <section id="demo-request" className="demo-step" aria-labelledby="demo-request-h">
            {stepHead(2, 'request')}
            <p className="demo-copy">{t('demo.request.body')}</p>
            <div className="demo-request-card">
              <dl className="dl-grid small">
                <dt>{t('common.community')}</dt>
                <dd>{communityName(DEMO_COMMUNITY, lang)}</dd>
                <dt>{t('demo.request.grade')}</dt>
                <dd>10</dd>
                <dt>{t('demo.request.topic')}</dt>
                <dd>{lang === 'ar' ? dataset.topics.find((x) => x.id === DEMO_TOPIC)?.nameAr : dataset.topics.find((x) => x.id === DEMO_TOPIC)?.nameEn}</dd>
                <dt>{t('demo.request.barriers')}</dt>
                <dd>{t('demo.request.barriersValue')}</dd>
              </dl>
              <div className="row">
                {demoReq ? (
                  <>
                    <p className="small demo-ok" role="status">
                      {t('demo.request.done', { id: demoReq.id })}
                    </p>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => dispatch({ type: 'withdraw', requestId: demoReq.id })}>
                      {t('demo.request.withdraw')}
                    </button>
                  </>
                ) : (
                  <button type="button" className="btn btn-primary" onClick={submitSample}>
                    {t('demo.request.submit')}
                  </button>
                )}
                <Link to="/discover/request" className="small">
                  {t('demo.request.fullForm')}
                </Link>
              </div>
            </div>
            <p className="xs muted">{t('demo.request.privacy')}</p>
          </section>

          {/* 03 Demand */}
          <section id="demo-demand" className="demo-step" aria-labelledby="demo-demand-h">
            {stepHead(3, 'demand')}
            <p className="demo-copy">{t('demo.demand.body')}</p>
            <div className="demo-kpis" aria-live="polite">
              {(
                [
                  ['D', D, baseD?.D],
                  ['M', M, baseD?.M],
                  ['U', U, baseD?.U],
                  ['X', X, baseD?.X],
                ] as const
              ).map(([k, v, b]) => (
                <div key={k} className="demo-kpi">
                  <span className="label">{t(`insights.kpi${k}` as TKey)}</span>
                  <span className="num big">{fmt(v)}</span>
                  {b !== undefined && v !== b && <span className="delta num">+{fmt(v - b)}</span>}
                </div>
              ))}
            </div>
            <div className="comp-bar" aria-hidden="true">
              <span className="c-M" style={{ flexGrow: M }} />
              <span className="c-U" style={{ flexGrow: U }} />
              <span className="c-X" style={{ flexGrow: X }} />
            </div>
            <p className="xs muted">{t('demo.demand.dedupe', { raw: demand.rawCount, unique: demand.uniqueCount })}</p>
            <Link to="/insights" className="small">
              {t('demo.demand.open')}
            </Link>
          </section>

          {/* 04 Equity */}
          <section id="demo-equity" className="demo-step" aria-labelledby="demo-equity-h">
            {stepHead(4, 'equity')}
            <p className="demo-copy">{t('demo.equity.body')}</p>
            <div className="equity-duel">
              {[
                { g: liw, tone: 'ink' as const },
                { g: sil, tone: 'terra' as const },
              ].map(({ g, tone }) =>
                g ? (
                  <figure key={g.group.communityId} className={`duel duel-${tone}`}>
                    <figcaption>
                      <strong>{communityName(g.group.communityId, lang)}</strong>
                      <span className="xs muted mono">
                        D {g.group.D} · U {g.group.U} · #{g.rank}
                      </span>
                    </figcaption>
                    <span className="num duel-v">{fmt(g.rpi.value, 2)}</span>
                    <span className="duel-track">
                      <span style={{ inlineSize: `${g.rpi.value ?? 0}%` }} />
                    </span>
                  </figure>
                ) : null,
              )}
            </div>
            <p className="small">{t('demo.equity.read')}</p>
            <p className="xs muted">
              {t('demo.equity.fixtures', { a: fmt(fixA, 0), b: fmt(fixB, 0) })} <span className="mono" dir="ltr">RPI = 100[0.45·min(U/30,1) + 0.35·U/(D−X) + 0.20·min(T/90,1)]</span>
            </p>
          </section>

          {/* 05 Matching */}
          <section id="demo-match" className="demo-step" aria-labelledby="demo-match-h">
            {stepHead(5, 'match')}
            <p className="demo-copy">{t('demo.match.body')}</p>
            <ul className="list-plain match-list">
              {DELIVERY_MODELS.map((m: DeliveryModel) => {
                const s = best?.[m]?.scenario;
                if (!s) return null;
                const n = resourceNames(s, lang);
                const fails = s.checks.filter((c) => c.state === 'fail').length;
                const pend = s.checks.filter((c) => c.state === 'unknown').length;
                return (
                  <li key={m} className="match-row">
                    <span className="match-model">{t(`common.model.${m}` as TKey)}</span>
                    <span className="small">{n.expert}</span>
                    <span className="small">{n.venue}</span>
                    <span className="xs mono">
                      {t('demo.match.checks', { pass: s.checks.length - fails - pend, total: s.checks.length })}
                    </span>
                    <StatusBadge status={s.modelStatus} />
                  </li>
                );
              })}
            </ul>
            <p className="xs muted">{t('demo.match.note')}</p>
          </section>

          {/* 06 Compare */}
          <section id="demo-compare" className="demo-step" aria-labelledby="demo-compare-h">
            {stepHead(6, 'compare')}
            <p className="demo-copy">{t('demo.compare.body', { n: target })}</p>
            <ul className="list-plain ds-rows demo-ds" data-testid="demo-compare">
              {DELIVERY_MODELS.map((m) => {
                const sc = best?.[m]?.scenario;
                const ref = refBest?.[m]?.scenario;
                const parts =
                  sc && sc.access?.aci != null && sc.ess.value != null && sc.ces.value != null
                    ? [
                        { k: 'ACI', v: (w.accessibility / wSum) * sc.access.aci },
                        { k: 'ESS', v: (w.suitability / wSum) * sc.ess.value },
                        { k: 'CES', v: (w.cost / wSum) * sc.ces.value },
                      ]
                    : null;
                const isTop = !!sc && sc.id === chosen?.scenario.id;
                return (
                  <li key={m} className={`ds-row ${isTop ? 'top' : ''} ${sc?.modelStatus === 'infeasible' ? 'out' : ''}`}>
                    <span className="ds-name">
                      {t(`common.model.${m}` as TKey)}
                      <span className="xs muted mono d-block">
                        {sc?.access ? `${sc.access.reachable}/${sc.access.target}` : '—'} · AED {sc?.costs?.gross != null ? fmt(sc.costs.gross) : '—'}
                      </span>
                    </span>
                    <span className="ds-track">
                      {parts?.map((p) => (
                        <span key={p.k} className={`seg seg-${p.k}`} style={{ inlineSize: `${p.v}%` }}>
                          <span className="seg-l">{p.k}</span>
                        </span>
                      ))}
                    </span>
                    <span className="ds-val num" data-testid={`demo-dss-${m}`}>
                      {sc ? fmt(sc.dss, 2) : '—'}
                      {ref && <span className="xs muted d-block">{t('demo.compare.ref', { v: fmt(ref.dss, 2) })}</span>}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="xs muted">{t('demo.compare.note')}</p>
          </section>

          {/* 07 Change a constraint */}
          <section id="demo-change" className="demo-step" aria-labelledby="demo-change-h">
            {stepHead(7, 'change')}
            <p className="demo-copy">{t('demo.change.body')}</p>
            <div className="constraint-set" role="group" aria-label={t('demo.change.title')}>
              <button type="button" className="cchip" aria-pressed={assumptionsAreDefault} onClick={() => applyConstraint(null)}>
                {t('demo.change.none')}
              </button>
              {DEMO_CONSTRAINTS.map((c) => (
                <button key={c.id} type="button" className="cchip" aria-pressed={activeConstraint === c.id} onClick={() => applyConstraint(c.id)}>
                  {t(`demo.c.${c.id}` as TKey)}
                </button>
              ))}
            </div>
            {!assumptionsAreDefault && !activeConstraint && <p className="xs muted">{t('demo.change.custom')}</p>}
            <div ref={outcomeRef} className={`demo-outcome ${ranking?.outcome ?? ''}`} role="status" aria-live="polite" data-testid="demo-outcome">
              <p className="label">{ranking ? t(ranking.outcome === 'recommended' ? 'planner.recommended' : ranking.outcome === 'provisional-only' ? 'planner.provisional' : 'planner.noFeasible') : ''}</p>
              <p className="demo-outcome-model">{chosen ? t(`common.modelLong.${chosen.scenario.model}` as TKey) : t('planner.noFeasible')}</p>
              {chosen && (
                <p className="num small">
                  DSS {fmt(chosen.scenario.dss, 2)} · {chosen.scenario.access ? `${chosen.scenario.access.reachable}/${chosen.scenario.access.target}` : '—'} · AED {chosen.scenario.costs?.gross != null ? fmt(chosen.scenario.costs.gross) : '—'}
                </p>
              )}
              <ol className="reason-list small">
                {(planner?.explanation.reasons ?? []).slice(0, 4).map((r, i) => (
                  <li key={i}>{reasonText(r)}</li>
                ))}
              </ol>
              <p className="xs muted">{t('planner.notApproved')}</p>
            </div>
            <Link to="/insights/planner" className="small">
              {t('demo.change.open')}
            </Link>
          </section>

          {/* 08 Close */}
          <section id="demo-close" className="demo-step demo-close" aria-labelledby="demo-close-h">
            {stepHead(8, 'close')}
            <p className="demo-closing">{t('demo.close.statement')}</p>
            <p className="serif demo-tag" lang="en" dir="ltr">
              Talent knows no distance. Opportunity should too.
            </p>
            <div className="school-credit">
              <img className="school-emblem" src="/brand/adnoc-schools-emblem.svg" width={72} height={72} alt={t('footer.schoolLogo')} loading="lazy" />
              <p className="small muted">{t('demo.close.credit')}</p>
            </div>
            <div className="row">
              <button type="button" className="btn btn-primary" onClick={resetAll}>
                {t('demo.reset')}
              </button>
              <Link to="/" className="btn btn-ghost">
                {t('demo.close.home')}
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
