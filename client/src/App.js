import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';

// Public Pages
import HomePage from './pages/public/HomePage';
import BlogListingPage from './pages/public/BlogListingPage';
import BlogDetailPage from './pages/public/BlogDetailPage';
import CategoryPage from './pages/public/CategoryPage';
import SearchResultsPage from './pages/public/SearchResultsPage';
import AboutPage from './pages/public/AboutPage';
import AuthorProfilePage from './pages/public/AuthorProfilePage';

// Admin Pages
import AdminLoginPage from './pages/admin/AdminLoginPage';
import DashboardPage from './pages/admin/DashboardPage';
import ArticleListPage from './pages/admin/ArticleListPage';
import ArticleFormPage from './pages/admin/ArticleFormPage';
import CategoryManagementPage from './pages/admin/CategoryManagementPage';
import TagManagementPage from './pages/admin/TagManagementPage';
import AuthorManagementPage from './pages/admin/AuthorManagementPage';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Website Routes wrapped with persistent Header & Footer */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/blog" element={<BlogListingPage />} />
            <Route path="/blog/:slug" element={<BlogDetailPage />} />
            <Route path="/category/:slug" element={<CategoryPage />} />
            <Route path="/search" element={<SearchResultsPage />} />
            <Route path="/authors" element={<AuthorProfilePage />} />
            <Route path="/authors/:username" element={<AuthorProfilePage />} />
            <Route path="/about" element={<AboutPage />} />
          </Route>

          {/* Standalone Admin Login */}
          <Route path="/admin/login" element={<AdminLoginPage />} />

          {/* Protected Admin CMS Dashboard Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin" element={<DashboardPage />} />
              <Route path="/admin/dashboard" element={<DashboardPage />} />
              <Route path="/admin/articles" element={<ArticleListPage />} />
              <Route path="/admin/articles/create" element={<ArticleFormPage />} />
              <Route path="/admin/articles/edit/:id" element={<ArticleFormPage />} />
              <Route path="/admin/categories" element={<CategoryManagementPage />} />
              <Route path="/admin/tags" element={<TagManagementPage />} />
              <Route path="/admin/authors" element={<AuthorManagementPage />} />
            </Route>
          </Route>

          {/* 404 Fallback */}
          <Route
            path="*"
            element={
              <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
                <h2>404 — Page Not Found</h2>
                <p>The page you requested does not exist on NOKO Tech.</p>
              </div>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
