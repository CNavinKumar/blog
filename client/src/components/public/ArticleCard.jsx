import React from 'react';
import { Link } from 'react-router-dom';
import { formatDate } from '../../utils/formatDate';
import { resolveMediaUrl } from '../../services/api';
import '../../styles/articleCard.css';

function ArticleCard({ article, isHeroFeatured = false }) {
  if (!article) return null;

  const {
    title,
    slug,
    excerpt,
    featuredImage,
    category,
    author,
    publishedAt,
    createdAt,
    readTime,
  } = article;

  const coverUrl = resolveMediaUrl(featuredImage) || '/images/articles/software-development.jpg';
  const avatarUrl = resolveMediaUrl(author?.avatar);

  return (
    <article className={`article-card ${isHeroFeatured ? 'article-card-featured' : ''}`}>
      <Link to={`/blog/${slug}`} className="card-image-link" tabIndex="-1">
        <div className="card-image-wrap">
          <img
            src={coverUrl}
            alt={title}
            className="card-image"
            loading="lazy"
          />
        </div>
      </Link>

      <div className="card-body">
        {category && (
          <Link
            to={`/category/${category.slug}`}
            className="badge badge-primary card-category"
          >
            {category.name}
          </Link>
        )}

        <h3 className="card-title">
          <Link to={`/blog/${slug}`}>{title}</Link>
        </h3>

        <p className="card-excerpt">{excerpt}</p>

        <div className="card-footer">
          {author?.username ? (
            <Link to={`/authors/${author.username}`} className="card-author" style={{ textDecoration: 'none' }}>
              {avatarUrl && (
                <img
                  src={avatarUrl}
                  alt={author.name}
                  className="author-avatar"
                />
              )}
              <span className="author-name">{author.name}</span>
            </Link>
          ) : (
            <div className="card-author">
              {avatarUrl && (
                <img
                  src={avatarUrl}
                  alt={author?.name || 'Author'}
                  className="author-avatar"
                />
              )}
              <span className="author-name">{author?.name || 'Editorial Team'}</span>
            </div>
          )}

          <div className="card-meta">
            <span className="card-date">{formatDate(publishedAt || createdAt)}</span>
            <span className="meta-dot">•</span>
            <span className="card-read-time">{readTime || 5} min read</span>
          </div>
        </div>
      </div>
    </article>
  );
}

export default ArticleCard;
