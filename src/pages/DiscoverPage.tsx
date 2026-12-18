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

  return (
    <>
      <PageHeader eyebrow="WASL Discover" title={t('discover.title')} lede={t('discover.lede')}>
        <div className="row" style={{ marginBlockStart: 'var(--s-4)' }}>
          <Link to="/discover/request" className="btn btn-primary">
            {t('discover.cta')}
            <ArrowRight size={16} className="flip-rtl" aria-hidden="true" />
          </Link>
          {myRequests.length > 0 && <Link to="/profile">{t('nav.profile')} ({myRequests.filter((r) => !r.superseded).length})</Link>}
        </div>
      </PageHeader>
      <section className="block">
        <div className="container stack">
          <form className="assume-grid" role="search" onSubmit={(e) => e.preventDefault()}>
            <div className="field" style={{ gridColumn: '1 / -1' }}>
              <label htmlFor="q">{t('common.search')}</label>
              <div style={{ position: 'relative' }}>
                <Search size={16} aria-hidden="true" style={{ position: 'absolute', insetInlineStart: 12, top: 14, color: 'var(--text-2)' }} />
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
            <div className="field">
              <label htmlFor="f-fmt">{t('discover.filterFormat')}</label>
              <select id="f-fmt" className="input" value={format} onChange={(e) => setFormat(e.target.value as DeliveryFormat | '')}>
                <option value="">{t('common.all')}</option>
                {(['in-person', 'remote', 'hybrid'] as const).map((f) => (
                  <option key={f} value={f}>
                    {t(`common.format.${f}` as TKey)}
                  </option>
                ))}
              </select>
            </div>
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
          </form>
          <div className="spread">
            <p className="small muted" aria-live="polite" style={{ margin: 0 }}>
              {t('common.results', { n: results.length })}
            </p>
            <button type="button" className="btn btn-ghost btn-sm" onClick={clear}>
              {t('common.clearFilters')}
            </button>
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
              {results.map((o) => (
                <li key={o.id} className="entry">
                  <div className="spread">
                    <h2 style={{ fontSize: 'var(--fs-lg)' }}>{lang === 'ar' ? o.titleAr : o.titleEn}</h2>
                    <div className="row" style={{ gap: 6 }}>
                      <span className="tag">{o.id}</span>
                      <OriginBadge origin={o.origin} />
                    </div>
                  </div>
                  <p className="small" style={{ marginBlockEnd: 'var(--s-3)' }}>
                    {lang === 'ar' ? o.summaryAr : o.summaryEn}
                  </p>
                  <dl className="meta">
                    <div>
                      <dt>{t('common.topic')}</dt>
                      <dd style={{ margin: 0 }}>{topicName(o.topicId, lang)}</dd>
                    </div>
                    <div>
                      <dt>{t('discover.venue')}</dt>
                      <dd style={{ margin: 0 }}>
                        {o.venueLabel} · {communityName(o.communityId, lang)}
                      </dd>
                    </div>
                    <div>
                      <dt>{t('common.status')}</dt>
                      <dd style={{ margin: 0 }}>{t(`discover.status.${o.status}` as TKey)}</dd>
                    </div>
                    <div>
                      <dt>{t('common.grades', { from: o.minGrade, to: o.maxGrade })}</dt>
                      <dd style={{ margin: 0 }}>{o.formats.map((f) => t(`common.format.${f}` as TKey)).join(' · ')}</dd>
                    </div>
                    <div>
                      <dt>{t('discover.seats')}</dt>
                      <dd style={{ margin: 0 }} className="mono">
                        {o.seats === null ? t('discover.seatsUnknown') : fmt(o.seats)}
                      </dd>
                    </div>
                    <div>
                      <dt>{t('discover.fee')}</dt>
                      <dd style={{ margin: 0 }}>{o.feeAed === null ? t('common.unknown') : o.feeAed === 0 ? t('discover.free') : `${t('common.aed')} ${fmt(o.feeAed)}`}</dd>
                    </div>
                    {o.slots && (
                      <div>
                        <dt>{t('discover.dates')}</dt>
                        <dd style={{ margin: 0 }}>{o.slots.map((s) => t(`common.slot.${s}` as TKey)).join(' · ')}{o.dates ? ` — ${o.dates}` : ''}</dd>
                      </div>
                    )}
                  </dl>
                  <div className="row xs muted" style={{ marginBlockStart: 'var(--s-2)', gap: 8 }}>
                    <span>{o.includedInMatching ? t('discover.matchingNote') : t('discover.referenceOnly')}</span>
                    <SourceRefs ids={o.sourceIds} />
                  </div>
                </li>
              ))}
            </ul>
          )}
          <div className="callout">
            <p style={{ margin: 0 }}>{t('discover.emptyCta')}</p>
            <Link to="/discover/request">{t('discover.cta')}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
