const mongoose = require('mongoose');
const slugify = require('slugify');

const articleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide an article title'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      index: true,
    },
    content: {
      type: String,
      required: [true, 'Please provide article content'],
      minlength: [50, 'Article content must be at least 50 characters'],
    },
    excerpt: {
      type: String,
      required: [true, 'Please provide a short excerpt'],
      trim: true,
      maxlength: [350, 'Excerpt cannot exceed 350 characters'],
    },
    featuredImage: {
      type: String,
      required: [true, 'Please provide a featured image URL or upload'],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Please assign a category to the article'],
      index: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Author',
      required: [true, 'Please assign an author to the article'],
      index: true,
    },
    tags: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Tag',
      },
    ],
    status: {
      type: String,
      enum: ['draft', 'published', 'scheduled'],
      default: 'draft',
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    views: {
      type: Number,
      default: 0,
      index: true,
    },
    readTime: {
      type: Number,
      default: 5,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
    scheduledAt: {
      type: Date,
      default: null,
    },
    seo: {
      metaTitle: {
        type: String,
        maxlength: 70,
        default: '',
      },
      metaDescription: {
        type: String,
        maxlength: 160,
        default: '',
      },
      canonicalUrl: {
        type: String,
        default: '',
      },
      ogImage: {
        type: String,
        default: '',
      },
    },
  },
  {
    timestamps: true,
  }
);

// Auto-generate slug, reading time, and publication date before saving
articleSchema.pre('save', function (next) {
  if (this.isModified('title') && (!this.slug || !this.slug.trim())) {
    this.slug = slugify(this.title, { lower: true, strict: true });
  }

  if (this.isModified('content') && this.content) {
    const plainText = this.content.replace(/<[^>]*>/g, ' ').trim();
    const wordCount = plainText ? plainText.split(/\s+/).length : 1;
    this.readTime = Math.max(1, Math.ceil(wordCount / 200));
  }

  if (this.isModified('status') && this.status === 'published' && !this.publishedAt) {
    this.publishedAt = new Date();
  }

  next();
});

// Full-text search index across title, excerpt, and content
articleSchema.index({ title: 'text', excerpt: 'text', content: 'text' });

module.exports = mongoose.model('Article', articleSchema);
