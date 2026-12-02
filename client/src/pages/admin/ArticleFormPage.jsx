import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { articleService } from '../../services/articleService';
import { categoryService } from '../../services/categoryService';
import { authorService } from '../../services/authorService';
import { tagService } from '../../services/tagService';
import { uploadService } from '../../services/uploadService';
import { resolveMediaUrl } from '../../services/api';

function toLocalDateTimeInput(dateValue) {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function ArticleFormPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const contentRef = useRef(null);

  const [categories, setCategories] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [availableTags, setAvailableTags] = useState([]);
  const [newTagInput, setNewTagInput] = useState('');

  const [loading, setLoading] = useState(false);
  const [uploadingFeatured, setUploadingFeatured] = useState(false);
  const [uploadingInline, setUploadingInline] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEditMode);
  const [errorMessage, setErrorMessage] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    featuredImage: '',
    category: '',
    author: '',
    tags: [],
    status: 'draft',
    scheduledAt: '',
    isFeatured: false,
    seo: {
      metaTitle: '',
      metaDescription: '',
      canonicalUrl: '',
      ogImage: '',
    },
  });

  useEffect(() => {
    const initData = async () => {
      try {
        const [catRes, authRes, tagRes] = await Promise.all([
          categoryService.getCategories(),
          authorService.getAuthors(),
          tagService.getTags(),
        ]);

        const cats = catRes.success ? catRes.data : [];
        const auths = authRes.success ? authRes.data : [];
        const tgs = tagRes.success ? tagRes.data : [];

        setCategories(cats);
        setAuthors(auths);
        setAvailableTags(tgs);

        if (isEditMode) {
          const artRes = await articleService.getArticleById(id);
          if (artRes.success && artRes.data) {
            const art = artRes.data;
            setFormData({
              title: art.title || '',
              slug: art.slug || '',
              excerpt: art.excerpt || '',
              content: art.content || '',
              featuredImage: art.featuredImage || '',
              category: art.category?._id || art.category || (cats[0]?._id || ''),
              author: art.author?._id || art.author || (auths[0]?._id || ''),
              tags: (art.tags || []).map((t) => t._id || t),
              status: art.status || 'draft',
              scheduledAt: toLocalDateTimeInput(art.scheduledAt),
              isFeatured: Boolean(art.isFeatured),
              seo: {
                metaTitle: art.seo?.metaTitle || '',
                metaDescription: art.seo?.metaDescription || '',
                canonicalUrl: art.seo?.canonicalUrl || '',
                ogImage: art.seo?.ogImage || '',
              },
            });
          }
        } else {
          setFormData((prev) => ({
            ...prev,
            category: prev.category || (cats[0]?._id || ''),
            author: prev.author || (auths[0]?._id || ''),
          }));
        }
      } catch (err) {
        setErrorMessage(`Error loading form data: ${err.message}`);
      } finally {
        setFetchLoading(false);
      }
    };

    initData();
  }, [id, isEditMode]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name.startsWith('seo.')) {
      const field = name.split('.')[1];
      setFormData((prev) => ({
        ...prev,
        seo: { ...prev.seo, [field]: value },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value,
      }));
    }
  };

  const toggleTag = (tagId) => {
    setFormData((prev) => {
      const exists = prev.tags.includes(tagId);
      return {
        ...prev,
        tags: exists ? prev.tags.filter((idItem) => idItem !== tagId) : [...prev.tags, tagId],
      };
    });
  };

  const handleAddTag = async () => {
    const trimmed = newTagInput.trim();
    if (!trimmed) return;
    try {
      const res = await tagService.createTag(trimmed);
      if (res.success && res.data) {
        setAvailableTags((prev) =>
          prev.some((t) => t._id === res.data._id) ? prev : [...prev, res.data]
        );
        setFormData((prev) => ({
          ...prev,
          tags: prev.tags.includes(res.data._id) ? prev.tags : [...prev.tags, res.data._id],
        }));
        setNewTagInput('');
      }
    } catch (err) {
      setErrorMessage(`Tag error: ${err.message}`);
    }
  };

  const handleFeaturedFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFeatured(true);
    setErrorMessage('');
    try {
      const res = await uploadService.uploadFeaturedImage(file);
      if (res.success && res.imageUrl) {
        setFormData((prev) => ({ ...prev, featuredImage: res.imageUrl }));
      }
    } catch (err) {
      setErrorMessage(`Featured image upload failed: ${err.message}`);
    } finally {
      setUploadingFeatured(false);
    }
  };

  const insertSnippet = (before, after = '') => {
    const textarea = contentRef.current;
    if (!textarea) {
      setFormData((prev) => ({ ...prev, content: `${prev.content}${before}${after}` }));
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = formData.content.slice(start, end) || 'Section text';
    const nextValue =
      formData.content.slice(0, start) + before + selected + after + formData.content.slice(end);
    setFormData((prev) => ({ ...prev, content: nextValue }));
  };

  const handleInlineImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingInline(true);
    setErrorMessage('');
    try {
      const res = await uploadService.uploadContentImage(file);
      if (res.success && res.imageUrl) {
        const imgTag = `\n<figure><img src="${resolveMediaUrl(res.imageUrl)}" alt="Article diagram" /></figure>\n`;
        setFormData((prev) => ({ ...prev, content: prev.content + imgTag }));
      }
    } catch (err) {
      setErrorMessage(`Inline image upload failed: ${err.message}`);
    } finally {
      setUploadingInline(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!formData.title || !formData.content || !formData.excerpt || !formData.featuredImage || !formData.category || !formData.author) {
      setErrorMessage('Please fill in all mandatory fields (Title, Category, Author, Featured Image, Excerpt, Content).');
      return;
    }

    if (formData.status === 'scheduled' && !formData.scheduledAt) {
      setErrorMessage('Please select a scheduled publication date and time.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...formData,
        scheduledAt: formData.status === 'scheduled' ? new Date(formData.scheduledAt).toISOString() : null,
      };

      if (isEditMode) {
        await articleService.updateArticle(id, payload);
      } else {
        await articleService.createArticle(payload);
      }
      navigate('/admin/articles');
    } catch (err) {
      setErrorMessage(err.message || 'Failed to save article.');
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return <div style={{ padding: '40px', textAlign: 'center' }}>Loading article details...</div>;
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: 'var(--text-3xl)', marginBottom: '4px' }}>
            {isEditMode ? 'Edit Article' : 'Create New Article'}
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)', margin: 0 }}>
            {isEditMode ? 'Update article content, author, tags, SEO metadata, or status' : 'Draft, schedule, or publish a technical article'}
          </p>
        </div>
        <Link to="/admin/articles" className="btn btn-outline" style={{ fontSize: 'var(--text-xs)' }}>
          ← Back to Articles
        </Link>
      </div>

      {errorMessage && (
        <div
          style={{
            backgroundColor: 'var(--color-error-bg)',
            color: 'var(--color-error)',
            padding: '12px 16px',
            borderRadius: 'var(--radius-md)',
            marginBottom: '24px',
            fontSize: 'var(--text-sm)',
            border: '1px solid #fecaca',
          }}
        >
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="admin-table-card" style={{ padding: '32px' }}>
        {/* Title */}
        <div className="form-group">
          <label className="form-label" htmlFor="title">Article Title *</label>
          <input
            id="title"
            name="title"
            type="text"
            required
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g. Modular Architecture Patterns for Growing React Codebases"
            className="form-control"
          />
        </div>

        {/* Slug */}
        <div className="form-group">
          <label className="form-label" htmlFor="slug">URL Slug (Leave blank to auto-generate)</label>
          <input
            id="slug"
            name="slug"
            type="text"
            value={formData.slug}
            onChange={handleChange}
            placeholder="e.g. modular-architecture-patterns"
            className="form-control"
          />
        </div>

        {/* Category, Author & Status */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="category">Category *</label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="form-control"
              required
            >
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="author">Author *</label>
            <select
              id="author"
              name="author"
              value={formData.author}
              onChange={handleChange}
              className="form-control"
              required
            >
              {authors.map((a) => (
                <option key={a._id} value={a._id}>
                  {a.name} (@{a.username})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="status">Publication Status *</label>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="form-control"
            >
              <option value="draft">Draft (Unpublished)</option>
              <option value="published">Published (Live)</option>
              <option value="scheduled">Scheduled (Future release)</option>
            </select>
          </div>
        </div>

        {formData.status === 'scheduled' && (
          <div className="form-group">
            <label className="form-label" htmlFor="scheduledAt">Scheduled Publish Date &amp; Time *</label>
            <input
              id="scheduledAt"
              name="scheduledAt"
              type="datetime-local"
              value={formData.scheduledAt}
              onChange={handleChange}
              className="form-control"
              required
            />
          </div>
        )}

        {/* Featured Image Upload + URL */}
        <div className="form-group">
          <label className="form-label" htmlFor="featuredImage">Featured Image (URL or Upload) *</label>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              id="featuredImage"
              name="featuredImage"
              type="text"
              required
              value={formData.featuredImage}
              onChange={handleChange}
              placeholder="/images/articles/software-development.jpg or https://..."
              className="form-control"
              style={{ flex: '1 1 300px' }}
            />
            <label className="btn btn-outline" style={{ cursor: 'pointer', fontSize: 'var(--text-xs)', padding: '10px 16px' }}>
              {uploadingFeatured ? 'Uploading...' : 'Upload Image'}
              <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleFeaturedFileUpload} hidden />
            </label>
          </div>
          {formData.featuredImage && (
            <div style={{ marginTop: '12px', width: '220px', height: '124px', borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid var(--color-border)' }}>
              <img
                src={resolveMediaUrl(formData.featuredImage)}
                alt="Featured preview"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          )}
        </div>

        {/* Tags */}
        <div className="form-group">
          <label className="form-label">Tags</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
            {availableTags.map((tag) => {
              const selected = formData.tags.includes(tag._id);
              return (
                <button
                  key={tag._id}
                  type="button"
                  onClick={() => toggleTag(tag._id)}
                  style={{
                    padding: '5px 12px',
                    borderRadius: 'var(--radius-full)',
                    border: '1px solid',
                    fontSize: 'var(--text-xs)',
                    cursor: 'pointer',
                    backgroundColor: selected ? 'var(--color-primary)' : '#ffffff',
                    color: selected ? '#ffffff' : 'var(--color-text-secondary)',
                    borderColor: selected ? 'var(--color-primary)' : 'var(--color-border)',
                  }}
                >
                  #{tag.name}
                </button>
              );
            })}
          </div>
          <div style={{ display: 'flex', gap: '8px', maxWidth: '340px' }}>
            <input
              type="text"
              value={newTagInput}
              onChange={(e) => setNewTagInput(e.target.value)}
              placeholder="Add new tag..."
              className="form-control"
              style={{ padding: '8px 12px' }}
            />
            <button type="button" onClick={handleAddTag} className="btn btn-outline" style={{ fontSize: 'var(--text-xs)', padding: '8px 14px' }}>
              Add
            </button>
          </div>
        </div>

        {/* Excerpt */}
        <div className="form-group">
          <label className="form-label" htmlFor="excerpt">Short Description / Excerpt * (Max 350 chars)</label>
          <textarea
            id="excerpt"
            name="excerpt"
            required
            rows="3"
            maxLength="350"
            value={formData.excerpt}
            onChange={handleChange}
            placeholder="Brief summary displayed on article cards..."
            className="form-control"
          />
        </div>

        {/* Rich Content Editor Toolbar + Textarea / Preview */}
        <div className="form-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
            <label className="form-label" htmlFor="content" style={{ marginBottom: 0 }}>
              Full Article Content (HTML) *
            </label>
            <button
              type="button"
              onClick={() => setPreviewMode((p) => !p)}
              className="btn btn-outline"
              style={{ padding: '4px 12px', fontSize: 'var(--text-xs)' }}
            >
              {previewMode ? 'Back to Editor' : 'Preview Content'}
            </button>
          </div>

          {!previewMode && (
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '8px', padding: '8px', backgroundColor: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
              <button type="button" className="action-btn" onClick={() => insertSnippet('<h2>', '</h2>')}>H2</button>
              <button type="button" className="action-btn" onClick={() => insertSnippet('<h3>', '</h3>')}>H3</button>
              <button type="button" className="action-btn" onClick={() => insertSnippet('<p>', '</p>')}>Paragraph</button>
              <button type="button" className="action-btn" onClick={() => insertSnippet('<strong>', '</strong>')}>Bold</button>
              <button type="button" className="action-btn" onClick={() => insertSnippet('<em>', '</em>')}>Italic</button>
              <button type="button" className="action-btn" onClick={() => insertSnippet('<ul>\n  <li>', '</li>\n</ul>')}>List</button>
              <button type="button" className="action-btn" onClick={() => insertSnippet('<a href="https://" target="_blank" rel="noopener noreferrer">', '</a>')}>Link</button>
              <button type="button" className="action-btn" onClick={() => insertSnippet('<div class="article-code-block"><pre>', '</pre></div>')}>Code</button>
              <label className="action-btn" style={{ cursor: 'pointer', marginBottom: 0 }}>
                {uploadingInline ? 'Uploading...' : 'Insert Image'}
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleInlineImageUpload} hidden />
              </label>
            </div>
          )}

          {previewMode ? (
            <div
              style={{
                padding: '24px',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                backgroundColor: '#ffffff',
                minHeight: '240px',
              }}
              className="article-body"
              dangerouslySetInnerHTML={{ __html: formData.content }}
            />
          ) : (
            <textarea
              ref={contentRef}
              id="content"
              name="content"
              required
              rows="12"
              value={formData.content}
              onChange={handleChange}
              placeholder="<h2>1. Introduction</h2><p>Write your detailed article body content here...</p>"
              className="form-control"
              style={{ fontFamily: 'var(--font-code)', fontSize: '0.85rem' }}
            />
          )}
        </div>

        {/* Featured Checkbox */}
        <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input
            id="isFeatured"
            name="isFeatured"
            type="checkbox"
            checked={formData.isFeatured}
            onChange={handleChange}
            style={{ width: '18px', height: '18px', cursor: 'pointer' }}
          />
          <label htmlFor="isFeatured" style={{ fontSize: 'var(--text-sm)', cursor: 'pointer', fontWeight: 'var(--font-medium)' }}>
            Mark as Featured Article (Highlight on Homepage)
          </label>
        </div>

        {/* SEO Section */}
        <fieldset
          style={{
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
            padding: '20px',
            marginBottom: '32px',
          }}
        >
          <legend style={{ fontSize: 'var(--text-xs)', fontWeight: 'bold', textTransform: 'uppercase', padding: '0 8px', color: 'var(--color-primary)' }}>
            SEO Metadata (Optional)
          </legend>

          <div className="form-group">
            <label className="form-label" htmlFor="metaTitle">Custom Meta Title</label>
            <input
              id="metaTitle"
              name="seo.metaTitle"
              type="text"
              maxLength="70"
              value={formData.seo.metaTitle}
              onChange={handleChange}
              placeholder="Defaults to article title"
              className="form-control"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="metaDescription">Meta Description</label>
            <textarea
              id="metaDescription"
              name="seo.metaDescription"
              rows="2"
              maxLength="160"
              value={formData.seo.metaDescription}
              onChange={handleChange}
              placeholder="Defaults to excerpt (max 160 chars)"
              className="form-control"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="canonicalUrl">Canonical URL</label>
              <input
                id="canonicalUrl"
                name="seo.canonicalUrl"
                type="text"
                value={formData.seo.canonicalUrl}
                onChange={handleChange}
                placeholder="https://..."
                className="form-control"
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="ogImage">Open Graph Image URL</label>
              <input
                id="ogImage"
                name="seo.ogImage"
                type="text"
                value={formData.seo.ogImage}
                onChange={handleChange}
                placeholder="Defaults to featured image"
                className="form-control"
              />
            </div>
          </div>
        </fieldset>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <Link to="/admin/articles" className="btn btn-outline">
            Cancel
          </Link>
          <button type="submit" disabled={loading} className="btn btn-primary" style={{ padding: '12px 28px' }}>
            {loading ? 'Saving to Database...' : isEditMode ? 'Update Article' : 'Save Article'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ArticleFormPage;
