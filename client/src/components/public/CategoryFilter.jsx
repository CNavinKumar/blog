import React from 'react';

function CategoryFilter({ categories, selectedCategory, onSelectCategory }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        overflowX: 'auto',
        paddingBottom: '8px',
        scrollbarWidth: 'none',
      }}
    >
      <button
        type="button"
        onClick={() => onSelectCategory('all')}
        style={{
          whiteSpace: 'nowrap',
          padding: '8px 18px',
          borderRadius: 'var(--radius-full)',
          fontSize: 'var(--text-xs)',
          fontWeight: 'var(--font-semibold)',
          cursor: 'pointer',
          border: '1px solid',
          transition: 'all var(--transition-fast)',
          backgroundColor: selectedCategory === 'all' ? 'var(--color-primary)' : '#ffffff',
          color: selectedCategory === 'all' ? '#ffffff' : 'var(--color-text-secondary)',
          borderColor: selectedCategory === 'all' ? 'var(--color-primary)' : 'var(--color-border)',
        }}
      >
        All Articles
      </button>

      {categories.map((cat) => {
        const isActive = selectedCategory === cat.slug;
        return (
          <button
            key={cat.id || cat.slug}
            type="button"
            onClick={() => onSelectCategory(cat.slug)}
            style={{
              whiteSpace: 'nowrap',
              padding: '8px 18px',
              borderRadius: 'var(--radius-full)',
              fontSize: 'var(--text-xs)',
              fontWeight: 'var(--font-semibold)',
              cursor: 'pointer',
              border: '1px solid',
              transition: 'all var(--transition-fast)',
              backgroundColor: isActive ? 'var(--color-primary)' : '#ffffff',
              color: isActive ? '#ffffff' : 'var(--color-text-secondary)',
              borderColor: isActive ? 'var(--color-primary)' : 'var(--color-border)',
            }}
          >
            {cat.icon ? `${cat.icon} ` : ''}
            {cat.name}
          </button>
        );
      })}
    </div>
  );
}

export default CategoryFilter;
