import React, { useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/AuthContext';
import { LanguageProvider } from './lib/LanguageContext';
import { ThemeProvider } from './lib/ThemeContext';

// Public Pages
import Home from './pages/Home';
import PostDetail from './pages/PostDetail';
import CategoryPage from './pages/CategoryPage';
import TagPage from './pages/TagPage';
import SearchPage from './pages/SearchPage';
import CVPage from './pages/CVPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';

// Admin Core & Pages
import Login from './pages/admin/Login';
import RequireAdmin from './components/admin/RequireAdmin';
import Dashboard from './pages/admin/Dashboard';
import PostsAdmin from './pages/admin/PostsAdmin';
import PostEditor from './pages/admin/PostEditor';
import CategoriesAdmin from './pages/admin/CategoriesAdmin';
import CommentsAdmin from './pages/admin/CommentsAdmin';
import AdsAdmin from './pages/admin/AdsAdmin';
import MediaAdmin from './pages/admin/MediaAdmin';
import CVAdmin from './pages/admin/CVAdmin';
import AboutAdmin from './pages/admin/AboutAdmin';
import MessagesAdmin from './pages/admin/MessagesAdmin';
import SubscribersAdmin from './pages/admin/SubscribersAdmin';
import SettingsAdmin from './pages/admin/SettingsAdmin';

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
        <AuthProvider>
          <BrowserRouter>
            <RoutePersistence />
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/post/:slug" element={<PostDetail />} />
              <Route path="/category/:slug" element={<CategoryPage />} />
              <Route path="/tag/:slug" element={<TagPage />} />
              <Route path="/search" element={<SearchPage />} />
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
          </BrowserRouter>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
