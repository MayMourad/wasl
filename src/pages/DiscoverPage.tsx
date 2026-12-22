import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { EmptyState, OriginBadge, PageHeader, SourceRefs } from '../components/ui';
import { communityName, dataset, topicName } from '../data';
import { fmt, useT, type TKey } from '../localisation/i18n';
import { useAppState } from '../services/AppState';
import type { CommunityId, DeliveryFormat } from '../types';

export function DiscoverPage() {
  const { t, lang } = useT();
  const { myRequests } = useAppState();
  const [q, setQ] = useState('');
  const [topic, setTopic] = useState('');
  const [community, setCommunity] = useState<CommunityId | ''>('');
  const [format, setFormat] = useState<DeliveryFormat | ''>('');
  const [grade, setGrade] = useState<number | ''>('');

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return dataset.opportunities.filter((o) => {
      if (topic && o.topicId !== topic) return false;
      if (community && o.communityId !== community && !(o.eligibleCommunities === null && o.communityId === null)) return false;
      if (format && !o.formats.includes(format)) return false;
      if (grade !== '' && (grade < o.minGrade || grade > o.maxGrade)) return false;
      if (needle) {
        const hay = `${o.titleEn} ${o.titleAr} ${o.summaryEn} ${o.summaryAr} ${topicName(o.topicId, 'en')}`.toLowerCase();
        const alias = dataset.topics.find((tp) => tp.id === o.topicId)?.aliases.join(' ') ?? '';
        if (!hay.includes(needle) && !alias.includes(needle)) return false;
      }
      return true;
    });
  }, [q, topic, community, format, grade]);

  const clear = () => {
    setQ('');
    setTopic('');
    setCommunity('');
    setFormat('');
    setGrade('');
  };

  const journey: TKey[] = ['discover.j1', 'discover.j2', 'discover.j3'];
  const openCount = myRequests.filter((r) => !r.superseded).length;

  return (
    <>
      <PageHeader index="01" eyebrow="WASL Discover" title={t('discover.title')} lede={t('discover.lede')}>
        <div className="row">
          <Link to="/discover/request" className="btn btn-primary">
            {t('discover.cta')}
            <ArrowRight size={16} className="arrow" aria-hidden="true" />
          </Link>
          {openCount > 0 && <Link to="/profile">{t('nav.profile')} ({openCount})</Link>}
        </div>
      </PageHeader>

      <section className="journey" aria-labelledby="journey-h">
        <div className="container journey-grid">
          <h2 id="journey-h" className="label">
            {t('discover.journeyTitle')}
          </h2>
          <ol className="journey-steps list-plain">
            {journey.map((k, i) => (
              <li key={k}>
                <span className="n">{String(i + 1).padStart(2, '0')}</span>
                <span>{t(k)}</span>
              </li>
            ))}
          </ol>
          <Link to="/discover/request" className="link-arrow">
            {t('discover.journeyCta')} <ArrowRight size={18} className="flip-rtl" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="discover">
        <div className="container discover-grid">
          <form className="filters" role="search" onSubmit={(e) => e.preventDefault()}>
            <p className="label">{t('discover.filtersTitle')}</p>
            <div className="field">
              <label htmlFor="q">{t('common.search')}</label>
              <div style={{ position: 'relative' }}>
                <Search size={16} aria-hidden="true" style={{ position: 'absolute', insetInlineStart: 12, top: 15, color: 'var(--text-2)' }} />
                <input id="q" className="input" style={{ paddingInlineStart: 36 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('discover.searchPlaceholder')} />
              </div>
            </div>
            <div className="field">
              <label htmlFor="f-topic">{t('discover.filterTopic')}</label>
              <select id="f-topic" className="input" value={topic} onChange={(e) => setTopic(e.target.value)}>
                <option value="">{t('common.all')}</option>
                {dataset.topics
                  .filter((tp) => tp.parentId)
                  .map((tp) => (
                    <option key={tp.id} value={tp.id}>
                      {lang === 'ar' ? tp.nameAr : tp.nameEn}
                    </option>
                  ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="f-com">{t('discover.filterCommunity')}</label>
              <select id="f-com" className="input" value={community} onChange={(e) => setCommunity(e.target.value as CommunityId | '')}>
                <option value="">{t('common.all')}</option>
                {dataset.communities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {lang === 'ar' ? c.nameAr : c.nameEn}
                  </option>
                ))}
              </select>
            </div>
            <fieldset>
              <legend>{t('discover.filterFormat')}</legend>
              <div className="choice-grid">
                {(['', 'in-person', 'remote', 'hybrid'] as const).map((f) => (
                  <label key={f || 'all'} className="choice">
                    <input type="radio" name="f-fmt" checked={format === f} onChange={() => setFormat(f)} />
                    <span>{f ? t(`common.format.${f}` as TKey) : t('common.all')}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="field">
              <label htmlFor="f-grade">{t('discover.filterGrade')}</label>
              <select id="f-grade" className="input" value={grade} onChange={(e) => setGrade(e.target.value === '' ? '' : Number(e.target.value))}>
                <option value="">{t('common.all')}</option>
                {[6, 7, 8, 9, 10, 11, 12].map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={clear}>
              {t('common.clearFilters')}
            </button>
          </form>

          <div className="opps">
            <div className="opps-head">
              <p className="count" aria-live="polite">
                <span className="num">{String(results.length).padStart(2, '0')}</span> {t('common.results', { n: results.length })}
              </p>
            </div>
            {results.length === 0 ? (
              <EmptyState>
                <p>{t('common.noResults')}</p>
                <p className="small">{t('discover.emptyCta')}</p>
                <Link to="/discover/request" className="btn btn-primary btn-sm">
                  {t('discover.cta')}
                </Link>
              </EmptyState>
            ) : (
              <ul className="list-plain">
                {results.map((o, i) => (
                  <li key={o.id} className="opp" data-reveal="" style={{ ['--i' as string]: Math.min(i, 6) }}>
                    <div className="opp-main">
                      <p className="opp-kicker">
                        <span>{topicName(o.topicId, lang)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{communityName(o.communityId, lang)}</span>
                      </p>
                      <h2>{lang === 'ar' ? o.titleAr : o.titleEn}</h2>
                      <p className="opp-summary">{lang === 'ar' ? o.summaryAr : o.summaryEn}</p>
                      <dl className="opp-meta">
                        <div>
                          <dt>{t('discover.venue')}</dt>
                          <dd>{o.venueLabel}</dd>
                        </div>
                        <div>
                          <dt>{t('common.grades', { from: o.minGrade, to: o.maxGrade })}</dt>
                          <dd>{o.formats.map((f) => t(`common.format.${f}` as TKey)).join(' · ')}</dd>
                        </div>
                        <div>
                          <dt>{t('discover.fee')}</dt>
                          <dd>{o.feeAed === null ? t('common.unknown') : o.feeAed === 0 ? t('discover.free') : `${t('common.aed')} ${fmt(o.feeAed)}`}</dd>
                        </div>
                        {o.slots && (
                          <div>
                            <dt>{t('discover.dates')}</dt>
                            <dd>
                              {o.slots.map((sl) => t(`common.slot.${sl}` as TKey)).join(' · ')}
                              {o.dates ? ` — ${o.dates}` : ''}
                            </dd>
                          </div>
                        )}
                        <div>
                          <dt>{t('common.status')}</dt>
                          <dd>{t(`discover.status.${o.status}` as TKey)}</dd>
                        </div>
                      </dl>
                    </div>
                    <aside className="opp-side">
                      <div className="seats">
                        <span className="v num">{o.seats === null ? '—' : fmt(o.seats)}</span>
                        <span className="xs muted">{o.seats === null ? t('discover.seatsUnknown') : t('discover.seats')}</span>
                      </div>
                      <div className="row" style={{ gap: 6 }}>
                        <OriginBadge origin={o.origin} />
                        <span className="tag">{o.id}</span>
                      </div>
                      <p className="xs muted" style={{ margin: 0 }}>
                        {o.includedInMatching ? t('discover.matchingNote') : t('discover.referenceOnly')}
                      </p>
                      <SourceRefs ids={o.sourceIds} />
                    </aside>
                  </li>
                ))}
              </ul>
            )}
            <div className="need-band">
              <p className="empty-cta">{t('discover.emptyCta')}</p>
              <Link to="/discover/request" className="btn btn-primary">
                {t('discover.cta')}
                <ArrowRight size={16} className="arrow" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
