import React from 'react';
import { Link } from 'react-router-dom';

function ArticleNavigation({ prevArticle, nextArticle }) {
  if (!prevArticle && !nextArticle) return null;

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '20px',
        margin: '48px 0',
        paddingTop: '32px',
        borderTop: '1px solid var(--color-border)',
      }}
    >
      {/* Previous Article */}
      {prevArticle ? (
        <Link
          to={`/blog/${prevArticle.slug}`}
          style={{
            display: 'flex',
            flexDirection: 'column',
            padding: '20px',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)',
            textDecoration: 'none',
            backgroundColor: '#ffffff',
            transition: 'border-color var(--transition-fast), transform var(--transition-fast)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'var(--color-primary)';
            e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'var(--color-border)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginBottom: '6px' }}>
            ← Previous Article
          </span>
          <span
            style={{
              fontSize: 'var(--text-sm)',
              fontWeight: 'var(--font-bold)',
              color: 'var(--color-text-primary)',
              lineHeight: 1.4,
            }}
          >
            {prevArticle.title}
          </span>
        </Link>
      ) : (
        <div />
      )}

      {/* Next Article */}
      {nextArticle && (
        <Link
          to={`/blog/${nextArticle.slug}`}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            textAlign: 'right',
            padding: '20px',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)',
            textDecoration: 'none',
            backgroundColor: '#ffffff',
            transition: 'border-color var(--transition-fast), transform var(--transition-fast)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'var(--color-primary)';
            e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'var(--color-border)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginBottom: '6px' }}>
            Next Article →
          </span>
          <span
            style={{
              fontSize: 'var(--text-sm)',
              fontWeight: 'var(--font-bold)',
              color: 'var(--color-text-primary)',
              lineHeight: 1.4,
            }}
          >
            {nextArticle.title}
          </span>
        </Link>
      )}
    </div>
  );
}

export default ArticleNavigation;
