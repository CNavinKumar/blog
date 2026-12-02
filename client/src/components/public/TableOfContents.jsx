import React from 'react';
import { TocIcon } from '../common/CorporateIcons';

function TableOfContents({ items = [] }) {
  if (!items || items.length === 0) return null;

  return (
    <div
      style={{
        backgroundColor: 'var(--color-bg-secondary)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-lg)',
        padding: '24px',
        margin: '36px 0',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: 'var(--text-sm)',
          fontWeight: 'var(--font-bold)',
          color: 'var(--color-text-primary)',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          marginBottom: '16px',
        }}
      >
        <TocIcon size={16} />
        <span>Table of Contents</span>
      </div>

      <ol
        style={{
          listStyleType: 'decimal',
          paddingLeft: '20px',
          margin: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}
      >
        {items.map((item, idx) => (
          <li key={idx}>
            <a
              href={`#${item.id}`}
              style={{
                fontSize: 'var(--text-sm)',
                color: 'var(--color-text-secondary)',
                textDecoration: 'none',
                transition: 'color var(--transition-fast)',
              }}
              onMouseEnter={(e) => (e.target.style.color = 'var(--color-primary)')}
              onMouseLeave={(e) => (e.target.style.color = 'var(--color-text-secondary)')}
            >
              {item.title}
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default TableOfContents;
