import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { RoleNotice } from '../components/ui';
import { ConfluenceSymbol, Lockup } from '../components/Logo';
import { useAppState } from '../services/AppState';
import { useT, type TKey } from '../localisation/i18n';
import { useRevealObserver } from '../motion/Reveal';
import type { Role } from '../types';

const ROLES: Role[] = ['student', 'coordinator', 'provider', 'expert', 'decision-maker', 'admin'];

const NAV: { to: string; key: TKey; desc: TKey }[] = [
  { to: '/discover', key: 'nav.discover', desc: 'nav.desc.discover' },
  { to: '/connect', key: 'nav.connect', desc: 'nav.desc.connect' },
  { to: '/labs', key: 'nav.labs', desc: 'nav.desc.labs' },
  { to: '/hubs', key: 'nav.hubs', desc: 'nav.desc.hubs' },
  { to: '/insights', key: 'nav.insights', desc: 'nav.desc.insights' },
];

const pad = (n: number) => String(n).padStart(2, '0');

function RoleSelect({ id }: { id: string }) {
  const { state, dispatch } = useAppState();
  const { t } = useT();
  return (
    <label className="role-pill icon-btn" htmlFor={id} title={t('role.hint')}>
      <span className="label" aria-hidden="true">
        {t('role.label')}
      </span>
      <select id={id} value={state.role} onChange={(e) => dispatch({ type: 'role', role: e.target.value as Role })} aria-label={t('role.label')} aria-describedby={`${id}-hint`}>
        {ROLES.map((r) => (
          <option key={r} value={r}>
            {t(`role.${r}` as TKey)}
          </option>
        ))}
      </select>
      <span id={`${id}-hint`} className="visually-hidden">
        {t('role.hint')}
      </span>
    </label>
  );
}

function LangButton() {
  const { dispatch } = useAppState();
  const { t, lang } = useT();
  return (
    <button
      type="button"
      className="icon-btn"
      onClick={() => dispatch({ type: 'lang', lang: lang === 'en' ? 'ar' : 'en' })}
      lang={lang === 'en' ? 'ar' : 'en'}
      aria-label={`${t('lang.label')}: ${t('lang.switch')}`}
    >
      <span className="roll" aria-hidden="true">
        <span>{t('lang.switch')}</span>
        <span>{t('lang.switch')}</span>
      </span>
    </button>
  );
}

