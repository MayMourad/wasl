import { useMemo, useState } from 'react';
import { Search, ShieldCheck } from 'lucide-react';
import { CheckBadge, OriginBadge, PageHeader, SourceRefs } from '../components/ui';
import { communityName, dataset, topicName } from '../data';
import { DELIVERY_MODELS, expertChecks, resolveExpert } from '../intelligence';
import { fmt, useT, type TKey } from '../localisation/i18n';
import { useAppState } from '../services/AppState';

export default function ConnectPage() {
  const { t, lang } = useT();
  const { state } = useAppState();
  const [q, setQ] = useState('');
  const [topic, setTopic] = useState('');
  const [note, setNote] = useState<string | null>(null);
  const template = dataset.templates[0]!;

  const experts = useMemo(
    () =>
      dataset.experts
        .map((e) => resolveExpert(e, state.assumptions))
        .filter((e) => (!topic || e.expertiseTopicIds.includes(topic)) && (!q || `${e.displayName} ${e.bioEn} ${e.bioAr}`.toLowerCase().includes(q.toLowerCase()))),
    [q, topic, state.assumptions],
  );

  return (
    <>
      <PageHeader eyebrow="WASL Connect" title={t('connect.title')} lede={t('connect.lede')} />
      <section className="block">
        <div className="container stack">
          <p className="callout equity row small">
            <ShieldCheck size={16} aria-hidden="true" />
            {t('connect.safeguarding')}
          </p>
          <div className="assume-grid">
            <div className="field">
              <label htmlFor="c-q">{t('common.search')}</label>
              <div style={{ position: 'relative' }}>
                <Search size={16} aria-hidden="true" style={{ position: 'absolute', insetInlineStart: 12, top: 14, color: 'var(--text-2)' }} />
                <input id="c-q" className="input" style={{ paddingInlineStart: 36 }} value={q} onChange={(e) => setQ(e.target.value)} />
              </div>
            </div>
            <div className="field">
              <label htmlFor="c-topic">{t('discover.filterTopic')}</label>
              <select id="c-topic" className="input" value={topic} onChange={(e) => setTopic(e.target.value)}>
                <option value="">{t('common.all')}</option>
                {dataset.topics.map((tp) => (
                  <option key={tp.id} value={tp.id}>
                    {lang === 'ar' ? tp.nameAr : tp.nameEn}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <h2 style={{ fontSize: 'var(--fs-lg)' }}>{t('connect.compatTitle', { template: lang === 'ar' ? template.titleAr : template.titleEn })}</h2>
          <ul className="list-plain">
            {experts.map((e) => {
              const perModel = DELIVERY_MODELS.map((m) => {
                const checks = expertChecks(e, template, m, state.assumptions.models[m].slots);
                const fail = checks.filter((c) => c.state === 'fail');
                const unk = checks.filter((c) => c.state === 'unknown');
                return { m, status: fail.length ? 'incompatible' : unk.length ? 'conditional' : 'compatible', fail, unk };
              });
              const org = dataset.organisations.find((o) => o.id === e.orgId);
              return (
                <li key={e.id} className="entry">
                  <div className="spread">
                    <h3 style={{ fontSize: 'var(--fs-lg)' }}>{e.displayName}</h3>
                    <div className="row" style={{ gap: 6 }}>
                      <span className="tag">{e.id}</span>
                      <OriginBadge origin={e.origin} />
                    </div>
                  </div>
                  <p className="small">{lang === 'ar' ? e.bioAr : e.bioEn}</p>
                  <div className="grid-2" style={{ gap: 'var(--s-4)' }}>
                    <dl className="dl-grid">
                      <dt>{t('connect.expertise')}</dt>
                      <dd>{e.expertiseTopicIds.map((x) => topicName(x, lang)).join(' · ')}</dd>
                      <dt>{t('connect.stages')}</dt>
                      <dd>{t('common.grades', { from: e.stages[0], to: e.stages[1] })}</dd>
                      <dt>{t('common.formats')}</dt>
                      <dd>{e.formats.map((f) => t(`common.format.${f}` as TKey)).join(' · ')}</dd>
                      <dt>{t('connect.rate')}</dt>
                      <dd className="mono">{e.hourlyRateAed === null ? t('common.unknown') : `${t('common.aed')} ${fmt(e.hourlyRateAed)}${t('connect.perHour')}`}</dd>
                      <dt>{t('common.community')}</dt>
                      <dd>{e.baseCommunityId ? communityName(e.baseCommunityId, lang) : t('common.outsideRegion')}</dd>
                      <dt>{t('connect.orgs')}</dt>
                      <dd>
                        {org ? (lang === 'ar' ? org.nameAr : org.nameEn) : e.orgId} <span className="xs muted">({t(`connect.participation.${e.participation}` as TKey)})</span>
                      </dd>
                    </dl>
                    <div className="stack" style={{ gap: 6 }}>
                      <div className="row" style={{ gap: 6 }}>
                        <span className="small">{t('connect.qualification')}</span> <CheckBadge state={e.qualification} />
                      </div>
                      <div className="row" style={{ gap: 6 }}>
                        <span className="small">{t('connect.safeguardingCheck')}</span> <CheckBadge state={e.safeguardingCheck} />
                      </div>
                      <div className="row" style={{ gap: 6 }}>
                        <span className="small">{t('connect.availability')}</span> <CheckBadge state={e.availability} />
                      </div>
                      <table className="table" style={{ marginBlockStart: 6 }}>
                        <tbody>
                          {perModel.map((p) => (
                            <tr key={p.m}>
                              <th scope="row" className="small">
                                {t(`common.model.${p.m}` as TKey)}
                              </th>
                              <td>
                                <span className={`badge ${p.status === 'compatible' ? 's-feasible' : p.status === 'conditional' ? 's-conditional' : 's-infeasible'}`}>
                                  {t(p.status === 'compatible' ? 'connect.compatible' : p.status === 'conditional' ? 'connect.conditional' : 'connect.incompatible')}
                                </span>
                                {p.fail.length > 0 && (
                                  <span className="xs muted" style={{ display: 'block' }}>
                                    {p.fail.map((c) => t(`check.${c.id}` as TKey, { format: t(`common.format.${String(c.params.format ?? 'in-person')}` as TKey) })).join('; ')}
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <div className="row" style={{ marginBlockStart: 'var(--s-3)' }}>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => setNote(e.id)} aria-describedby={note === e.id ? `note-${e.id}` : undefined}>
                      {t('connect.mediate')}
                    </button>
                    <span className="badge b-unverified">{t('status.planned')} · P1</span>
                  </div>
                  {note === e.id && (
                    <p id={`note-${e.id}`} className="callout small" role="status" style={{ marginBlockStart: 'var(--s-3)' }}>
                      {t('connect.mediateNote')}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
          <h2 style={{ fontSize: 'var(--fs-lg)' }}>{t('connect.orgs')}</h2>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>{t('connect.orgs')}</th>
                  <th>{t('common.status')}</th>
                  <th>{t('origin.title')}</th>
                </tr>
              </thead>
              <tbody>
                {dataset.organisations.map((o) => (
                  <tr key={o.id}>
                    <td className="mono xs">{o.id}</td>
                    <td>{lang === 'ar' ? o.nameAr : o.nameEn}</td>
                    <td className="small">{t(`connect.participation.${o.participation}` as TKey)}</td>
                    <td>
                      <OriginBadge origin={o.origin} /> <SourceRefs ids={o.sourceIds} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
