import React from 'react';
import { Link } from 'react-router-dom';
import { resolveMediaUrl } from '../../services/api';

function AuthorBio({ author }) {
  if (!author) return null;

  const avatarUrl = resolveMediaUrl(author.avatar);

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '20px',
        backgroundColor: 'var(--color-bg-secondary)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-lg)',
        padding: '28px',
        margin: '48px 0',
        flexWrap: 'wrap',
      }}
    >
      {avatarUrl && (
        <img
          src={avatarUrl}
          alt={author.name}
          style={{
            width: '72px',
            height: '72px',
            borderRadius: 'var(--radius-full)',
            objectFit: 'cover',
            border: '2px solid var(--color-border)',
            flexShrink: 0,
          }}
        />
      )}
      <div style={{ flex: '1 1 240px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
          <h4 style={{ margin: 0, fontSize: 'var(--text-lg)' }}>
            {author.username ? (
              <Link to={`/authors/${author.username}`} style={{ color: 'var(--color-text-primary)' }}>
                {author.name}
              </Link>
            ) : (
              author.name
            )}
          </h4>
          {author.username && (
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
              @{author.username}
            </span>
          )}
          <span
            style={{
              fontSize: 'var(--text-xs)',
              backgroundColor: 'var(--color-primary-light)',
              color: 'var(--color-primary-dark)',
              padding: '2px 8px',
              borderRadius: 'var(--radius-full)',
              fontWeight: 'var(--font-medium)',
            }}
          >
            Author
          </span>
        </div>
        <p
          style={{
            fontSize: 'var(--text-xs)',
            color: 'var(--color-text-muted)',
            fontWeight: 'var(--font-medium)',
            marginBottom: '10px',
          }}
        >
          {author.role || 'Senior Technology Contributor'}
        </p>
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', margin: '0 0 12px 0', lineHeight: 1.6 }}>
          {author.bio ||
            'Shares architectural blueprints, software engineering practices, and technical insights on NOKO Tech.'}
        </p>
        {author.username && (
          <Link
            to={`/authors/${author.username}`}
            style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--font-semibold)' }}
          >
            View all articles by {author.name} →
          </Link>
        )}
      </div>
    </div>
  );
}

export default AuthorBio;
