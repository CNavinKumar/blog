import React, { useState, useEffect } from 'react';
import { tagService } from '../../services/tagService';

function TagManagementPage() {
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tagName, setTagName] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const fetchTags = async () => {
    try {
      const res = await tagService.getTags();
      if (res.success) setTags(res.data || []);
    } catch (err) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTags();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!tagName.trim()) return;
    setSaving(true);
    setMessage('');
    try {
      const res = await tagService.createTag(tagName.trim());
      if (res.success) {
        setTagName('');
        setMessage('Tag saved successfully.');
        fetchTags();
      }
    } catch (err) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this tag? It will be unlinked from existing articles.')) return;
    try {
      await tagService.deleteTag(id);
      fetchTags();
    } catch (err) {
      setMessage(`Error: ${err.message}`);
    }
  };

  return (
    <div style={{ maxWidth: '960px' }}>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: 'var(--text-3xl)', marginBottom: '4px' }}>Tag Management</h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
          Manage article topic tags used for filtering and cross-linking
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '28px', alignItems: 'start' }}>
        <div className="admin-table-card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: 'var(--text-lg)', marginBottom: '16px' }}>Add Tag</h3>

          {message && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: 'var(--radius-md)',
                fontSize: 'var(--text-xs)',
                marginBottom: '16px',
                backgroundColor: message.startsWith('Error') ? 'var(--color-error-bg)' : 'var(--color-success-bg)',
                color: message.startsWith('Error') ? 'var(--color-error)' : 'var(--color-success)',
              }}
            >
              {message}
            </div>
          )}

          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label className="form-label">Tag Name *</label>
              <input
                type="text"
                required
                value={tagName}
                onChange={(e) => setTagName(e.target.value)}
                placeholder="e.g. TypeScript"
                className="form-control"
              />
            </div>

            <button type="submit" disabled={saving} className="btn btn-primary" style={{ width: '100%' }}>
              {saving ? 'Saving...' : '+ Add Tag'}
            </button>
          </form>
        </div>

        <div className="admin-table-card">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Tag</th>
                <th>Slug</th>
                <th>Articles</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', padding: '32px' }}>Loading tags...</td>
                </tr>
              ) : tags.length > 0 ? (
                tags.map((t) => (
                  <tr key={t._id}>
                    <td><strong>#{t.name}</strong></td>
                    <td><code>{t.slug}</code></td>
                    <td>{t.articleCount || 0}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button type="button" onClick={() => handleDelete(t._id)} className="action-btn action-btn-delete">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', padding: '32px' }}>No tags found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default TagManagementPage;
