import React from 'react';
import { Link } from 'react-router-dom';

function Breadcrumb({ items }) {
  if (!items || items.length === 0) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        fontSize: 'var(--text-xs)',
        color: 'var(--color-text-muted)',
        marginBottom: '24px',
        flexWrap: 'wrap',
      }}
    >
      <Link to="/" style={{ color: 'var(--color-text-muted)' }}>
        Home
      </Link>

      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={idx}>
            <span style={{ color: 'var(--color-border-dark)' }}>/</span>
            {isLast || !item.to ? (
              <span
                style={{
                  color: isLast ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
                  fontWeight: isLast ? 'var(--font-semibold)' : 'normal',
                  maxWidth: '300px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  display: 'inline-block',
                }}
              >
                {item.label}
              </span>
            ) : (
              <Link to={item.to} style={{ color: 'var(--color-text-muted)' }}>
                {item.label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

export default Breadcrumb;
