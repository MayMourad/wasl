import { RoleNotice } from '../components/ui';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Languages, Menu, ShieldAlert, X } from 'lucide-react';
import { Lockup } from '../components/Logo';
import { useAppState } from '../services/AppState';
import { useT, type TKey } from '../localisation/i18n';
import type { Role } from '../types';

const ROLES: Role[] = ['student', 'coordinator', 'provider', 'expert', 'decision-maker', 'admin'];

const NAV: { to: string; key: TKey }[] = [
  { to: '/discover', key: 'nav.discover' },
  { to: '/connect', key: 'nav.connect' },
  { to: '/labs', key: 'nav.labs' },
  { to: '/hubs', key: 'nav.hubs' },
  { to: '/insights', key: 'nav.insights' },
  { to: '/about', key: 'nav.about' },
];

function RoleSelect({ id }: { id: string }) {
  const { state, dispatch } = useAppState();
  const { t } = useT();
  return (
    <label className="role-select-wrap row" style={{ gap: 6 }} htmlFor={id} title={t('role.hint')}>
      <span className="label-text xs muted">{t('role.label')}</span>
      <select id={id} className="input input-sm" style={{ width: 'auto', minWidth: 150 }} value={state.role} onChange={(e) => dispatch({ type: 'role', role: e.target.value as Role })} aria-describedby={`${id}-hint`}>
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

export function SiteLayout() {
  const { state, dispatch, recovered } = useAppState();
  const { t, lang } = useT();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  const showProfile = state.role === 'student';
  const showAdmin = state.role === 'admin';

  return (
    <>
      <a href="#main" className="skip-link">
        {t('nav.skip')}
      </a>
      <div className="demo-strip" role="note">
        <div className="container">
          <ShieldAlert size={14} aria-hidden="true" />
          <span>{t('notice.demo')}</span>
        </div>
      </div>
      <header className="site-header">
        <div className="container bar">
          <Link to="/" className="brand-link" aria-label="WASL | وصل — home">
            <Lockup size="sm" />
          </Link>
          <nav className={`primary-nav ${open ? 'open' : ''}`} aria-label={t('nav.primary')} id="primary-nav">
            <ul>
              {NAV.map((n) => (
                <li key={n.to}>
                  <NavLink to={n.to}>{t(n.key)}</NavLink>
                </li>
              ))}
              {showProfile && (
                <li>
                  <NavLink to="/profile">{t('nav.profile')}</NavLink>
                </li>
              )}
              {showAdmin && (
                <li>
                  <NavLink to="/admin">{t('nav.admin')}</NavLink>
                </li>
              )}
            </ul>
            <div className="role-select-mobile">
              <RoleSelect id="role-select-mobile" />
            </div>
          </nav>
          <div className="header-tools">
            <RoleSelect id="role-select" />
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => dispatch({ type: 'lang', lang: lang === 'en' ? 'ar' : 'en' })}
              lang={lang === 'en' ? 'ar' : 'en'}
              aria-label={`${t('lang.label')}: ${t('lang.switch')}`}
            >
              <Languages size={16} aria-hidden="true" />
              {t('lang.switch')}
            </button>
            <button type="button" className="btn btn-ghost btn-sm menu-toggle" aria-expanded={open} aria-controls="primary-nav" onClick={() => setOpen((o) => !o)}>
              {open ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
              <span className="visually-hidden">{open ? t('nav.close') : t('nav.menu')}</span>
            </button>
          </div>
        </div>
      </header>
      {recovered && (
        <div className="container" role="status" style={{ marginBlockStart: 'var(--s-3)' }}>
          <div className="callout accent small">{t('notice.recovered')}</div>
        </div>
      )}
      <main id="main" tabIndex={-1} key={location.pathname.split('/')[1]} className="page-enter">
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="container cols">
          <div className="stack">
            <Lockup size="sm" />
            <p className="serif" style={{ fontSize: '1.35rem', margin: 0 }} lang="en">
              Knowledge beyond distance.
            </p>
            <p lang="ar" dir="rtl" style={{ margin: 0, fontFamily: 'var(--font-arabic)' }}>
              المعرفة تتجاوز المسافات
            </p>
          </div>
          <div>
            <p className="muted xs" style={{ marginBlockEnd: 6 }}>
              {t('footer.team')}
            </p>
            <ul lang="en">
              <li>May Ahmed Mourad</li>
              <li>Shamsa Faris Al Mazrouei</li>
              <li>Fatima Mohamed Al Mazrouei</li>
            </ul>
            <p style={{ marginBlockStart: 'var(--s-3)' }}>
              <strong>{t('footer.school')}</strong>
              <br />
              <span className="muted">{t('footer.event')}</span>
            </p>
          </div>
          <div className="stack">
            <p className="muted xs" style={{ margin: 0 }}>
              {t('footer.data')}
            </p>
            <p style={{ margin: 0 }}>
              <Link to="/insights/evidence">{t('footer.methodology')}</Link> · <Link to="/about">{t('nav.about')}</Link>
            </p>
            <p className="xs muted mono" style={{ margin: 0 }}>
              {t('footer.version')}
            </p>
          </div>
        </div>
      </footer>
    </>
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
    <>
      <nav className="subnav" aria-label={t('nav.insightsSub')}>
        <div className="container">
          <ul>
            {INSIGHTS_NAV.map((n) => (
              <li key={n.to}>
                <NavLink to={n.to} end={n.end}>
                  {t(n.key)}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      </nav>
      <div className="container" style={{ paddingBlockStart: 'var(--s-4)' }}>
        <RoleNotice />
      </div>
      <Outlet />
    </>
  );
}
