import React from 'react';
import ArticleCard from './ArticleCard';

function RelatedArticles({ articles = [] }) {
  if (!articles || articles.length === 0) return null;

  return (
    <section style={{ margin: '64px 0 32px 0' }}>
      <div style={{ marginBottom: '28px' }}>
        <span className="badge badge-primary" style={{ marginBottom: '8px' }}>
          Recommended Reading
        </span>
        <h3 style={{ fontSize: 'var(--text-2xl)' }}>Related Technical Articles</h3>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
          Continue exploring related architecture guides and development patterns.
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '24px',
        }}
      >
        {articles.map((article) => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </div>
    </section>
  );
}

export default RelatedArticles;
