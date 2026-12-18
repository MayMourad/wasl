import { Download } from 'lucide-react';
import { EmptyState, Kpi, PageHeader, SourceRefs } from '../../components/ui';
import { communityName, dataset } from '../../data';
import { ALGORITHM_VERSION, DELIVERY_MODELS, linearProjection } from '../../intelligence';
import { fmt, useT, type TKey } from '../../localisation/i18n';
import { useAppState } from '../../services/AppState';
import { Section } from './shared';

const ROUND_TRIP_KM = 320;

export default function ImpactPage() {
  const { t, lang } = useT();
  const { planner, state } = useAppState();
  const ranking = planner?.ranking;
  const chosen = ranking ? (ranking.recommended ?? ranking.provisional) : null;
  const central = ranking?.bestByModel.centralised?.scenario ?? null;
  const tpl = dataset.templates[0]!;
  const scaleLearners = dataset.figures.find((f) => f.id === 'RF-480')?.value ?? 480;
  const workshops = Math.ceil(scaleLearners / tpl.plannedCohort);

  const reachGain = chosen?.scenario.access && central?.access ? chosen.scenario.access.reachable - central.access.reachable : null;
  const pkm = chosen?.scenario.access && chosen.scenario.model !== 'centralised' ? ROUND_TRIP_KM * chosen.scenario.access.reachable : 0;

  const download = () => {
    if (!planner || !ranking) return;
    const report = {
      generatedBy: 'WASL prototype — projection, not measured outcomes',
      algorithmVersion: ALGORITHM_VERSION,
      datasetMode: state.datasetMode,
      community: state.selectedCommunity,
      template: tpl.id,
      outcome: ranking.outcome,
      realStatus: 'not-approved-pending-confirmation',
      recommendedScenarioId: chosen?.scenario.id ?? null,
      bestByModel: Object.fromEntries(
        DELIVERY_MODELS.map((m) => {
          const s = ranking.bestByModel[m]?.scenario;
          return [
            m,
            s
              ? { id: s.id, status: s.modelStatus, reachable: s.access?.reachable ?? null, target: s.access?.target ?? null, aci: s.access?.aci ?? null, ess: s.ess.value, gross: s.costs?.gross ?? null, net: s.costs?.net ?? null, ces: s.ces.value, dss: s.dss }
              : null,
          ];
        }),
      ),
      assumptions: state.assumptions,
      note: 'Synthetic demonstration data. Not an approved programme. Institutions retain approval authority.',
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const el = document.createElement('a');
    el.href = url;
    el.download = `wasl-scenario-${state.selectedCommunity}.json`;
    el.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <PageHeader index="05" eyebrow="WASL Insights" title={t('impact.title')} lede={t('impact.lede')}>
        <span className="badge b-estimated">{t('impact.badge')}</span>
      </PageHeader>
      {!chosen ? (
        <Section>
          <EmptyState>{t(ranking?.outcome === 'no-feasible' ? 'planner.noFeasible' : 'planner.noTarget')}</EmptyState>
        </Section>
      ) : (
        <>
          <Section>
            <p className="small muted">
              {communityName(state.selectedCommunity, lang)} · {t(`common.modelLong.${chosen.scenario.model}` as TKey)} · <span className="mono">{chosen.scenario.id}</span>
            </p>
            <div className="kpis">
              <Kpi value={reachGain === null ? '—' : `${reachGain >= 0 ? '+' : ''}${reachGain}`} label={t('impact.reachGain')} sub={t('impact.badge')} />
              <Kpi value={chosen.scenario.costs?.perReachable == null ? '—' : `${t('common.aed')} ${fmt(chosen.scenario.costs.perReachable, 2)}`} label={t('impact.costPerReach')} sub={t('impact.badge')} />
              <Kpi value={fmt(pkm)} label={t('impact.passengerKm')} sub={t('impact.passengerKmNote')} />
            </div>
          </Section>
          <Section title={t('impact.scaleTitle', { n: scaleLearners })}>
            <p className="small muted">
              {t('impact.scaleNote', { w: workshops, c: tpl.plannedCohort })} <SourceRefs ids={['S12', 'EST-01']} />
            </p>
            <div className="table-wrap" tabIndex={0}>
              <table className="table">
                <thead>
                  <tr>
                    <th>{t('planner.statusLabel')}</th>
                    <th className="num">{t('planner.gross')}</th>
                    <th className="num">× {workshops}</th>
                  </tr>
                </thead>
                <tbody>
                  {DELIVERY_MODELS.map((m) => {
                    const g = ranking?.bestByModel[m]?.scenario.costs?.gross ?? null;
                    return (
                      <tr key={m}>
                        <td>{t(`common.model.${m}` as TKey)}</td>
                        <td className="num mono">{fmt(g)}</td>
                        <td className="num mono">{fmt(linearProjection(g, workshops))}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Section>
          <Section title={t('impact.measuredTitle')}>
            <EmptyState>{t('impact.measuredEmpty')}</EmptyState>
            <p className="small muted">{t('impact.p1')}</p>
            <div>
              <button type="button" className="btn btn-secondary" onClick={download}>
                <Download size={16} aria-hidden="true" /> {t('impact.download')}
              </button>
            </div>
          </Section>
        </>
      )}
    </>
  );
}
