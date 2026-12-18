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
      <PageHeader index="02" eyebrow="WASL Connect" title={t('connect.title')} lede={t('connect.lede')} />
      <section className="mediation" aria-labelledby="med-h">
        <div className="container mediation-grid">
          <div>
            <h2 id="med-h" className="label">
              {t('connect.howTitle')}
            </h2>
            <p className="row small" style={{ margin: 0 }}>
              <ShieldCheck size={16} aria-hidden="true" />
              {t('connect.safeguarding')}
            </p>
          </div>
          <ol className="med-chain list-plain">
            <li>
              <span className="n">A</span>
              {t('connect.how1')}
            </li>
            <li className="hub">
              <span className="n">B</span>
              {t('connect.how2')}
            </li>
            <li>
              <span className="n">C</span>
              {t('connect.how3')}
            </li>
          </ol>
        </div>
      </section>
      <section className="block">
        <div className="container stack">
          <div className="assume-grid connect-filters">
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
          <h2 className="section-title">{t('connect.compatTitle', { template: lang === 'ar' ? template.titleAr : template.titleEn })}</h2>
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
                <li key={e.id} className="dossier" data-reveal="">
                  <div className="dossier-id">
                    <div className="monogram" aria-hidden="true">
                      {(/Expert\s+([A-Z])\b/.exec(e.displayName)?.[1] ?? e.displayName.replace(/^DEMO\s*/i, '').charAt(0)).toUpperCase()}
                    </div>
                    <h3>{e.displayName}</h3>
                    <div className="row" style={{ gap: 6 }}>
                      <span className="tag">{e.id}</span>
                      <OriginBadge origin={e.origin} />
                    </div>
                    <p className="xs muted" style={{ margin: 0 }}>
                      {org ? (lang === 'ar' ? org.nameAr : org.nameEn) : e.orgId} · {t(`connect.participation.${e.participation}` as TKey)}
                    </p>
                  </div>
                  <div className="dossier-body">
                    <p className="bio">{lang === 'ar' ? e.bioAr : e.bioEn}</p>
                    <dl className="opp-meta">
                      <div>
                        <dt>{t('connect.expertise')}</dt>
                        <dd>{e.expertiseTopicIds.map((x) => topicName(x, lang)).join(' · ')}</dd>
                      </div>
                      <div>
                        <dt>{t('connect.stages')}</dt>
                        <dd>{t('common.grades', { from: e.stages[0], to: e.stages[1] })}</dd>
                      </div>
                      <div>
                        <dt>{t('common.formats')}</dt>
                        <dd>{e.formats.map((f) => t(`common.format.${f}` as TKey)).join(' · ')}</dd>
                      </div>
                      <div>
                        <dt>{t('connect.rate')}</dt>
                        <dd className="mono">{e.hourlyRateAed === null ? t('common.unknown') : `${t('common.aed')} ${fmt(e.hourlyRateAed)}${t('connect.perHour')}`}</dd>
                      </div>
                      <div>
                        <dt>{t('common.community')}</dt>
                        <dd>{e.baseCommunityId ? communityName(e.baseCommunityId, lang) : t('common.outsideRegion')}</dd>
                      </div>
                    </dl>
                    <div className="row" style={{ marginBlockStart: 'var(--s-4)' }}>
                      <button type="button" className="btn btn-sm" onClick={() => setNote(e.id)} aria-describedby={note === e.id ? `note-${e.id}` : undefined}>
                        {t('connect.mediate')}
                      </button>
                      <span className="badge b-unverified">{t('status.planned')} · P1</span>
                    </div>
                    {note === e.id && (
                      <p id={`note-${e.id}`} className="callout small" role="status" style={{ marginBlockStart: 'var(--s-3)' }}>
                        {t('connect.mediateNote')}
                      </p>
                    )}
                  </div>
                  <div className="dossier-trust">
                    <p className="label">{t('connect.trustTitle')}</p>
                    <ul className="list-plain trust-list">
                      <li>
                        <span>{t('connect.qualification')}</span> <CheckBadge state={e.qualification} />
                      </li>
                      <li>
                        <span>{t('connect.safeguardingCheck')}</span> <CheckBadge state={e.safeguardingCheck} />
                      </li>
                      <li>
                        <span>{t('connect.availability')}</span> <CheckBadge state={e.availability} />
                      </li>
                    </ul>
                    <p className="label" style={{ marginBlockStart: 'var(--s-4)' }}>
                      {t('connect.fitTitle')}
                    </p>
                    <ul className="list-plain fit-list">
                      {perModel.map((p) => (
                        <li key={p.m} className={`fit-${p.status}`}>
                          <span className="fit-bar" aria-hidden="true" />
                          <span className="small">{t(`common.model.${p.m}` as TKey)}</span>
                          <span className={`badge ${p.status === 'compatible' ? 's-feasible' : p.status === 'conditional' ? 's-conditional' : 's-infeasible'}`}>
                            {t(p.status === 'compatible' ? 'connect.compatible' : p.status === 'conditional' ? 'connect.conditional' : 'connect.incompatible')}
                          </span>
                          {p.fail.length > 0 && (
                            <span className="xs muted fit-why">
                              {p.fail.map((c) => t(`check.${c.id}` as TKey, { format: t(`common.format.${String(c.params.format ?? 'in-person')}` as TKey) })).join('; ')}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ul>
          <h2 className="section-title">{t('connect.orgs')}</h2>
          <div className="table-wrap" tabIndex={0}>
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
