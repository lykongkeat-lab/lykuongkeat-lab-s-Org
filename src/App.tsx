import React, { Suspense, lazy, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/AuthContext';
import { LanguageProvider } from './lib/LanguageContext';
import { ThemeProvider } from './lib/ThemeContext';
import { SiteSettingsProvider } from './lib/SiteSettingsContext';

// Keep Home eagerly loaded for fast initial paint
import Home from './pages/Home';

// Lazy-load secondary public pages (isolates marked + DOMPurify to PostDetail chunk)
const PostDetail = lazy(() => import('./pages/PostDetail'));
const CategoryPage = lazy(() => import('./pages/CategoryPage'));
const TagPage = lazy(() => import('./pages/TagPage'));
const SearchPage = lazy(() => import('./pages/SearchPage'));
const CVPage = lazy(() => import('./pages/CVPage'));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));

// Lazy-load admin routes so public visitors never download admin code
const Login = lazy(() => import('./pages/admin/Login'));
const RequireAdmin = lazy(() => import('./components/admin/RequireAdmin'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const PostsAdmin = lazy(() => import('./pages/admin/PostsAdmin'));
const PostEditor = lazy(() => import('./pages/admin/PostEditor'));
const CategoriesAdmin = lazy(() => import('./pages/admin/CategoriesAdmin'));
const CommentsAdmin = lazy(() => import('./pages/admin/CommentsAdmin'));
const AdsAdmin = lazy(() => import('./pages/admin/AdsAdmin'));
const MediaAdmin = lazy(() => import('./pages/admin/MediaAdmin'));
const ProjectsAdmin = lazy(() => import('./pages/admin/ProjectsAdmin'));
const CVAdmin = lazy(() => import('./pages/admin/CVAdmin'));
const AboutAdmin = lazy(() => import('./pages/admin/AboutAdmin'));
const MessagesAdmin = lazy(() => import('./pages/admin/MessagesAdmin'));
const SubscribersAdmin = lazy(() => import('./pages/admin/SubscribersAdmin'));
const SettingsAdmin = lazy(() => import('./pages/admin/SettingsAdmin'));

function RouteLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#ffffff] dark:bg-neutral-950">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#e2e5ec] border-t-[#0d47e1] dark:border-neutral-800 dark:border-t-[#3cd0a8]" />
    </div>
  );
}

function RoutePersistence() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAdmin, loading } = useAuth();
  const isInitialMount = useRef(true);

  useEffect(() => {
    if (loading) return;
    const fullPath = location.pathname + location.search;
    const isAdminRoute =
      location.pathname.startsWith('/admin') && location.pathname !== '/admin/login';

    if (isInitialMount.current) {
      isInitialMount.current = false;
      const savedRoute = sessionStorage.getItem('last_spa_route');
      if (location.pathname === '/' && savedRoute && savedRoute !== '/') {
        const savedIsAdmin =
          savedRoute.startsWith('/admin') && !savedRoute.startsWith('/admin/login');
        if (!savedIsAdmin || (user && isAdmin)) {
          navigate(savedRoute, { replace: true });
          return;
        } else {
          sessionStorage.removeItem('last_spa_route');
        }
      }
    }

    if (location.pathname === '/') {
      sessionStorage.removeItem('last_spa_route');
    } else if (!isAdminRoute || (user && isAdmin)) {
      sessionStorage.setItem('last_spa_route', fullPath);
    }
  }, [location.pathname, location.search, navigate, user, isAdmin, loading]);

  return null;
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <SiteSettingsProvider>
          <AuthProvider>
            <BrowserRouter>
              <RoutePersistence />
              <Suspense fallback={<RouteLoader />}>
                <Routes>
                  {/* Public Routes */}
                  <Route path="/" element={<Home />} />
                  <Route path="/post/:slug" element={<PostDetail />} />
                  <Route path="/category/:slug" element={<CategoryPage />} />
                  <Route path="/tag/:slug" element={<TagPage />} />
                  <Route path="/search" element={<SearchPage />} />
                  <Route path="/projects" element={<ProjectsPage />} />
                  <Route path="/cv" element={<CVPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />

                  {/* Admin Auth Route (Accessible via direct URL /admin/login) */}
                  <Route path="/admin/login" element={<Login />} />

                  {/* Admin Protected Routes */}
                  <Route
                    path="/admin"
                    element={
                      <RequireAdmin>
                        <Dashboard />
                      </RequireAdmin>
                    }
                  />
                  <Route
                    path="/admin/posts"
                    element={
                      <RequireAdmin>
                        <PostsAdmin />
                      </RequireAdmin>
                    }
                  />
                  <Route
                    path="/admin/posts/new"
                    element={
                      <RequireAdmin>
                        <PostEditor />
                      </RequireAdmin>
                    }
                  />
                  <Route
                    path="/admin/posts/edit/:id"
                    element={
                      <RequireAdmin>
                        <PostEditor />
                      </RequireAdmin>
                    }
                  />
                  <Route
                    path="/admin/categories"
                    element={
                      <RequireAdmin>
                        <CategoriesAdmin />
                      </RequireAdmin>
                    }
                  />
                  <Route
                    path="/admin/comments"
                    element={
                      <RequireAdmin>
                        <CommentsAdmin />
                      </RequireAdmin>
                    }
                  />
                  <Route
                    path="/admin/ads"
                    element={
                      <RequireAdmin>
                        <AdsAdmin />
                      </RequireAdmin>
                    }
                  />
                  <Route
                    path="/admin/media"
                    element={
                      <RequireAdmin>
                        <MediaAdmin />
                      </RequireAdmin>
                    }
                  />
                  <Route
                    path="/admin/projects"
                    element={
                      <RequireAdmin>
                        <ProjectsAdmin />
                      </RequireAdmin>
                    }
                  />
                  <Route
                    path="/admin/cv"
                    element={
                      <RequireAdmin>
                        <CVAdmin />
                      </RequireAdmin>
                    }
                  />
                  <Route
                    path="/admin/about"
                    element={
                      <RequireAdmin>
                        <AboutAdmin />
                      </RequireAdmin>
                    }
                  />
                  <Route
                    path="/admin/messages"
                    element={
                      <RequireAdmin>
                        <MessagesAdmin />
                      </RequireAdmin>
                    }
                  />
                  <Route
                    path="/admin/subscribers"
                    element={
                      <RequireAdmin>
                        <SubscribersAdmin />
                      </RequireAdmin>
                    }
                  />
                  <Route
                    path="/admin/settings"
                    element={
                      <RequireAdmin>
                        <SettingsAdmin />
                      </RequireAdmin>
                    }
                  />
                  <Route
                    path="/admin/*"
                    element={
                      <RequireAdmin>
                        <Navigate to="/admin" replace />
                      </RequireAdmin>
                    }
                  />

                  {/* Fallback Route */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </BrowserRouter>
          </AuthProvider>
        </SiteSettingsProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
