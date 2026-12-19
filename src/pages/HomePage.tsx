import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { RegionConfluence, type ConfluenceStep } from '../components/RegionConfluence';
import { Photo } from '../components/Photo';
import { Kpi, OriginBadge, SourceRefs } from '../components/ui';
import { dataset } from '../data';
import { PHOTOS } from '../data/imagery';
import { fmt, useT, type TKey } from '../localisation/i18n';
import { useAppState } from '../services/AppState';
import { Reveal, SplitText } from '../motion/Reveal';

type ModKey = 'discover' | 'connect' | 'labs' | 'hubs' | 'insights';
const MODULES: { to: string; key: ModKey }[] = [
  { to: '/discover', key: 'discover' },
  { to: '/connect', key: 'connect' },
  { to: '/labs', key: 'labs' },
  { to: '/hubs', key: 'hubs' },
  { to: '/insights', key: 'insights' },
];

/** Miniature, original illustrations — each module's own visual language, not a stock icon. */
function ModulePreview({ k }: { k: ModKey }) {
  const ink = 'var(--c-aubergine)';
  switch (k) {
    case 'discover':
      return (
        <svg viewBox="0 0 320 220" aria-hidden="true">
          {['Robotics', 'Marine science', 'Design', 'Applied AI'].map((w, i) => (
            <g key={w} transform={`translate(${20 + (i % 2) * 140} ${30 + Math.floor(i / 2) * 52})`}>
              <rect width="126" height="36" rx="18" fill={i === 3 ? ink : 'none'} stroke={ink} />
              <text x="63" y="23" textAnchor="middle" fontSize="12" fill={i === 3 ? 'var(--c-parchment)' : ink} fontFamily="var(--font-sans)">
                {w}
              </text>
            </g>
          ))}
          <path d="M20 168 H300" stroke="var(--c-terracotta)" strokeWidth="1.5" className="pv-draw" />
          <circle cx="20" cy="168" r="5" fill="var(--c-terracotta)" />
          <circle cx="300" cy="168" r="5" fill="none" stroke="var(--c-terracotta)" strokeWidth="1.5" />
          <text x="20" y="196" fontSize="10" fill="var(--c-slate)" fontFamily="var(--font-mono)">
            REQUEST → DEMAND SIGNAL
          </text>
        </svg>
      );
    case 'connect':
      return (
        <svg viewBox="0 0 320 220" aria-hidden="true">
          <rect x="20" y="24" width="180" height="172" fill="var(--c-porcelain)" stroke="var(--c-warm-border)" />
          <path d="M44 96 V70 a26 26 0 0 1 52 0 V96 Z" fill="var(--c-clay-wash)" stroke={ink} />
          <rect x="44" y="112" width="132" height="6" fill={ink} />
          <rect x="44" y="126" width="96" height="4" fill="var(--c-slate)" opacity=".5" />
          <rect x="44" y="160" width="60" height="18" rx="9" fill="none" stroke="var(--c-olive)" />
          <text x="74" y="172" textAnchor="middle" fontSize="9" fill="var(--c-olive)" fontFamily="var(--font-mono)">
            VETTED?
          </text>
          <path d="M200 110 C240 110 250 60 296 60" fill="none" stroke="var(--c-terracotta)" strokeDasharray="4 4" className="pv-draw" />
          <rect x="260" y="44" width="36" height="32" fill="none" stroke={ink} />
          <text x="226" y="150" fontSize="10" fill="var(--c-slate)" fontFamily="var(--font-mono)">
            VIA INSTITUTION
          </text>
        </svg>
      );
    case 'labs':
      return (
        <svg viewBox="0 0 320 220" aria-hidden="true">
          <line x1="20" y1="190" x2="300" y2="190" stroke="var(--c-warm-border)" />
          <rect x="120" y="176" width="60" height="14" fill={ink} />
          <g className="pv-arm">
            <line x1="150" y1="176" x2="110" y2="96" stroke={ink} strokeWidth="6" strokeLinecap="round" />
            <line x1="110" y1="96" x2="196" y2="64" stroke="var(--c-terracotta)" strokeWidth="5" strokeLinecap="round" />
            <circle cx="110" cy="96" r="7" fill="var(--c-parchment)" stroke={ink} strokeWidth="2" />
          </g>
          <circle cx="150" cy="176" r="8" fill="var(--c-parchment)" stroke={ink} strokeWidth="2" />
          <path d="M196 64 m-12 0 a12 12 0 1 0 24 0" fill="none" stroke="var(--c-olive)" strokeDasharray="2 4" />
          <text x="230" y="36" fontSize="10" fill="var(--c-terracotta-deep)" fontFamily="var(--font-mono)">
            SIMULATION
          </text>
        </svg>
      );
    case 'hubs':
      return (
        <svg viewBox="0 0 320 220" aria-hidden="true">
          {Array.from({ length: 14 }).map((_, r) =>
            Array.from({ length: 20 }).map((__, c) => <circle key={`${r}-${c}`} cx={14 + c * 15.5} cy={14 + r * 15} r="1.2" fill="var(--c-sandstone)" />),
          )}
          <path d="M50 150 C120 150 140 100 210 100" fill="none" stroke={ink} strokeWidth="1.5" />
          <path d="M260 160 C240 160 230 100 210 100" fill="none" stroke="var(--c-olive)" strokeWidth="1.5" />
          <path d="M70 60 C130 60 150 100 210 100" fill="none" stroke="var(--c-terracotta)" strokeWidth="1.5" />
          {[
            [50, 150],
            [260, 160],
            [70, 60],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="5" fill="var(--c-parchment)" stroke={ink} strokeWidth="2" />
          ))}
          <rect x="202" y="92" width="16" height="16" fill={ink} transform="rotate(45 210 100)" />
        </svg>
      );
    case 'insights':
      return (
        <svg viewBox="0 0 320 220" aria-hidden="true">
          {[
            ['C', 66.75, 'var(--c-sandstone)'],
            ['L', 85.65, 'var(--c-olive)'],
            ['H', 90.83, 'var(--c-terracotta)'],
          ].map(([l, v, c], i) => (
            <g key={l as string} transform={`translate(30 ${40 + i * 52})`}>
              <text y="14" fontSize="11" fill="var(--c-slate)" fontFamily="var(--font-mono)">
                {l}
              </text>
              <rect x="22" y="2" width="220" height="16" fill="var(--c-soft-sand)" />
              <rect x="22" y="2" width={(220 * (v as number)) / 100} height="16" fill={c as string} className="pv-bar" />
              <text x="252" y="14" fontSize="11" fill={ink} fontFamily="var(--font-mono)">
                {v}
              </text>
            </g>
          ))}
          <text x="30" y="204" fontSize="10" fill="var(--c-slate)" fontFamily="var(--font-mono)">
            DSS · REFERENCE SCENARIO
          </text>
        </svg>
      );
  }
}

