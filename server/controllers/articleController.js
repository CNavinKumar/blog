const slugify = require('slugify');
const Article = require('../models/Article');
const Category = require('../models/Category');
const Author = require('../models/Author');
const Tag = require('../models/Tag');

/**
 * Automatically promotes scheduled articles whose scheduledAt timestamp has passed.
 */
async function publishDueScheduledArticles() {
  const now = new Date();
  await Article.updateMany(
    {
      status: 'scheduled',
      scheduledAt: { $lte: now },
    },
    [
      {
        $set: {
          status: 'published',
          publishedAt: { $ifNull: ['$scheduledAt', now] },
        },
      },
    ]
  );
}

/**
 * Resolves an array of tag IDs or tag names into valid Tag ObjectIds.
 */
async function resolveTagIds(rawTags) {
  if (!Array.isArray(rawTags) || rawTags.length === 0) return [];

  const resolvedIds = [];
  for (const item of rawTags) {
    if (!item) continue;
    const str = String(item).trim();
    if (!str) continue;

    if (/^[0-9a-fA-F]{24}$/.test(str)) {
      resolvedIds.push(str);
      continue;
    }

    const slug = slugify(str, { lower: true, strict: true });
    let tagDoc = await Tag.findOne({ slug });
    if (!tagDoc) {
      tagDoc = await Tag.create({ name: str, slug });
    }
    resolvedIds.push(tagDoc._id);
  }
  return resolvedIds;
}

