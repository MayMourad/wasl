import { EmptyState, Meter, PageHeader, SourceRefs } from '../../components/ui';
import { DELIVERY_MODELS, type LearnerAccessFactor } from '../../intelligence';
import { fmt, useT, type TKey } from '../../localisation/i18n';
import { useAppState } from '../../services/AppState';
import { GroupSelect, Section } from './shared';

const FACTORS: LearnerAccessFactor[] = ['eligibility', 'travel', 'transport', 'schedule', 'access', 'format'];

export default function AccessibilityPage() {
  const { t } = useT();
  const { planner } = useAppState();
  const best = planner?.ranking.bestByModel;
  const cols = DELIVERY_MODELS.map((m) => ({ m, s: best?.[m]?.scenario ?? null }));
  const learners = planner?.context.learners ?? [];

  return (
    <>
      <PageHeader index="05" eyebrow="WASL Insights" title={t('access.title')} lede={t('access.lede')}>
        <GroupSelect id="acc-group" label={t('access.group')} />
      </PageHeader>
      {!planner || learners.length === 0 ? (
        <Section>
          <EmptyState>{t('planner.noTarget')}</EmptyState>
        </Section>
      ) : (
        <>
          <Section>
            <div className="grid-3">
              {cols.map(({ m, s }) => (
                <div key={m} className="panel stack">
                  <h2 style={{ fontSize: 'var(--fs-lg)' }}>{t(`common.modelLong.${m}` as TKey)}</h2>
                  {s?.access ? (
                    <>
                      <Meter value={s.access.aci} label={`${t('planner.aci')}: ${fmt(s.access.aci, 2)}%`} tone={m === 'centralised' ? 'sand' : m === 'local' ? 'olive' : 'terra'} />
                      <p className="small">{t('planner.reach.of', { r: s.access.reachable, t: s.access.target })}</p>
                      {s.access.unknown > 0 && <p className="xs muted">{t('access.range', { lower: fmt(s.access.aciLower, 1), upper: fmt(s.access.aciUpper, 1), n: s.access.unknown })}</p>}
                      {s.access.beyondCapacity > 0 && (
                        <p className="xs muted">
                          {t('access.beyond')}: {s.access.beyondCapacity}
                        </p>
                      )}
                      <p className="xs muted mono">{s.id}</p>
                    </>
                  ) : (
                    <p className="muted small">{t('planner.noScenario')}</p>
                  )}
                </div>
              ))}
            </div>
          </Section>
          <Section title={t('access.factorTitle')}>
            <div className="table-wrap" tabIndex={0}>
              <table className="table">
                <thead>
                  <tr>
                    <th>{t('demand.col.flags')}</th>
                    {cols.map(({ m }) => (
                      <th key={m} className="num">
                        {t(`common.model.${m}` as TKey)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {FACTORS.map((f) => (
                    <tr key={f}>
                      <td>{t(`access.factor.${f}` as TKey)}</td>
                      {cols.map(({ m, s }) => (
                        <td key={m} className="num mono">
                          {s?.access ? (s.access.failCounts[f] ?? 0) : '—'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="xs muted">
              <SourceRefs ids={['SYN-01', 'EST-02']} />
            </p>
          </Section>
          <Section title={t('access.matrixTitle')}>
            <p className="small muted">{t('access.matrixNote')}</p>
            <div className="table-wrap" tabIndex={0} style={{ maxHeight: 460, overflowY: 'auto' }}>
              <table className="table reach-grid">
                <thead>
                  <tr>
                    <th>{t('access.learner')}</th>
                    {cols.map(({ m }) => (
                      <th key={m} className="num">
                        {t(`common.model.${m}` as TKey)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {learners.map((l) => (
                    <tr key={l.id}>
                      <td className="mono xs">{l.learnerId}</td>
                      {cols.map(({ m, s }) => {
                        const a = s?.access?.learners.find((x) => x.learnerId === l.learnerId);
                        if (!a) return <td key={m} className="num">—</td>;
                        const sym = a.state === 'reachable' ? '●' : a.state === 'unknown' ? '?' : '○';
                        const why = [...a.failed, ...a.unknown].map((f) => t(`access.factor.${f}` as TKey)).join(', ');
                        return (
                          <td key={m} className="num" title={why || undefined}>
                            <span className={a.state === 'reachable' ? 'sym-yes' : a.state === 'unknown' ? 'sym-unk' : 'sym-no'} aria-hidden="true">
                              {sym}
                            </span>
                            <span className="visually-hidden">
                              {t(a.state === 'reachable' ? 'check.state.pass' : a.state === 'unknown' ? 'check.state.unknown' : 'check.state.fail')}
                              {why ? `: ${why}` : ''}
                            </span>
                            {a.state === 'reachable' && !a.withinCapacity && <span className="xs muted"> *</span>}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="xs muted">* {t('access.beyond')}</p>
          </Section>
        </>
      )}
    </>
  );
}
