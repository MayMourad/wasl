import { useNavigate } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartWithTable, EmptyState, OriginBadge, PageHeader, SourceRefs } from '../../components/ui';
import { communityName, topicName } from '../../data';
import { discloseCount } from '../../intelligence';
import { fmt, useT, type TKey } from '../../localisation/i18n';
import { useAppState } from '../../services/AppState';
import { ModeSwitch, Section } from './shared';

export default function DemandPage() {
  const { t, lang } = useT();
  const { demand, dispatch } = useAppState();
  const navigate = useNavigate();
  const groups = demand.groups.filter((g) => g.topicId === 'TOP-AIR');
  const cell = (n: number) => {
    const d = discloseCount(n, demand.mode);
    return d.suppressed ? '<5' : String(d.value);
  };
  const chartData = groups.map((g) => ({ name: communityName(g.communityId, lang), M: g.M, U: g.U, X: g.X }));
  const volumeRank = new Map(
    demand.priorities
      .slice()
      .sort((a, b) => b.group.D - a.group.D || a.group.key.localeCompare(b.group.key))
      .map((p, i) => [p.group.key, i + 1]),
  );
  const rtl = lang === 'ar';

  return (
    <>
      <PageHeader index="05" eyebrow="WASL Insights" title={t('demand.title')} lede={t('demand.lede')}>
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
              <OriginBadge origin={demand.mode === 'synthetic' ? 'simulated' : 'reported'} /> <SourceRefs ids={['SYN-01']} />
            </div>
            <ChartWithTable
              title={t('demand.chartTitle')}
              summary={groups.map((g) => `${communityName(g.communityId, lang)}: M ${g.M}, U ${g.U}, X ${g.X}`).join('; ')}
              chart={
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                    <CartesianGrid stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="name" reversed={rtl} tick={{ fontSize: 12, fill: 'var(--text-2)' }} interval={0} />
                    <YAxis orientation={rtl ? 'right' : 'left'} tick={{ fontSize: 12, fill: 'var(--text-2)' }} allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="M" name={t('insights.kpiM')} stackId="d" fill="#626B46" isAnimationActive={false} />
                    <Bar dataKey="U" name={t('insights.kpiU')} stackId="d" fill="#965341" isAnimationActive={false} />
                    <Bar dataKey="X" name={t('insights.kpiX')} stackId="d" fill="#C9A778" isAnimationActive={false} />
                  </BarChart>
                </ResponsiveContainer>
              }
              table={
                <table className="table">
                  <thead>
                    <tr>
                      <th>{t('common.community')}</th>
                      <th className="num">D</th>
                      <th className="num">M</th>
                      <th className="num">U</th>
                      <th className="num">X</th>
                    </tr>
                  </thead>
                  <tbody>
                    {groups.map((g) => (
                      <tr key={g.key}>
                        <td>{communityName(g.communityId, lang)}</td>
                        <td className="num">{cell(g.D)}</td>
                        <td className="num">{cell(g.M)}</td>
                        <td className="num">{cell(g.U)}</td>
                        <td className="num">{cell(g.X)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              }
            />
          </Section>
          <Section title={t('insights.priorityTitle')}>
            <p className="small muted">{t('insights.priorityNote')}</p>
            <div className="table-wrap" tabIndex={0}>
              <table className="table">
                <caption className="visually-hidden">{t('insights.priorityTitle')}</caption>
                <thead>
                  <tr>
                    <th className="num">{t('demand.col.rank')}</th>
                    <th>{t('common.community')}</th>
                    <th className="num">D / M / U / X</th>
                    <th className="num">{t('demand.col.udi')}</th>
                    <th className="num">{t('demand.col.travel')}</th>
                    <th className="num">{t('demand.col.rpi')}</th>
                    <th className="num">{t('demand.col.volume')}</th>
                    <th>{t('demand.col.flags')}</th>
                    <th>
                      <span className="visually-hidden">{t('demand.selectGroup')}</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {demand.priorities.map((p) => {
                    const g = p.group;
                    const flags: string[] = [];
                    if (p.rpi.smallSample) flags.push(t('demand.flag.small'));
                    if (p.rpi.status === 'evidence-review') flags.push(`${t('demand.flag.review')}: ${t(`demand.reason.${p.rpi.reason}` as TKey)}`);
                    if (p.rpi.status === 'no-intervention') flags.push(t('demand.flag.none'));
                    if (!g.coverageComplete) flags.push(t('demand.flag.coverage'));
                    return (
                      <tr key={g.key}>
                        <td className="num mono">{p.rank ?? '—'}</td>
                        <td>
                          {communityName(g.communityId, lang)}
                          <div className="xs muted">{topicName(g.topicId, lang)}</div>
                        </td>
                        <td className="num mono">
                          {cell(g.D)} / {cell(g.M)} / {cell(g.U)} / {cell(g.X)}
                        </td>
                        <td className="num mono">{g.udi.value === null ? '—' : fmt(g.udi.value, 1)}</td>
                        <td className="num mono">{g.travelMedianMin === null ? '—' : `${fmt(g.travelMedianMin)} ${t('common.minutes')}`}</td>
                        <td className="num mono">
                          {fmt(p.rpi.value, 2)}
                          {p.rpi.components && <div className="xs muted">{t('demand.components', { v: fmt(p.rpi.components.V, 2), g: fmt(p.rpi.components.G, 2), t: fmt(p.rpi.components.T, 2) })}</div>}
                        </td>
                        <td className="num mono">{volumeRank.get(g.key)}</td>
                        <td className="xs">{flags.length ? flags.join(' · ') : '—'}</td>
                        <td>
                          {g.topicId === 'TOP-AIR' && g.U + g.X > 0 && (
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => {
                                dispatch({ type: 'community', communityId: g.communityId });
                                navigate('/insights/planner');
                              }}
                            >
                              {t('demand.selectGroup')}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Section>
          <Section title={t('demand.explainTitle')}>
            <p>{t('demand.explain')}</p>
            <p className="small mono" dir="ltr">
              RPI = 100 × [0.45 · min(U/30, 1) + 0.35 · U/(D − X) + 0.20 · min(T/90, 1)]
            </p>
            <p className="small muted">
              {t('demand.travelNote')} <SourceRefs ids={['S09', 'EST-02', 'POL-02']} />
            </p>
          </Section>
        </>
      )}
    </>
  );
}