/** Full-screen editorial index: the menu on small screens and a site map on large ones. */
function IndexOverlay({ onClose }: { onClose: () => void }) {
  const { state } = useAppState();
  const { t } = useT();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>('button')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && ref.current) {
        const items = [...ref.current.querySelectorAll<HTMLElement>('a, button, select')];
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      prev?.focus?.();
    };
  }, [onClose]);

  const extra: { to: string; key: TKey; desc: TKey }[] = [{ to: '/about', key: 'nav.about', desc: 'nav.desc.about' }];
  if (state.role === 'student') extra.push({ to: '/profile', key: 'nav.profile', desc: 'nav.desc.profile' });
  if (state.role === 'admin') extra.push({ to: '/admin', key: 'nav.admin', desc: 'nav.desc.admin' });
  const all = [{ to: '/', key: 'nav.home' as TKey, desc: 'nav.desc.home' as TKey }, { to: '/demo', key: 'nav.demo' as TKey, desc: 'nav.desc.demo' as TKey }, ...NAV, ...extra];

  return (
    <div className="index-overlay" role="dialog" aria-modal="true" aria-label={t('nav.index')} id="site-index" ref={ref}>
      <div className="container">
        <div className="top">
          <Lockup size="sm" />
          <button type="button" className="icon-btn menu-btn" aria-expanded="true" aria-controls="site-index" onClick={onClose}>
            <span className="bars" aria-hidden="true">
              <i />
              <i />
            </span>
            <span>{t('nav.close')}</span>
          </button>
        </div>
        <div className="grid">
          <nav aria-label={t('nav.index')}>
            <ul className="index-list">
              {all.map((n, i) => (
                <li key={n.to} style={{ ['--i' as string]: i }}>
                  <NavLink to={n.to} end={n.to === '/'} onClick={onClose}>
                    <span className="idx" aria-hidden="true">
                      {pad(i)}
                    </span>
                    <span className="big">{t(n.key)}</span>
                    <span className="desc">{t(n.desc)}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <aside className="index-side">
            <p className="label" style={{ margin: 0 }}>
              {t('role.label')}
            </p>
            <div>
              <RoleSelect id="role-select-mobile" />
            </div>
            <p className="small muted" style={{ margin: 0 }}>
              {t('role.hint')}
            </p>
            <div>
              <LangButton />
            </div>
            <p className="serif" style={{ fontSize: 'var(--fs-2xl)', margin: 0, lineHeight: 1.1 }} lang="en" dir="ltr">
              Knowledge beyond distance.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}

export function SiteLayout() {
  const { state, recovered } = useAppState();
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [tucked, setTucked] = useState(false);
  const location = useLocation();
  useRevealObserver(location.pathname);

  useEffect(() => {
    setOpen(false);
    if (!location.hash) window.scrollTo({ top: 0 });
  }, [location.pathname, location.hash]);

  // Header: hairline once scrolled; tucks away while reading down, returns on any upward scroll.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      if (y > 520 && y > last + 4) setTucked(true);
      else if (y < last - 4 || y <= 520) setTucked(false);
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const extraNav: { to: string; key: TKey }[] = [{ to: '/about', key: 'nav.about' }];
  if (state.role === 'student') extraNav.push({ to: '/profile', key: 'nav.profile' });
  if (state.role === 'admin') extraNav.push({ to: '/admin', key: 'nav.admin' });

  return (
    <>
      <a href="#main" className="skip-link">
        {t('nav.skip')}
      </a>
      <div className="demo-strip" role="note">
        <div className="container">
          <span className="pulse" aria-hidden="true" />
          <span>{t('notice.demo')}</span>
          <span className="meta-r" aria-hidden="true">
            Al Dhafra · Abu Dhabi · UAE
          </span>
        </div>
      </div>
      <header className={`site-header ${scrolled ? 'scrolled' : ''} ${tucked && !open ? 'tucked' : ''}`} onFocusCapture={() => setTucked(false)}>
        <div className="container bar">
          <Link to="/" className="brand-link" aria-label="WASL | وصل — home">
            <Lockup size="sm" />
          </Link>
          <nav className="primary-nav" aria-label={t('nav.primary')}>
            <ul>
              {NAV.map((n) => (
                <li key={n.to}>
                  <NavLink to={n.to}>
                    <span className="roll">
                      <span>{t(n.key)}</span>
                      <span aria-hidden="true">{t(n.key)}</span>
                    </span>
                  </NavLink>
                </li>
              ))}
              {extraNav.map((n) => (
                <li key={n.to}>
                  <NavLink to={n.to}>
                    <span className="roll">
                      <span>{t(n.key)}</span>
                      <span aria-hidden="true">{t(n.key)}</span>
                    </span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="header-tools">
            <Link to="/demo" className="demo-pill">
              <span className="pulse" aria-hidden="true" />
              {t('nav.demo')}
            </Link>
            <RoleSelect id="role-select" />
            <LangButton />
            <button type="button" className="icon-btn menu-btn" aria-expanded={open} aria-controls="site-index" onClick={() => setOpen(true)}>
              <span className="bars" aria-hidden="true">
                <i />
                <i />
              </span>
              <span className="menu-word">{t('nav.index')}</span>
            </button>
          </div>
        </div>
      </header>
      {open && <IndexOverlay onClose={() => setOpen(false)} />}
      {recovered && (
        <div className="container" role="status" style={{ marginBlockStart: 'var(--s-3)' }}>
          <div className="callout accent small">{t('notice.recovered')}</div>
        </div>
      )}
      <main id="main" tabIndex={-1} key={location.pathname.split('/')[1]} className="page-enter">
        <Outlet />
      </main>
      <SiteFooter />
    </>
  );
}

function SiteFooter() {
  const { t } = useT();
  return (
    <footer className="site-footer">
      <ConfluenceSymbol className="footer-mark" mono size={720} strokeWidth={4} />
      <div className="container">
        <p className="tag-line" lang="en" dir="ltr">
          Knowledge beyond distance.
          <span className="ar" lang="ar" dir="rtl">
            المعرفة تتجاوز المسافات
          </span>
        </p>
        <div className="colophon">
          <div>
            <p className="label">{t('footer.colophon')}</p>
            <p>
              <strong lang="en">WASL | وصل</strong> — {t('brand.designation')}
            </p>
            <p className="small">{t('footer.data')}</p>
          </div>
          <div>
            <p className="label">{t('footer.developed')}</p>
            <ul lang="en">
              <li>May Ahmed Mourad</li>
              <li>Shamsa Faris Al Mazrouei</li>
              <li>Fatima Mohamed Al Mazrouei</li>
            </ul>
            <p className="label">{t('footer.teacherLabel')}</p>
            <p>{t('footer.teacher')}</p>
          </div>
          <div>
            <p className="label">{t('footer.schoolLabel')}</p>
            <img className="school-logo" src="/brand/adnoc-schools.svg" width={174} height={70} alt={t('footer.schoolLogo')} loading="lazy" />
            <p>
              <strong>{t('footer.school')}</strong>
              <br />
              {t('footer.event')}
            </p>
          </div>
          <div>
            <p className="label">{t('footer.navigate')}</p>
            <ul>
              {NAV.map((n) => (
                <li key={n.to}>
                  <Link to={n.to}>{t(n.key)}</Link>
                </li>
              ))}
              <li>
                <Link to="/insights/evidence">{t('footer.methodology')}</Link>
              </li>
              <li>
                <Link to="/about">{t('nav.about')}</Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="fine">
          <p className="mono">{t('footer.version')}</p>
          <p>{t('footer.imagery')}</p>
        </div>
      </div>
    </footer>
  );
}

const INSIGHTS_NAV: { to: string; key: TKey; end?: boolean }[] = [
  { to: '/insights', key: 'insightsNav.overview', end: true },
  { to: '/insights/demand', key: 'insightsNav.demand' },
  { to: '/insights/accessibility', key: 'insightsNav.accessibility' },
  { to: '/insights/planner', key: 'insightsNav.planner' },
  { to: '/insights/evidence', key: 'insightsNav.evidence' },
  { to: '/insights/impact', key: 'insightsNav.impact' },
];

export function InsightsLayout() {
  const { t } = useT();
  return (
    <div className="workspace">
      <nav className="rail" aria-label={t('nav.insightsSub')}>
        <div className="rail-inner">
          <div className="rail-meta">
            <span className="label">{t('nav.insights')}</span>
          </div>
          <ul>
            {INSIGHTS_NAV.map((n) => (
              <li key={n.to}>
                <NavLink to={n.to} end={n.end}>
                  
                  {t(n.key)}
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="rail-meta">
            <span className="label">{t('rail.engineLabel')}</span>
            <span>{t('rail.engine')}</span>
            <span>{t('rail.data')}</span>
          </div>
        </div>
      </nav>
      <div className="workspace-main">
        <RoleNotice />
        <Outlet />
      </div>
    </div>
  );
}