const STEPS: ConfluenceStep[] = [0, 1, 2, 3, 4, 5];

function EngineStory() {
  const { t } = useT();
  const [step, setStep] = useState<ConfluenceStep>(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  // Scroll storytelling without hijacking: the step nearest the viewport centre becomes active.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setStep(Number((e.target as HTMLElement).dataset.step) as ConfluenceStep);
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="story">
      <div className="story-visual">
        <RegionConfluence step={step} />
      </div>
      <ol className="story-steps">
        {STEPS.map((s) => (
          <li key={s} data-step={s} ref={(el) => void (refs.current[s] = el)} className={step === s ? 'on' : ''}>
            <button type="button" aria-pressed={step === s} onClick={() => setStep(s)}>
              <span className="idx">{String(s + 1).padStart(2, '0')}</span>
              <span className="t">{t(`home.flow${s + 1}` as TKey)}</span>
            </button>
            <p>{t(`home.flow${s + 1}d` as TKey)}</p>
            <p className="mono xs muted">{t(`home.flowFormula${s + 1}` as TKey)}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function HomePage() {
  const { t, lang } = useT();
  const { demand, planner, dispatch } = useAppState();
  const rec = planner?.ranking.recommended ?? planner?.ranking.provisional ?? null;
  const isMz = planner?.context.communityId === 'MZ';
  const [mod, setMod] = useState<ModKey>('discover');

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="hero-kicker">
              <span className="label">{t('home.kicker')}</span>
              <span className="label">{t('home.eyebrow')}</span>
            </p>
            <SplitText as="h1" className="hero-title" text={t('home.headline')} serifWords={['Opportunity']} />
            <div className="hero-foot">
              <Reveal as="p" i={6} className="lede">
                {t('home.lede')}
              </Reveal>
              <Reveal i={7} className="row hero-ctas">
                <Link to="/demo" className="btn btn-primary">
                  {t('home.ctaDemo')}
                  <ArrowRight size={16} className="arrow flip-rtl" aria-hidden="true" />
                </Link>
                <Link to="/discover/request" className="btn" onClick={() => dispatch({ type: 'role', role: 'student' })}>
                  {t('home.ctaStudent')}
                </Link>
                <Link to="/insights/planner" className="link-arrow hero-inst" onClick={() => dispatch({ type: 'role', role: 'decision-maker' })}>
                  {t('home.ctaInstitution')}
                </Link>
              </Reveal>
            </div>
          </div>
          <Reveal i={2} className="hero-photo">
            <Photo photo={PHOTOS.dunes} sizes="(min-width: 1000px) 30vw, 90vw" eager />
            <p className="hero-tagline" lang="en">
              <span className="serif" dir="ltr">Knowledge beyond distance.</span>
              <span lang="ar" dir="rtl">
                المعرفة تتجاوز المسافات
              </span>
            </p>
          </Reveal>
        </div>
      </section>

      {/* ── The question ─────────────────────────────────────── */}
      <section className="question-band" aria-labelledby="q">
        <div className="container">
          <h2 id="q" className="label">
            {t('home.questionLabel')}
          </h2>
          <Reveal as="p" className="question">
            {t('home.question')}
          </Reveal>
        </div>
      </section>

      {/* ── Regional context ─────────────────────────────────── */}
      <section className="context" aria-labelledby="problem">
        <Reveal className="context-sat">
          <Photo photo={PHOTOS.satellite} sizes="100vw" />
        </Reveal>
        <div className="container context-grid">
          <div className="context-intro">
            <p className="eyebrow">01 — {t('home.figuresTitle')}</p>
            <h2 id="problem">{t('home.problemTitle')}</h2>
            <p>{t('home.problemBody')}</p>
            <p className="small muted">{t('home.figuresNote')}</p>
          </div>
          <dl className="ledger">
            {dataset.figures.map((f, i) => (
              <Reveal key={f.id} i={i} className="ledger-row">
                <dt>{lang === 'ar' ? f.labelAr : f.labelEn}</dt>
                <dd className="n">{f.display}</dd>
                <dd className="ev">
                  <OriginBadge origin={f.origin} />
                  <SourceRefs ids={f.sourceIds} />
                </dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      {/* ── The engine, as scroll story ──────────────────────── */}
      <section className="engine" aria-labelledby="engine">
        <div className="container">
          <div className="engine-head">
            <p className="eyebrow">02 — {t('home.engineTitle')}</p>
            <h2 id="engine">
              {t('home.flowTitleA')} <span className="serif">{t('home.flowTitleB')}</span>
            </h2>
            <p className="lede">{t('home.engineBody')}</p>
          </div>
          <EngineStory />
        </div>
      </section>

      {/* ── Live from the engine ─────────────────────────────── */}
      <section className="live" aria-labelledby="live">
        <div className="container">
          <div className="spread">
            <div>
              <p className="eyebrow">03 — {t('home.liveTitle')}</p>
              <h2 id="live" className="visually-hidden">
                {t('home.liveTitle')}
              </h2>
            </div>
            <OriginBadge origin="simulated" />
          </div>
          <div className="kpis live-kpis">
            <Kpi value={fmt(demand.totals.D)} label={t('home.liveDemand')} />
            <Kpi value={fmt(demand.totals.U)} label={t('home.liveUnmet')} />
            <Kpi value={fmt(demand.totals.X)} label={t('home.liveUnknown')} />
            {isMz && rec ? (
              <Kpi
                value={
                  <span>
                    {t(`common.model.${rec.scenario.model}` as TKey)} <span className="kpi-sub num">DSS {fmt(rec.scenario.dss, 2)}</span>
                  </span>
                }
                label={t('home.liveRecommended')}
                sub={<Link to="/insights/planner">{t('common.openPlanner')}</Link>}
              />
            ) : null}
          </div>
          <p className="xs muted" style={{ marginBlockStart: 'var(--s-4)' }}>
            {t('home.liveNote')} {t('home.honesty')}
          </p>
        </div>
      </section>

      {/* ── Five modules ─────────────────────────────────────── */}
      <section className="mods" aria-labelledby="modules">
        <div className="container">
          <p className="eyebrow">04 — {t('home.layersTitle')}</p>
          <h2 id="modules">{t('home.modulesTitle')}</h2>
          <div className="mods-grid">
            <ul className="mods-list list-plain">
              {MODULES.map(({ to, key }, i) => (
                <li key={key} className={mod === key ? 'on' : ''}>
                  <Link to={to} onMouseEnter={() => setMod(key)} onFocus={() => setMod(key)}>
                    <span className="idx">{String(i + 1).padStart(2, '0')}</span>
                    <span className="name">{t(`nav.${key}` as TKey)}</span>
                    <span className="d">{t(`home.mod.${key}` as TKey)}</span>
                    <ArrowUpRight size={20} strokeWidth={1.5} className="go flip-rtl" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mods-preview" aria-hidden="true">
              <div className="pv" key={mod}>
                <ModulePreview k={mod} />
                <p className="label">WASL {t(`nav.${mod}` as TKey)}</p>
                <p className="serif pv-quote">{t(`home.modQuote.${mod}` as TKey)}</p>
              </div>
            </div>
          </div>
          <ol className="layers-line list-plain small">
            <li>{t('home.layerB')}</li>
            <li>{t('home.layerC')}</li>
            <li>{t('home.layerA')}</li>
          </ol>
        </div>
      </section>

      {/* ── Two doors ────────────────────────────────────────── */}
      <section className="doors" aria-labelledby="doors">
        <h2 id="doors" className="visually-hidden">
          {t('home.doorsTitle')}
        </h2>
        <div className="container doors-grid">
          <Reveal className="door door-student">
            <div className="door-art" aria-hidden="true">
              <ModulePreview k="discover" />
            </div>
            <p className="label">{t('home.door1Label')}</p>
            <h3>{t('home.door1Title')}</h3>
            <p>{t('home.door1Body')}</p>
            <Link to="/discover" className="link-arrow" onClick={() => dispatch({ type: 'role', role: 'student' })}>
              {t('home.door1Cta')} <ArrowRight size={18} className="flip-rtl" aria-hidden="true" />
            </Link>
          </Reveal>
          <Reveal i={1} className="door door-inst">
            <Photo photo={PHOTOS.fort} sizes="(min-width: 1000px) 50vw, 100vw" />
            <div className="door-body">
              <p className="label">{t('home.door2Label')}</p>
              <h3>{t('home.door2Title')}</h3>
              <p>{t('home.door2Body')}</p>
              <Link to="/insights" className="link-arrow" onClick={() => dispatch({ type: 'role', role: 'decision-maker' })}>
                {t('home.door2Cta')} <ArrowRight size={18} className="flip-rtl" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── Attribution ──────────────────────────────────────── */}
      <section className="credits" aria-labelledby="team">
        <div className="container credits-grid">
          <div>
            <p className="eyebrow">05</p>
            <h2 id="team">{t('footer.developed')}</h2>
          </div>
          <ul className="names list-plain" lang="en">
            <li>May Ahmed Mourad</li>
            <li>Shamsa Faris Al Mazrouei</li>
            <li>Fatima Mohamed Al Mazrouei</li>
          </ul>
          <div className="credits-meta">
            <p>
              <strong>{t('footer.school')}</strong>
              <br />
              <span className="muted">{t('footer.event')}</span>
            </p>
            <Link to="/about" className="link-arrow">
              {t('home.aboutCta')} <ArrowRight size={18} className="flip-rtl" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