// @desc    Get published articles with search, category, tag, author, sort & pagination
// @route   GET /api/articles
// @access  Public
exports.getArticles = async (req, res) => {
  try {
    await publishDueScheduledArticles();

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 6));
    const startIndex = (page - 1) * limit;

    const query = { status: 'published' };

    if (req.query.category && req.query.category !== 'all') {
      const categoryDoc = await Category.findOne({ slug: req.query.category });
      if (!categoryDoc) {
        return res.status(200).json({
          success: true,
          count: 0,
          total: 0,
          totalPages: 1,
          currentPage: page,
          data: [],
        });
      }
      query.category = categoryDoc._id;
    }

    if (req.query.tag && req.query.tag !== 'all') {
      const tagDoc = await Tag.findOne({ slug: req.query.tag });
      if (!tagDoc) {
        return res.status(200).json({
          success: true,
          count: 0,
          total: 0,
          totalPages: 1,
          currentPage: page,
          data: [],
        });
      }
      query.tags = tagDoc._id;
    }

    if (req.query.author) {
      const authorQuery = /^[0-9a-fA-F]{24}$/.test(req.query.author)
        ? { _id: req.query.author }
        : { username: req.query.author.toLowerCase() };
      const authorDoc = await Author.findOne(authorQuery);
      if (authorDoc) {
        query.author = authorDoc._id;
      }
    }

    if (req.query.featured === 'true') {
      query.isFeatured = true;
    }

    if (req.query.search && req.query.search.trim()) {
      const term = req.query.search.trim();
      query.$or = [
        { title: { $regex: term, $options: 'i' } },
        { excerpt: { $regex: term, $options: 'i' } },
        { content: { $regex: term, $options: 'i' } },
      ];
    }

    const sortOrder =
      req.query.sort === 'popular'
        ? { views: -1, publishedAt: -1 }
        : { publishedAt: -1, createdAt: -1 };

    const total = await Article.countDocuments(query);
    const articles = await Article.find(query)
      .populate('category', 'name slug')
      .populate('author', 'name username role avatar')
      .populate('tags', 'name slug')
      .sort(sortOrder)
      .skip(startIndex)
      .limit(limit);

    res.status(200).json({
      success: true,
      count: articles.length,
      total,
      totalPages: Math.ceil(total / limit) || 1,
      currentPage: page,
      data: articles,
    });
  } catch (error) {
    console.error('[getArticles Error]:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get featured published articles
// @route   GET /api/articles/featured
// @access  Public
exports.getFeaturedArticles = async (req, res) => {
  try {
    await publishDueScheduledArticles();

    const limit = Math.min(10, Math.max(1, parseInt(req.query.limit, 10) || 4));
    const articles = await Article.find({
      status: 'published',
      isFeatured: true,
    })
      .populate('category', 'name slug')
      .populate('author', 'name username role avatar')
      .populate('tags', 'name slug')
      .sort({ publishedAt: -1 })
      .limit(limit);

    res.status(200).json({ success: true, count: articles.length, data: articles });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get popular published articles (sorted by views)
// @route   GET /api/articles/popular
// @access  Public
exports.getPopularArticles = async (req, res) => {
  try {
    await publishDueScheduledArticles();

    const limit = Math.min(10, Math.max(1, parseInt(req.query.limit, 10) || 4));
    const articles = await Article.find({ status: 'published' })
      .populate('category', 'name slug')
      .populate('author', 'name username role avatar')
      .populate('tags', 'name slug')
      .sort({ views: -1, publishedAt: -1 })
      .limit(limit);

    res.status(200).json({ success: true, count: articles.length, data: articles });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single published article by slug and increment view count
// @route   GET /api/articles/:slug
// @access  Public
exports.getArticleBySlug = async (req, res) => {
  try {
    await publishDueScheduledArticles();

    const article = await Article.findOneAndUpdate(
      {
        slug: req.params.slug,
        status: 'published',
      },
      { $inc: { views: 1 } },
      { new: true }
    )
      .populate('category', 'name slug description')
      .populate('author', 'name username role avatar bio twitter linkedin github')
      .populate('tags', 'name slug');

    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    res.status(200).json({ success: true, data: article });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get related articles by category or shared tags
// @route   GET /api/articles/:slug/related
// @access  Public
exports.getRelatedArticles = async (req, res) => {
  try {
    const currentArticle = await Article.findOne({ slug: req.params.slug });
    if (!currentArticle) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    let related = await Article.find({
      _id: { $ne: currentArticle._id },
      category: currentArticle.category,
      status: 'published',
    })
      .populate('category', 'name slug')
      .populate('author', 'name username role avatar')
      .sort({ publishedAt: -1 })
      .limit(3);

    if (related.length < 3) {
      const existingIds = [currentArticle._id, ...related.map((item) => item._id)];
      const fallback = await Article.find({
        _id: { $nin: existingIds },
        status: 'published',
      })
        .populate('category', 'name slug')
        .populate('author', 'name username role avatar')
        .sort({ publishedAt: -1 })
        .limit(3 - related.length);
      related = [...related, ...fallback];
    }

    res.status(200).json({ success: true, count: related.length, data: related });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Previous and Next navigation articles
// @route   GET /api/articles/:slug/navigation
// @access  Public
exports.getArticleNavigation = async (req, res) => {
  try {
    const current = await Article.findOne({ slug: req.params.slug, status: 'published' });
    if (!current) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    const anchorDate = current.publishedAt || current.createdAt;

    const prev = await Article.findOne({
      status: 'published',
      _id: { $ne: current._id },
      publishedAt: { $lt: anchorDate },
    })
      .sort({ publishedAt: -1 })
      .select('title slug');

    const next = await Article.findOne({
      status: 'published',
      _id: { $ne: current._id },
      publishedAt: { $gt: anchorDate },
    })
      .sort({ publishedAt: 1 })
      .select('title slug');

    res.status(200).json({ success: true, data: { prev, next } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ==========================================================================
   ADMIN CONTROLLER ENDPOINTS (PROTECTED VIA JWT AUTH)
   ========================================================================== */

// @desc    Get all articles (including drafts & scheduled) for admin CMS table
// @route   GET /api/articles/admin/all
// @access  Private (Admin)
exports.getAdminArticles = async (req, res) => {
  try {
    await publishDueScheduledArticles();

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const startIndex = (page - 1) * limit;

    const query = {};

    if (req.query.status && req.query.status !== 'all') {
      query.status = req.query.status;
    }

    if (req.query.search && req.query.search.trim()) {
      query.title = { $regex: req.query.search.trim(), $options: 'i' };
    }

    const total = await Article.countDocuments(query);
    const articles = await Article.find(query)
      .populate('category', 'name slug')
      .populate('author', 'name username avatar')
      .populate('tags', 'name slug')
      .sort({ createdAt: -1 })
      .skip(startIndex)
      .limit(limit);

    res.status(200).json({
      success: true,
      total,
      totalPages: Math.ceil(total / limit) || 1,
      currentPage: page,
      data: articles,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single article by ID (for admin editing)
// @route   GET /api/articles/admin/:id
// @access  Private (Admin)
exports.getArticleById = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id)
      .populate('category', 'name slug')
      .populate('author', 'name username email avatar')
      .populate('tags', 'name slug');

    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    res.status(200).json({ success: true, data: article });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new article
// @route   POST /api/articles/admin
// @access  Private (Admin)
exports.createArticle = async (req, res) => {
  try {
    const payload = { ...req.body };

    if (!payload.slug || !payload.slug.trim()) {
      payload.slug = slugify(payload.title || 'article', { lower: true, strict: true });
    } else {
      payload.slug = slugify(payload.slug, { lower: true, strict: true });
    }

    if (payload.status === 'scheduled') {
      if (!payload.scheduledAt) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a scheduled date and time for scheduled articles.',
        });
      }
      const scheduledDate = new Date(payload.scheduledAt);
      if (Number.isNaN(scheduledDate.getTime())) {
        return res.status(400).json({ success: false, message: 'Invalid scheduledAt date.' });
      }
      payload.scheduledAt = scheduledDate;
    } else {
      payload.scheduledAt = null;
    }

    if (payload.status === 'published' && !payload.publishedAt) {
      payload.publishedAt = new Date();
    }

    if (Array.isArray(payload.tags)) {
      payload.tags = await resolveTagIds(payload.tags);
    }

    const article = await Article.create(payload);
    const populated = await Article.findById(article._id)
      .populate('category', 'name slug')
      .populate('author', 'name username avatar')
      .populate('tags', 'name slug');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update article
// @route   PUT /api/articles/admin/:id
// @access  Private (Admin)
exports.updateArticle = async (req, res) => {
  try {
    const existing = await Article.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    const payload = { ...req.body };

    if (payload.slug !== undefined) {
      payload.slug = payload.slug.trim()
        ? slugify(payload.slug, { lower: true, strict: true })
        : slugify(payload.title || existing.title, { lower: true, strict: true });
    }

    if (payload.content) {
      const plainText = payload.content.replace(/<[^>]*>/g, ' ').trim();
      const wordCount = plainText ? plainText.split(/\s+/).length : 1;
      payload.readTime = Math.max(1, Math.ceil(wordCount / 200));
    }

    if (payload.status === 'scheduled') {
      if (!payload.scheduledAt && !existing.scheduledAt) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a scheduled date and time for scheduled articles.',
        });
      }
      if (payload.scheduledAt) {
        payload.scheduledAt = new Date(payload.scheduledAt);
      }
    } else if (payload.status === 'published') {
      payload.scheduledAt = null;
      if (!existing.publishedAt && !payload.publishedAt) {
        payload.publishedAt = new Date();
      }
    }

    if (Array.isArray(payload.tags)) {
      payload.tags = await resolveTagIds(payload.tags);
    }

    const article = await Article.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    })
      .populate('category', 'name slug')
      .populate('author', 'name username avatar')
      .populate('tags', 'name slug');

    res.status(200).json({ success: true, data: article });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete article
// @route   DELETE /api/articles/admin/:id
// @access  Private (Admin)
exports.deleteArticle = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);
    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    await article.deleteOne();
    res.status(200).json({ success: true, message: 'Article deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get dashboard metrics (Total, Published, Draft, Scheduled, Categories, Authors, Tags)
// @route   GET /api/articles/admin/stats
// @access  Private (Admin)
exports.getDashboardStats = async (req, res) => {
  try {
    await publishDueScheduledArticles();

    const total = await Article.countDocuments();
    const published = await Article.countDocuments({ status: 'published' });
    const draft = await Article.countDocuments({ status: 'draft' });
    const scheduled = await Article.countDocuments({ status: 'scheduled' });
    const categoriesCount = await Category.countDocuments();
    const authorsCount = await Author.countDocuments();
    const tagsCount = await Tag.countDocuments();

    const recentArticles = await Article.find()
      .populate('category', 'name')
      .populate('author', 'name username')
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      stats: {
        total,
        published,
        draft,
        scheduled,
        categoriesCount,
        authorsCount,
        tagsCount,
      },
      recentArticles,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
