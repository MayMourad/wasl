import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-sans/700.css';
import '@fontsource/ibm-plex-sans-arabic/400.css';
import '@fontsource/ibm-plex-sans-arabic/500.css';
import '@fontsource/ibm-plex-sans-arabic/600.css';
import '@fontsource/ibm-plex-sans-arabic/700.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import './design-system/tokens.css';
import './design-system/base.css';
import './design-system/components.css';
import './design-system/pages.css';
import './design-system/modules.css';
import './design-system/world.css';
import { AppStateProvider } from './services/AppState';
import { InsightsLayout, SiteLayout } from './layouts/SiteLayout';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { DiscoverPage } from './pages/DiscoverPage';
import { RequestPage } from './pages/RequestPage';
import { ProfilePage } from './pages/ProfilePage';
import { NotFoundPage } from './pages/NotFoundPage';

const ConnectPage = lazy(() => import('./pages/ConnectPage'));
const LabsPage = lazy(() => import('./pages/LabsPage'));
const HubsPage = lazy(() => import('./pages/HubsPage'));
const InsightsOverview = lazy(() => import('./pages/insights/OverviewPage'));
const DemandPage = lazy(() => import('./pages/insights/DemandPage'));
const AccessibilityPage = lazy(() => import('./pages/insights/AccessibilityPage'));
const PlannerPage = lazy(() => import('./pages/insights/PlannerPage'));
const EvidencePage = lazy(() => import('./pages/insights/EvidencePage'));
const ImpactPage = lazy(() => import('./pages/insights/ImpactPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const DemoPage = lazy(() => import('./pages/DemoPage'));

function Loading() {
  return (
    <div className="container" style={{ padding: 'var(--s-7) 0' }} role="status" aria-live="polite">
      <span className="muted small">…</span>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppStateProvider>
      <BrowserRouter>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route element={<SiteLayout />}>
              <Route index element={<HomePage />} />
              <Route path="about" element={<AboutPage />} />
              <Route path="demo" element={<DemoPage />} />
              <Route path="discover" element={<DiscoverPage />} />
              <Route path="discover/request" element={<RequestPage />} />
              <Route path="connect" element={<ConnectPage />} />
              <Route path="labs" element={<LabsPage />} />
              <Route path="hubs" element={<HubsPage />} />
              <Route path="insights" element={<InsightsLayout />}>
                <Route index element={<InsightsOverview />} />
                <Route path="demand" element={<DemandPage />} />
                <Route path="accessibility" element={<AccessibilityPage />} />
                <Route path="planner" element={<PlannerPage />} />
                <Route path="evidence" element={<EvidencePage />} />
                <Route path="impact" element={<ImpactPage />} />
              </Route>
              <Route path="profile" element={<ProfilePage />} />
              <Route path="admin" element={<AdminPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AppStateProvider>
  </StrictMode>,
);
