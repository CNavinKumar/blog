const express = require('express');
const router = express.Router();
const { getTags, createTag, deleteTag } = require('../controllers/tagController');
const { protect } = require('../middleware/authMiddleware');

// Public routes
router.get('/', getTags);

// Admin protected routes
router.post('/', protect, createTag);
router.delete('/:id', protect, deleteTag);

module.exports = router;
