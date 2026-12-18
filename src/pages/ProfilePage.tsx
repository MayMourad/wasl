import { Link } from 'react-router-dom';
import { EmptyState, OriginBadge, PageHeader } from '../components/ui';
import { communityName, topicName } from '../data';
import { useT, type TKey } from '../localisation/i18n';
import { useAppState } from '../services/AppState';

export function ProfilePage() {
  const { t, lang } = useT();
  const { state, myRequests, demand, dispatch } = useAppState();

  const statusOf = (id: string): 'M' | 'U' | 'X' | 'ineligible' => {
    for (const g of demand.groups) {
      const c = g.classifications.find((x) => x.request.id === id);
      if (c) return c.status;
    }
    return 'ineligible';
  };

  const sorted = myRequests.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <>
      <PageHeader eyebrow="WASL Discover" title={t('profile.title')} lede={t('profile.lede')}>
        <p className="small">
          {t('profile.id')}: <span className="mono">{state.learnerId}</span>
        </p>
      </PageHeader>
      <section className="block">
        <div className="container narrow stack">
          {sorted.length === 0 ? (
            <EmptyState>
              <p>{t('profile.empty')}</p>
              <Link to="/discover/request" className="btn btn-primary btn-sm">
                {t('discover.cta')}
              </Link>
            </EmptyState>
          ) : (
            <ul className="list-plain">
              {sorted.map((r) => {
                const status = r.withdrawn ? 'withdrawn' : r.superseded ? null : statusOf(r.id);
                return (
                  <li key={r.id} className="entry" style={{ opacity: r.superseded ? 0.6 : 1 }}>
                    <div className="spread">
                      <h2 style={{ fontSize: 'var(--fs-lg)' }}>
                        {topicName(r.topicId, lang)} · {communityName(r.communityId, lang)}
                      </h2>
                      <OriginBadge origin="simulated" />
                    </div>
                    <dl className="dl-grid">
                      <dt>{t('profile.submitted')}</dt>
                      <dd className="mono">{new Date(r.createdAt).toLocaleString(lang === 'ar' ? 'ar-AE' : 'en-GB')}</dd>
                      <dt>{t('request.grade')}</dt>
                      <dd>{r.grade}</dd>
                      <dt>{t('request.maxTravel')}</dt>
                      <dd>{r.maxTravelMin === null ? t('common.unknown') : t('request.maxTravelHint', { n: r.maxTravelMin })}</dd>
                      <dt>{t('request.availability')}</dt>
                      <dd>{r.availability ? r.availability.map((s) => t(`common.slot.${s}` as TKey)).join(' · ') : t('common.unknown')}</dd>
                      <dt>{t('common.status')}</dt>
                      <dd>
                        <strong>{r.superseded && !r.withdrawn ? t('profile.superseded') : t(`profile.status.${status}` as TKey)}</strong>
                      </dd>
                    </dl>
                    {!r.superseded && !r.withdrawn && (
                      <button type="button" className="btn btn-ghost btn-sm" style={{ marginBlockStart: 'var(--s-2)' }} onClick={() => dispatch({ type: 'withdraw', requestId: r.id })}>
                        {t('profile.withdraw')}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
