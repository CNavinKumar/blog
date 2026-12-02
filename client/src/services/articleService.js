import { apiRequest } from './api';

export const articleService = {
  // Public: Get published articles with pagination, category/tag/author filters, sort & search
  async getArticles({
    page = 1,
    limit = 6,
    category = 'all',
    tag = 'all',
    author = '',
    sort = 'latest',
    search = '',
  } = {}) {
    let query = `?page=${page}&limit=${limit}&sort=${encodeURIComponent(sort)}`;
    if (category && category !== 'all') {
      query += `&category=${encodeURIComponent(category)}`;
    }
    if (tag && tag !== 'all') {
      query += `&tag=${encodeURIComponent(tag)}`;
    }
    if (author) {
      query += `&author=${encodeURIComponent(author)}`;
    }
    if (search && search.trim()) {
      query += `&search=${encodeURIComponent(search.trim())}`;
    }
    return await apiRequest(`/articles${query}`);
  },

  // Public: Get single article by slug
  async getArticleBySlug(slug) {
    return await apiRequest(`/articles/${encodeURIComponent(slug)}`);
  },

  // Public: Get featured articles
  async getFeaturedArticles(limit = 4) {
    return await apiRequest(`/articles/featured?limit=${limit}`);
  },

  // Public: Get popular articles sorted by views
  async getPopularArticles(limit = 4) {
    return await apiRequest(`/articles/popular?limit=${limit}`);
  },

  // Public: Get related articles by slug
  async getRelatedArticles(slug) {
    return await apiRequest(`/articles/${encodeURIComponent(slug)}/related`);
  },

  // Public: Get previous & next articles
  async getArticleNavigation(slug) {
    return await apiRequest(`/articles/${encodeURIComponent(slug)}/navigation`);
  },

  // Admin: Get all articles (including drafts & scheduled)
  async getAdminArticles({ page = 1, limit = 10, status = 'all', search = '' } = {}) {
    let query = `?page=${page}&limit=${limit}`;
    if (status && status !== 'all') {
      query += `&status=${encodeURIComponent(status)}`;
    }
    if (search && search.trim()) {
      query += `&search=${encodeURIComponent(search.trim())}`;
    }
    return await apiRequest(`/articles/admin/all${query}`);
  },

  // Admin: Get single article by ID
  async getArticleById(id) {
    return await apiRequest(`/articles/admin/${id}`);
  },

  // Admin: Create article
  async createArticle(articleData) {
    return await apiRequest('/articles/admin', {
      method: 'POST',
      body: JSON.stringify(articleData),
    });
  },

  // Admin: Update article
  async updateArticle(id, articleData) {
    return await apiRequest(`/articles/admin/${id}`, {
      method: 'PUT',
      body: JSON.stringify(articleData),
    });
  },

  // Admin: Delete article
  async deleteArticle(id) {
    return await apiRequest(`/articles/admin/${id}`, {
      method: 'DELETE',
    });
  },

  // Admin: Get dashboard metrics
  async getDashboardStats() {
    return await apiRequest('/articles/admin/stats');
  },
};
