import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { articleService } from '../../services/articleService';
import { formatDate } from '../../utils/formatDate';

function ArticleListPage() {
  const [articles, setArticles] = useState([]);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);

  const fetchArticles = async () => {
    setLoading(true);
    try {
      const res = await articleService.getAdminArticles({
        page: currentPage,
        limit: 10,
        status: statusFilter,
        search: searchQuery,
      });
      if (res.success) {
        setArticles(res.data);
        setTotal(res.total);
        setTotalPages(res.totalPages);
      }
    } catch (err) {
      console.error('Failed to fetch admin articles:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchArticles();
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      const res = await articleService.deleteArticle(deleteId);
      if (res.success) {
        setDeleteId(null);
        fetchArticles();
      }
    } catch (err) {
      alert(`Delete failed: ${err.message}`);
    }
  };

  return (
    <div>
      {/* Page Title & Action */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontSize: 'var(--text-3xl)', marginBottom: '4px' }}>All Articles</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)', margin: 0 }}>
            Total {total} articles found in database
          </p>
        </div>
        <Link to="/admin/articles/create" className="btn btn-primary">
          + Create New Article
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px',
          marginBottom: '20px',
          flexWrap: 'wrap',
        }}
      >
        {/* Status Filters */}
        <div style={{ display: 'flex', gap: '6px' }}>
          {['all', 'published', 'draft', 'scheduled'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => {
                setStatusFilter(status);
                setCurrentPage(1);
              }}
              style={{
                padding: '6px 14px',
                borderRadius: 'var(--radius-md)',
                fontSize: 'var(--text-xs)',
                fontWeight: 'var(--font-semibold)',
                cursor: 'pointer',
                border: '1px solid',
                textTransform: 'capitalize',
                backgroundColor: statusFilter === status ? 'var(--color-primary)' : '#ffffff',
                color: statusFilter === status ? '#ffffff' : 'var(--color-text-secondary)',
                borderColor: statusFilter === status ? 'var(--color-primary)' : 'var(--color-border)',
              }}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Search */}
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            placeholder="Search by title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              padding: '8px 14px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              fontSize: 'var(--text-xs)',
              width: '240px',
              outline: 'none',
            }}
          />
          <button type="submit" className="btn btn-outline" style={{ padding: '8px 14px', fontSize: 'var(--text-xs)' }}>
            Search
          </button>
        </form>
      </div>

      {/* Table Card */}
      <div className="admin-table-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Author</th>
              <th>Featured</th>
              <th>Status</th>
              <th>Date</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '40px' }}>
                  Loading articles...
                </td>
              </tr>
            ) : articles.length > 0 ? (
              articles.map((art) => (
                <tr key={art._id}>
                  <td>
                    <strong style={{ display: 'block', maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {art.title}
                    </strong>
                    <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>
                      /{art.slug}
                    </span>
                  </td>
                  <td>{art.category?.name || 'Uncategorized'}</td>
                  <td>{art.author?.name || 'Staff'}</td>
                  <td>{art.isFeatured ? 'Yes' : 'No'}</td>
                  <td>
                    <span className={`badge badge-${art.status}`}>
                      {art.status}
                    </span>
                  </td>
                  <td>{formatDate(art.publishedAt || art.createdAt)}</td>
                  <td style={{ textAlign: 'right' }}>
                    <Link to={`/admin/articles/edit/${art._id}`} className="action-btn action-btn-edit">
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeleteId(art._id)}
                      className="action-btn action-btn-delete"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '40px' }}>
                  No articles found matching criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '24px' }}>
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
            className="btn btn-outline"
            style={{ padding: '6px 14px', fontSize: 'var(--text-xs)' }}
          >
            ← Previous
          </button>
          <span style={{ display: 'flex', alignItems: 'center', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
            Page {currentPage} of {totalPages}
          </span>
          <button
            type="button"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
            className="btn btn-outline"
            style={{ padding: '6px 14px', fontSize: 'var(--text-xs)' }}
          >
            Next →
          </button>
        </div>
      )}

      {/* Delete Confirmation Modal Dialog */}
      {deleteId && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2000,
            padding: '20px',
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: 'var(--radius-lg)',
              maxWidth: '420px',
              width: '100%',
              padding: '28px',
              boxShadow: 'var(--shadow-lg)',
              textAlign: 'center',
            }}
          >
            <h3 style={{ marginBottom: '8px' }}>Confirm Article Deletion</h3>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)', marginBottom: '24px' }}>
              Are you sure you want to permanently delete this article? This action cannot be undone in MongoDB.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => setDeleteId(null)}
                className="btn btn-outline"
                style={{ flex: 1 }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="btn"
                style={{ flex: 1, backgroundColor: 'var(--color-error)', color: '#ffffff' }}
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ArticleListPage;
