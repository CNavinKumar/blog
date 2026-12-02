import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { articleService } from '../../services/articleService';
import { formatDate } from '../../utils/formatDate';

function DashboardPage() {
  const [stats, setStats] = useState({
    total: 0,
    published: 0,
    draft: 0,
    scheduled: 0,
    categoriesCount: 0,
    authorsCount: 0,
    tagsCount: 0,
  });
  const [recentArticles, setRecentArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const res = await articleService.getDashboardStats();
        if (res.success) {
          setStats(res.stats);
          setRecentArticles(res.recentArticles || []);
        }
      } catch (err) {
        console.error('Failed to load dashboard metrics:', err);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  if (loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
        Loading dashboard metrics from database...
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: 'var(--text-3xl)', marginBottom: '4px' }}>Dashboard Overview</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)', margin: 0 }}>
            Manage and monitor your corporate publishing workflow
          </p>
        </div>
        <Link to="/admin/articles/create" className="btn btn-primary">
          + Create New Article
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-title">Total Articles</div>
          <div className="stat-card-value">{stats.total}</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-title" style={{ color: 'var(--color-success)' }}>Published</div>
          <div className="stat-card-value" style={{ color: 'var(--color-success)' }}>{stats.published}</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-title" style={{ color: 'var(--color-warning)' }}>Drafts</div>
          <div className="stat-card-value" style={{ color: 'var(--color-warning)' }}>{stats.draft}</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-title" style={{ color: 'var(--color-info)' }}>Scheduled</div>
          <div className="stat-card-value" style={{ color: 'var(--color-info)' }}>{stats.scheduled}</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-title">Categories / Authors / Tags</div>
          <div className="stat-card-value" style={{ fontSize: '1.35rem' }}>
            {stats.categoriesCount || 0} / {stats.authorsCount || 0} / {stats.tagsCount || 0}
          </div>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="admin-table-card">
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: 'var(--text-lg)', margin: 0 }}>Recent Publishing Activity</h3>
          <Link to="/admin/articles" style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--font-semibold)' }}>
            View All Articles →
          </Link>
        </div>

        <table className="admin-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Author</th>
              <th>Status</th>
              <th>Date</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {recentArticles.length > 0 ? (
              recentArticles.map((art) => (
                <tr key={art._id}>
                  <td>
                    <strong style={{ display: 'block', maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {art.title}
                    </strong>
                  </td>
                  <td>{art.category?.name || 'Uncategorized'}</td>
                  <td>{art.author?.name || 'Staff'}</td>
                  <td>
                    <span className={`badge badge-${art.status}`}>
                      {art.status}
                    </span>
                  </td>
                  <td>{formatDate(art.publishedAt || art.scheduledAt || art.createdAt)}</td>
                  <td style={{ textAlign: 'right' }}>
                    <Link to={`/admin/articles/edit/${art._id}`} className="action-btn action-btn-edit">
                      Edit
                    </Link>
                    {art.status === 'published' && (
                      <Link to={`/blog/${art.slug}`} target="_blank" className="action-btn">
                        View
                      </Link>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '32px' }}>
                  No recent articles found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DashboardPage;
