import { lazy, Suspense, useEffect, useMemo, type ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import './admin.css';
import './admin-look.css';
import { GreenHillLoader } from '@/components/brand/GreenHillLoader';
import { pageWait } from '@/components/pageturn/pageWait';
import { usePageTurn } from '@/components/pageturn/usePageTurn';
import { ADMIN_TURN, AdminTurnContext } from './adminTurn';
import { AdminSessionProvider, useAdminSession } from './AdminSession';
import { AdminShell } from './AdminShell';
import { AdminLogin } from './AdminLogin';
import { useAdminPath } from './paths';
import { OverviewPage } from './pages/OverviewPage';
import { OpportunitiesPage } from './pages/OpportunitiesPage';
import { EnquiriesPage } from './pages/EnquiriesPage';
import { PrivatePage } from './pages/PrivatePage';
import { NotesPage } from './pages/NotesPage';
import { SettingsPage } from './pages/SettingsPage';
import { AccountPage } from './pages/AccountPage';
import { ContentOverviewPage } from './content/ContentOverviewPage';
import { UsersPage } from './users/UsersPage';

// The editor carries Tiptap, dnd-kit, the dropzone, image compression and Mapbox.
// It loads only when an opportunity is opened.
const OpportunityEditorPage = lazy(() => import('./editor/OpportunityEditorPage'));
// Content editors carry the shipped copy of every page in four languages.
const ContentPageRoute = lazy(() => import('./content/views').then((m) => ({ default: m.ContentPageRoute })));
const SiteSettingsPage = lazy(() => import('./content/views').then((m) => ({ default: m.SiteSettingsPage })));
const SeoSettingsPage = lazy(() => import('./content/views').then((m) => ({ default: m.SeoSettingsPage })));
const NoteEditorPage = lazy(() => import('./pages/NoteEditorPage'));

function Lazy({ children }: { children: ReactNode }) {
  return <Suspense fallback={<EditorFallback />}>{children}</Suspense>;
}

function EditorFallback() {
  useEffect(() => pageWait.begin(), []);
  return (
    <div role="status" aria-live="polite" style={{ padding: '40px 0' }}>
      <span className="gha-skel" style={{ width: 280, height: 28 }} />
      <span className="gha-skel" style={{ width: 180, height: 14, marginTop: 12 }} />
      <span className="gha-sr-only">Opening the editor…</span>
    </div>
  );
}

function RequireAdmin({ children }: { children: ReactNode }) {
  const { status } = useAdminSession();
  const { admin } = useAdminPath();
  if (status === 'loading') return <GreenHillLoader label="Opening Green Hill Admin" />;
  if (status !== 'ready') return <Navigate to={admin('/login')} replace />;
  return <>{children}</>;
}

function BackToOverview() {
  const { admin } = useAdminPath();
  return <Navigate to={admin()} replace />;
}

function AccountRedirect() {
  const { admin } = useAdminPath();
  return <Navigate to={admin('/settings/account')} replace />;
}

function useAdminDocument() {
  useEffect(() => {
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex, nofollow';
    robots.setAttribute('data-gh-admin', '');
    document.head.appendChild(robots);
    const previousLang = document.documentElement.lang;
    document.documentElement.lang = 'en';
    return () => {
      robots.remove();
      document.documentElement.lang = previousLang;
    };
  }, []);
}

/** The website's language is part of the address, not of the admin page. */
const adminPage = (path: string) => path.replace(/^\/\w+(?=\/admin)/, '').replace(/\/$/, '');

export default function AdminApp() {
  useAdminDocument();
  const { location, phase } = usePageTurn(adminPage, ADMIN_TURN);
  const going = useLocation().pathname;
  const turn = useMemo(() => ({ phase, going }), [phase, going]);
  return (
    <AdminSessionProvider>
      <AdminTurnContext.Provider value={turn}>
      <Routes location={location}>
        <Route path="login" element={<AdminLogin />} />
        <Route
          element={
            <RequireAdmin>
              <AdminShell />
            </RequireAdmin>
          }
        >
          <Route index element={<OverviewPage />} />
          <Route path="opportunities" element={<OpportunitiesPage />} />
          <Route
            path="opportunities/new"
            element={
              <Suspense fallback={<EditorFallback />}>
                <OpportunityEditorPage />
              </Suspense>
            }
          />
          <Route
            path="opportunities/:id"
            element={
              <Suspense fallback={<EditorFallback />}>
                <OpportunityEditorPage />
              </Suspense>
            }
          />
          <Route path="enquiries" element={<EnquiriesPage />} />
          <Route path="private" element={<PrivatePage />} />
          <Route path="notes" element={<NotesPage />} />
          <Route path="notes/new" element={<Lazy><NoteEditorPage /></Lazy>} />
          <Route path="notes/:id" element={<Lazy><NoteEditorPage /></Lazy>} />
          <Route path="content" element={<ContentOverviewPage />} />
          <Route path="content/:page" element={<Lazy><ContentPageRoute /></Lazy>} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="settings/site" element={<Lazy><SiteSettingsPage /></Lazy>} />
          <Route path="settings/seo" element={<Lazy><SeoSettingsPage /></Lazy>} />
          <Route path="settings/account" element={<AccountPage />} />
          <Route path="settings/integrations" element={<AccountRedirect />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="*" element={<BackToOverview />} />
        </Route>
      </Routes>
      </AdminTurnContext.Provider>
    </AdminSessionProvider>
  );
}
