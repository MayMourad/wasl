import { Link } from 'react-router-dom';
import { ArrowRight, ChartColumn, Compass, FlaskConical, Network, Users } from 'lucide-react';
import { ConfluenceHero } from '../components/ConfluenceHero';
import { Kpi, OriginBadge, SourceRefs } from '../components/ui';
import { dataset } from '../data';
import { fmt, useT, type TKey } from '../localisation/i18n';
import { useAppState } from '../services/AppState';

const MODULES: { to: string; key: 'discover' | 'connect' | 'labs' | 'hubs' | 'insights'; Icon: typeof Compass }[] = [
  { to: '/discover', key: 'discover', Icon: Compass },
  { to: '/connect', key: 'connect', Icon: Users },
  { to: '/labs', key: 'labs', Icon: FlaskConical },
  { to: '/hubs', key: 'hubs', Icon: Network },
  { to: '/insights', key: 'insights', Icon: ChartColumn },
];

export function HomePage() {
  const { t, lang } = useT();
  const { demand, planner, dispatch } = useAppState();
  const rec = planner?.ranking.recommended ?? planner?.ranking.provisional ?? null;
  const isMz = planner?.context.communityId === 'MZ';

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <p className="eyebrow">{t('home.eyebrow')}</p>
            <h1>{t('home.title')}</h1>
            <p className="serif tagline" lang="en">
              Knowledge beyond distance.
              <span lang="ar" dir="rtl" style={{ display: 'block', fontFamily: 'var(--font-arabic)', fontStyle: 'normal', fontSize: '0.62em', color: 'var(--text-2)', marginBlockStart: 6 }}>
                المعرفة تتجاوز المسافات
              </span>
            </p>
            <p className="lede">{t('home.lede')}</p>
            <div className="row" style={{ marginBlockStart: 'var(--s-5)' }}>
              <Link to="/discover/request" className="btn btn-primary" onClick={() => dispatch({ type: 'role', role: 'student' })}>
                {t('home.ctaStudent')}
                <ArrowRight size={16} className="flip-rtl" aria-hidden="true" />
              </Link>
              <Link to="/insights/planner" className="btn btn-secondary" onClick={() => dispatch({ type: 'role', role: 'decision-maker' })}>
                {t('home.ctaInstitution')}
              </Link>
            </div>
          </div>
          <ConfluenceHero />
        </div>
      </section>

      <section className="block" aria-labelledby="q">
        <div className="container">
          <h2 id="q" className="visually-hidden">
            {t('home.engineTitle')}
          </h2>
          <p className="question serif" lang={lang}>
            {lang === 'ar' ? <span style={{ fontFamily: 'var(--font-arabic)', fontStyle: 'normal' }}>{t('home.question')}</span> : t('home.question')}
          </p>
        </div>
      </section>

      <section className="block" aria-labelledby="problem">
        <div className="container split">
          <div>
            <p className="eyebrow">01</p>
            <h2 id="problem">{t('home.problemTitle')}</h2>
            <p>{t('home.problemBody')}</p>
            <p className="small muted">{t('home.figuresNote')}</p>
          </div>
          <div>
            <h3 className="visually-hidden">{t('home.figuresTitle')}</h3>
            <div className="figures">
              {dataset.figures.map((f) => (
                <div key={f.id} className="figure-item">
                  <div className="n">{f.display}</div>
                  <div className="small">{lang === 'ar' ? f.labelAr : f.labelEn}</div>
                  <div className="row" style={{ marginBlockStart: 6, gap: 6 }}>
                    <OriginBadge origin={f.origin} />
                    <SourceRefs ids={f.sourceIds} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="block" aria-labelledby="engine">
        <div className="container stack">
          <p className="eyebrow">02</p>
          <h2 id="engine">{t('home.flowTitle')}</h2>
          <p className="lede">{t('home.engineBody')}</p>
          <ol className="flow" style={{ marginBlockStart: 'var(--s-6)' }}>
            {([1, 2, 3, 4, 5, 6] as const).map((n) => (
              <li key={n}>
                <strong>{t(`home.flow${n}` as TKey)}</strong>
                <p className="small muted" style={{ margin: '6px 0 0' }}>
                  {t(`home.flow${n}d` as TKey)}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="block" aria-labelledby="live">
        <div className="container stack">
          <div className="spread">
            <div>
              <p className="eyebrow">03</p>
              <h2 id="live">{t('home.liveTitle')}</h2>
            </div>
            <OriginBadge origin="simulated" />
          </div>
          <p className="small muted">{t('home.liveNote')}</p>
          <div className="kpis">
            <Kpi value={fmt(demand.totals.D)} label={t('home.liveDemand')} />
            <Kpi value={fmt(demand.totals.U)} label={t('home.liveUnmet')} />
            <Kpi value={fmt(demand.totals.X)} label={t('home.liveUnknown')} />
            {isMz && rec ? (
              <Kpi
                value={
                  <span>
                    {t(`common.model.${rec.scenario.model}` as TKey)} <span className="muted" style={{ fontSize: '0.6em' }}>DSS {fmt(rec.scenario.dss, 2)}</span>
                  </span>
                }
                label={t('home.liveRecommended')}
                sub={<Link to="/insights/planner">{t('common.openPlanner')}</Link>}
              />
            ) : null}
          </div>
          <p className="xs muted">{t('home.honesty')}</p>
        </div>
      </section>

      <section className="block" aria-labelledby="modules">
        <div className="container stack">
          <p className="eyebrow">04</p>
          <h2 id="modules">{t('home.modulesTitle')}</h2>
          <div className="split" style={{ marginBlockStart: 'var(--s-5)' }}>
            <div>
              <h3>{t('home.layersTitle')}</h3>
              <ul className="list-plain layers small">
                <li>{t('home.layerB')}</li>
                <li>{t('home.layerC')}</li>
                <li>{t('home.layerA')}</li>
              </ul>
            </div>
            <ul className="modules list-plain">
              {MODULES.map(({ to, key, Icon }) => (
                <li key={key} className="module">
                  <Link to={to}>
                    <span className="icon-wrap">
                      <Icon size={22} strokeWidth={1.5} aria-hidden="true" />
                    </span>
                    <span className="name">
                      WASL {t(`nav.${key}` as TKey)}
                    </span>
                    <span className="small muted">{t(`home.mod.${key}` as TKey)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="block" aria-labelledby="team">
        <div className="container spread">
          <div>
            <h2 id="team" className="small" style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-2)' }}>
              {t('footer.team')}
            </h2>
            <p style={{ fontSize: 'var(--fs-lg)', margin: 0 }} lang="en">
              May Ahmed Mourad · Shamsa Faris Al Mazrouei · Fatima Mohamed Al Mazrouei
            </p>
            <p className="muted small">{t('footer.school')} — {t('footer.event')}</p>
          </div>
          <Link to="/about">{t('nav.about')}</Link>
        </div>
      </section>
    </>
  );
}
