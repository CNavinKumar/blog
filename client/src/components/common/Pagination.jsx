import React from 'react';

function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    pages.push(i);
  }

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '6px',
        marginTop: '48px',
      }}
    >
      {/* Previous Button */}
      <button
        type="button"
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
        style={{
          padding: '8px 16px',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--color-border)',
          backgroundColor: '#ffffff',
          color: currentPage === 1 ? 'var(--color-text-muted)' : 'var(--color-text-primary)',
          cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
          fontSize: 'var(--text-sm)',
          fontWeight: 'var(--font-medium)',
        }}
      >
        ← Previous
      </button>

      {/* Number Buttons */}
      {pages.map((p) => {
        const isActive = p === currentPage;
        return (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            style={{
              width: '38px',
              height: '38px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 'var(--radius-md)',
              border: '1px solid',
              borderColor: isActive ? 'var(--color-primary)' : 'var(--color-border)',
              backgroundColor: isActive ? 'var(--color-primary)' : '#ffffff',
              color: isActive ? '#ffffff' : 'var(--color-text-primary)',
              cursor: 'pointer',
              fontSize: 'var(--text-sm)',
              fontWeight: isActive ? 'var(--font-bold)' : 'var(--font-medium)',
            }}
          >
            {p}
          </button>
        );
      })}

      {/* Next Button */}
      <button
        type="button"
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        style={{
          padding: '8px 16px',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--color-border)',
          backgroundColor: '#ffffff',
          color: currentPage === totalPages ? 'var(--color-text-muted)' : 'var(--color-text-primary)',
          cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
          fontSize: 'var(--text-sm)',
          fontWeight: 'var(--font-medium)',
        }}
      >
        Next →
      </button>
    </div>
  );
}

export default Pagination;
