import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import Breadcrumb from '../../components/common/Breadcrumb';
import SocialShareBar from '../../components/public/SocialShareBar';
import TableOfContents from '../../components/public/TableOfContents';
import AuthorBio from '../../components/public/AuthorBio';
import RelatedArticles from '../../components/public/RelatedArticles';
import ArticleNavigation from '../../components/public/ArticleNavigation';
import { articleService } from '../../services/articleService';
import { resolveMediaUrl } from '../../services/api';
import { sampleArticles } from '../../data/sampleArticles';
import { formatDate } from '../../utils/formatDate';
import '../../styles/blogDetail.css';

/**
 * Extracts heading elements (h2, h3) from HTML content and injects stable anchor IDs
 * so the Table of Contents links jump accurately to each section.
 */
function processContentWithToc(htmlContent = '') {
  if (!htmlContent) return { html: '', tocItems: [] };

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlContent, 'text/html');
    const headings = doc.querySelectorAll('h2, h3');
    const tocItems = [];

    headings.forEach((heading, idx) => {
      const text = heading.textContent.trim();
      if (!text) return;
      const slug =
        heading.id ||
        text
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') ||
        `section-${idx + 1}`;
      heading.id = slug;
      tocItems.push({ id: slug, title: text });
    });

    return {
      html: doc.body.innerHTML,
      tocItems,
    };
  } catch (e) {
    return { html: htmlContent, tocItems: [] };
  }
}

function BlogDetailPage() {
  const { slug } = useParams();
  const [article, setArticle] = useState(null);
  const [relatedArticles, setRelatedArticles] = useState([]);
  const [navigation, setNavigation] = useState({ prev: null, next: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArticleData = async () => {
      setLoading(true);
      window.scrollTo(0, 0);

      try {
        const res = await articleService.getArticleBySlug(slug);
        if (res.success && res.data) {
          setArticle(res.data);

          try {
            const relRes = await articleService.getRelatedArticles(slug);
            if (relRes.success) setRelatedArticles(relRes.data);
          } catch (e) {
            // Non-critical
          }

          try {
            const navRes = await articleService.getArticleNavigation(slug);
            if (navRes.success) setNavigation(navRes.data);
          } catch (e) {
            // Non-critical
          }
        } else {
          fallbackLocalArticle();
        }
      } catch (err) {
        fallbackLocalArticle();
      } finally {
        setLoading(false);
      }
    };

    const fallbackLocalArticle = () => {
      const idx = sampleArticles.findIndex((a) => a.slug === slug);
      if (idx !== -1) {
        const localArt = sampleArticles[idx];
        setArticle(localArt);
        setNavigation({
          prev: idx > 0 ? sampleArticles[idx - 1] : null,
          next: idx < sampleArticles.length - 1 ? sampleArticles[idx + 1] : null,
        });
        setRelatedArticles(
          sampleArticles.filter((a) => a.id !== localArt.id).slice(0, 3)
        );
      } else {
        setArticle(null);
      }
    };

    fetchArticleData();
  }, [slug]);

  // Apply SEO metadata to document head
  useEffect(() => {
    if (!article) return;
    const seoTitle = article.seo?.metaTitle || article.title;
    const seoDesc = article.seo?.metaDescription || article.excerpt;
    document.title = `${seoTitle} — NOKO Tech`;

    const metaDescTag = document.querySelector('meta[name="description"]');
    if (metaDescTag && seoDesc) {
      metaDescTag.setAttribute('content', seoDesc);
    }

    return () => {
      document.title = 'NOKO Tech — Corporate Technology Blog';
    };
  }, [article]);

  const { html: renderedHtml, tocItems } = useMemo(
    () => processContentWithToc(article?.content || ''),
    [article?.content]
  );

  if (loading) {
    return (
      <div style={{ padding: '100px 24px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
        Loading article from database...
      </div>
    );
  }

  if (!article) {
    return (
      <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <h2>Article Not Found</h2>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '24px' }}>
          The article you are looking for does not exist or may have been moved.
        </p>
        <Link to="/blog" className="btn btn-primary">
          ← Return to All Articles
        </Link>
      </div>
    );
  }

  const breadcrumbs = [
    { label: 'Blog', to: '/blog' },
    ...(article.category
      ? [{ label: article.category.name, to: `/category/${article.category.slug}` }]
      : []),
    { label: article.title },
  ];

  const coverUrl = resolveMediaUrl(article.featuredImage);
  const avatarUrl = resolveMediaUrl(article.author?.avatar);

  return (
    <article className="article-page">
      <div className="article-container">
        <Breadcrumb items={breadcrumbs} />

        {/* Article Header */}
        <header className="article-header">
          {article.category && (
            <Link
              to={`/category/${article.category.slug}`}
              className="badge badge-primary"
              style={{ marginBottom: '16px', display: 'inline-block' }}
            >
              {article.category.name}
            </Link>
          )}

          <h1 className="article-main-title">{article.title}</h1>

          <div className="article-meta-bar">
            <div className="article-author-info">
              {avatarUrl && (
                <img
                  src={avatarUrl}
                  alt={article.author?.name}
                  className="article-author-avatar"
                />
              )}
              <div>
                <div className="article-author-name">
                  {article.author?.username ? (
                    <Link to={`/authors/${article.author.username}`} style={{ color: 'var(--color-text-primary)' }}>
                      {article.author.name}
                    </Link>
                  ) : (
                    article.author?.name
                  )}
                </div>
                <div className="article-author-role">{article.author?.role || 'Staff Engineer'}</div>
              </div>
            </div>

            <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', flexWrap: 'wrap' }}>
              <span>Published {formatDate(article.publishedAt || article.createdAt)}</span>
              <span>•</span>
              <span>{article.readTime || 5} min read</span>
              {typeof article.views === 'number' && (
                <>
                  <span>•</span>
                  <span>{article.views.toLocaleString()} views</span>
                </>
              )}
            </div>
          </div>

          {coverUrl && (
            <div className="article-featured-image-wrap">
              <img
                src={coverUrl}
                alt={article.title}
                className="article-featured-image"
              />
            </div>
          )}
        </header>

        {/* Dynamic Table of Contents */}
        <TableOfContents items={tocItems} />

        {/* Article Body Content */}
        <div className="article-body">
          <p className="article-lead" style={{ fontSize: '1.2rem', fontWeight: 500, color: 'var(--color-text-primary)' }}>
            {article.excerpt}
          </p>

          <div dangerouslySetInnerHTML={{ __html: renderedHtml }} />
        </div>

        {/* Tags */}
        {article.tags && article.tags.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginTop: '32px' }}>
            <span style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--font-bold)', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
              Tags:
            </span>
            {article.tags.map((tag) => (
              <Link
                key={tag._id || tag.slug}
                to={`/blog?tag=${tag.slug}`}
                style={{
                  padding: '4px 12px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: 'var(--color-bg-tertiary)',
                  color: 'var(--color-text-secondary)',
                  fontSize: 'var(--text-xs)',
                  fontWeight: 'var(--font-medium)',
                }}
              >
                #{tag.name}
              </Link>
            ))}
          </div>
        )}

        <SocialShareBar title={article.title} />

        <AuthorBio author={article.author} />

        <ArticleNavigation prevArticle={navigation.prev} nextArticle={navigation.next} />

        <RelatedArticles articles={relatedArticles} />
      </div>
    </article>
  );
}

export default BlogDetailPage;
