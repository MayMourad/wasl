import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { EmptyState, Kpi, Meter, OriginBadge, PageHeader, StatusBadge } from '../../components/ui';
import { communityName } from '../../data';
import { discloseCount } from '../../intelligence';
import { fmt, useT, type TKey } from '../../localisation/i18n';
import { useAppState } from '../../services/AppState';
import { ModeSwitch, Section, useReasonText } from './shared';

export default function OverviewPage() {
  const { t, lang } = useT();
  const { demand, planner, state } = useAppState();
  const reasonText = useReasonText();
  const { D, M, U, X } = demand.totals;
  const known = D - X;
  const show = (n: number) => {
    const d = discloseCount(n, demand.mode);
    return d.suppressed ? '<5' : fmt(d.value);
  };
  const top = demand.priorities.filter((p) => p.rank !== null).slice(0, 3);
  const chosen = planner?.ranking.recommended ?? planner?.ranking.provisional ?? null;

  return (
    <>
      <PageHeader index="05" eyebrow="WASL Insights" title={t('insights.title')} lede={t('insights.lede')}>
        <ModeSwitch />
      </PageHeader>
      {demand.rawCount === 0 ? (
        <Section>
          <EmptyState>{t('insights.reportedEmpty')}</EmptyState>
        </Section>
      ) : (
        <>
          <Section>
            <div className="row">
              <OriginBadge origin={demand.mode === 'synthetic' ? 'simulated' : 'reported'} />
              {demand.mode === 'synthetic' && <span className="xs muted">{t('insights.syntheticLabel')}</span>}
            </div>
            <div className="kpis">
              <Kpi value={show(D)} label={t('insights.kpiD')} />
              <Kpi value={show(M)} label={t('insights.kpiM')} />
              <Kpi value={show(U)} label={t('insights.kpiU')} />
              <Kpi value={show(X)} label={t('insights.kpiX')} />
              <Kpi value={known > 0 ? `${fmt((100 * U) / known, 1)}` : '—'} label={t('insights.kpiUdi')} sub="100 × U / (D − X)" />
              <Kpi value={D > 0 ? `${fmt((100 * known) / D, 1)}%` : '—'} label={t('insights.kpiKnown')} />
            </div>
            {D > 0 && (
              <figure className="composition" aria-label={`${t('insights.kpiM')} ${M}, ${t('insights.kpiU')} ${U}, ${t('insights.kpiX')} ${X}`}>
                <div className="comp-bar">
                  <span className="c-M" style={{ flexGrow: M }} />
                  <span className="c-U" style={{ flexGrow: U }} />
                  <span className="c-X" style={{ flexGrow: X }} />
                </div>
                <figcaption className="row xs">
                  <span className="lgd c-M">{t('insights.kpiM')}</span>
                  <span className="lgd c-U">{t('insights.kpiU')}</span>
                  <span className="lgd c-X">{t('insights.kpiX')}</span>
                </figcaption>
              </figure>
            )}
            <p className="small muted">
              {t('insights.dedupe', { raw: demand.rawCount, unique: demand.uniqueCount, sup: demand.supersededCount, inv: demand.invalidCount })}
            </p>
          </Section>
          <Section title={t('insights.priorityTitle')}>
            <p className="small muted">{t('insights.priorityNote')}</p>
            <ol className="list-plain">
              {top.map((p) => (
                <li key={p.group.key} className="prio">
                  <span className="prio-rank num">{String(p.rank).padStart(2, '0')}</span>
                  <span className="prio-name">
                    <strong>{communityName(p.group.communityId, lang)}</strong>
                    <span className="xs muted mono">
                      U {p.group.U} · D {p.group.D}
                    </span>
                  </span>
                  <span className="prio-bar">
                    <Meter value={p.rpi.value} tone="terra" label={`RPI ${fmt(p.rpi.value, 2)}`} />
                  </span>
                  <span className="num prio-v">{fmt(p.rpi.value, 2)}</span>
                </li>
              ))}
            </ol>
            <Link to="/insights/demand" className="row">
              {t('insightsNav.demand')} <ArrowRight size={14} aria-hidden="true" className="flip-rtl" />
            </Link>
          </Section>
          <Section title={t('insights.nextTitle')}>
            {planner && chosen ? (
              <div className={`outcome ${planner.ranking.outcome === 'provisional-only' ? 'provisional' : ''}`}>
                <p className="eyebrow">{communityName(state.selectedCommunity, lang)}</p>
                <p className="outcome-statement">{reasonText(planner.explanation.reasons[0]!)}</p>
                <div className="row">
                  <StatusBadge status={chosen.scenario.modelStatus} />
                  <span className="mono small">DSS {fmt(chosen.scenario.dss, 2)}</span>
                  <span className="small muted">{t('planner.notApproved')}</span>
                </div>
                <Link to="/insights/planner">{t('common.openPlanner')}</Link>
              </div>
            ) : planner ? (
              <div className="outcome none">
                <p style={{ fontSize: 'var(--fs-lg)' }}>{t('planner.noFeasible')}</p>
                <Link to="/insights/planner">{t('common.openPlanner')}</Link>
              </div>
            ) : (
              <EmptyState>{t('planner.noTarget')}</EmptyState>
            )}
            <p className="xs muted">{t(`insights.mode.${demand.mode}` as TKey)}</p>
          </Section>
        </>
      )}
    </>
  );
}
