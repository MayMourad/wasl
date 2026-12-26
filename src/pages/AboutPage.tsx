import { PHOTOS } from '../data/imagery';
import { Link } from 'react-router-dom';
import { Lockup } from '../components/Logo';
import { PageHeader } from '../components/ui';
import { useT, type TKey } from '../localisation/i18n';

const TEAM = ['May Ahmed Mourad', 'Shamsa Faris Al Mazrouei', 'Fatima Mohamed Al Mazrouei'];

const STATUS: { level: 'p0' | 'p1' | 'p2'; itemsEn: string[] }[] = [
  {
    level: 'p0',
    itemsEn: [
      'Deterministic intelligence engine (demand, UDI, ACI, RPI, constraints, ESS, CES, DSS, ranking, explanations)',
      'Persistent anonymous demo requests with deduplication',
      'Discover, Connect, Labs, Hubs and Insights on one shared state',
      'Interactive delivery planner with sensitivity analysis',
      'Evidence register with field-level provenance',
      'English and Arabic interface with RTL',
    ],
  },
  {
    level: 'p1',
    itemsEn: ['Institution-mediated introduction workflow', 'Programme review and approval workflow', 'Impact reporting and PDF exports', 'Expanded Arabic content and further fixtures', 'Facility availability workflow'],
  },
  {
    level: 'p2',
    itemsEn: ['Production authentication and permissions', 'Live government and university integrations', 'Licensed remote laboratory access', 'Automated scheduling and bookings', 'Multi-programme resource allocation', 'Longitudinal impact measurement'],
  },
];

export function AboutPage() {
  const { t, lang } = useT();
  return (
    <>
      <PageHeader eyebrow="WASL | وصل" title={t('about.title')} lede={t('about.lede')} />
      <section className="block">
        <div className="container split">
          <div className="stack">
            <Lockup size="lg" showDesignation />
            <p className="serif" style={{ fontSize: '1.6rem', margin: 0 }} lang="en">
              Knowledge beyond distance.
            </p>
          </div>
          <div className="grid-2">
            <div>
              <h2 style={{ fontSize: 'var(--fs-lg)' }}>{t('about.teamTitle')}</h2>
              <ul className="list-plain" lang="en">
                {TEAM.map((n) => (
                  <li key={n} className="entry" style={{ paddingBlock: 'var(--s-3)' }}>
                    {n}
                  </li>
                ))}
              </ul>
              <h2 style={{ fontSize: 'var(--fs-lg)', marginBlockStart: 'var(--s-5)' }}>{t('footer.teacherLabel')}</h2>
              <p>{t('footer.teacher')}</p>
            </div>
            <div>
              <h2 style={{ fontSize: 'var(--fs-lg)' }}>{t('about.schoolTitle')}</h2>
              <img className="school-emblem school-emblem-spaced" src="/brand/adnoc-schools-emblem.svg" width={72} height={72} alt={t('footer.schoolLogo')} loading="lazy" />
              <p>
                <strong>{t('footer.school')}</strong>
                <br />
                <span className="muted small">{t('footer.event')}</span>
              </p>
              <h2 style={{ fontSize: 'var(--fs-lg)', marginBlockStart: 'var(--s-5)' }}>{t('about.milestonesTitle')}</h2>
              <ul className="small" style={{ paddingInlineStart: 18 }}>
                <li>{t('about.m1')}</li>
                <li>{t('about.m2')}</li>
                <li>{t('about.m3')}</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
      <section className="block">
        <div className="container split">
          <div>
            <h2>{t('about.methodTitle')}</h2>
            <p className="small muted">{t('about.policyNote')}</p>
            <Link to="/insights/evidence">{t('footer.methodology')}</Link>
          </div>
          <ol className="reason-list">
            {([1, 2, 3, 4, 5, 6, 7] as const).map((n) => (
              <li key={n}>{t(`about.method${n}` as TKey)}</li>
            ))}
          </ol>
        </div>
      </section>
      <section className="block">
        <div className="container grid-2">
          <div className="callout accent">
            <h2 style={{ fontSize: 'var(--fs-lg)' }}>{t('about.limitsTitle')}</h2>
            <p style={{ margin: 0 }}>{t('about.limits')}</p>
          </div>
          <div className="callout equity">
            <h2 style={{ fontSize: 'var(--fs-lg)' }}>{t('about.aiTitle')}</h2>
            <p style={{ margin: 0 }}>{t('about.aiBody')}</p>
          </div>
        </div>
      </section>
      <section className="block">
        <div className="container">
          <div className="grid-3">
            {STATUS.map((s) => (
              <div key={s.level}>
                <h2 style={{ fontSize: 'var(--fs-lg)' }}>{t(`status.${s.level}` as TKey)}</h2>
                <ul className="small" style={{ paddingInlineStart: 18 }} lang="en">
                  {s.itemsEn.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="block" id="image-credits">
        <div className="container stack">
          <h2 className="section-title">{t('about.imageCredits')}</h2>
          <ul className="list-plain credit-list">
            {Object.values(PHOTOS).map((ph) => (
              <li key={ph.id} className="entry">
                <strong>{lang === 'ar' ? ph.titleAr : ph.titleEn}</strong>
                <span className="small">
                  {ph.author} ·{' '}
                  <a href={ph.licenceUrl} target="_blank" rel="noreferrer">
                    {ph.licence}
                  </a>{' '}
                  ·{' '}
                  <a href={ph.sourceUrl} target="_blank" rel="noreferrer">
                    Wikimedia Commons
                  </a>
                </span>
                <span className="xs muted">{ph.modified}</span>
              </li>
            ))}
          </ul>
          <p className="xs muted">{t('about.imageCreditsNote')}</p>
        </div>
      </section>
    </>
  );
}
