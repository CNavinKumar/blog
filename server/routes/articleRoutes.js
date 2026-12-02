const express = require('express');
const router = express.Router();
const {
  getArticles,
  getArticleBySlug,
  getFeaturedArticles,
  getPopularArticles,
  getRelatedArticles,
  getArticleNavigation,
  getAdminArticles,
  getArticleById,
  createArticle,
  updateArticle,
  deleteArticle,
  getDashboardStats,
} = require('../controllers/articleController');
const { protect } = require('../middleware/authMiddleware');

// Public collection & highlight routes
router.get('/', getArticles);
router.get('/featured', getFeaturedArticles);
router.get('/popular', getPopularArticles);

// Admin protected routes (placed above /:slug to avoid any route shadowing)
router.get('/admin/stats', protect, getDashboardStats);
router.get('/admin/all', protect, getAdminArticles);
router.get('/admin/:id', protect, getArticleById);
router.post('/admin', protect, createArticle);
router.put('/admin/:id', protect, updateArticle);
router.delete('/admin/:id', protect, deleteArticle);

// Public single-article routes
router.get('/:slug', getArticleBySlug);
router.get('/:slug/related', getRelatedArticles);
router.get('/:slug/navigation', getArticleNavigation);

module.exports = router;
