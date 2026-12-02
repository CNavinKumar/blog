import React, { useState, useEffect } from 'react';
import { authorService } from '../../services/authorService';
import { resolveMediaUrl } from '../../services/api';

function AuthorManagementPage() {
  const [authors, setAuthors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    name: '',
    username: '',
    email: '',
    role: 'Staff Software Contributor',
    avatar: '/images/authors/navin-kumar.jpg',
    bio: '',
    linkedin: '',
    github: '',
  };

  const [formData, setFormData] = useState(emptyForm);

  const loadAuthors = async () => {
    try {
      const res = await authorService.getAuthors();
      if (res.success) setAuthors(res.data || []);
    } catch (err) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAuthors();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      if (editingId) {
        await authorService.updateAuthor(editingId, formData);
        setMessage('Author updated successfully.');
      } else {
        await authorService.createAuthor(formData);
        setMessage('Author created successfully.');
      }
      setEditingId(null);
      setFormData(emptyForm);
      loadAuthors();
    } catch (err) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (author) => {
    setEditingId(author._id);
    setFormData({
      name: author.name || '',
      username: author.username || '',
      email: author.email || '',
      role: author.role || '',
      avatar: author.avatar || '',
      bio: author.bio || '',
      linkedin: author.linkedin || '',
      github: author.github || '',
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this author?')) return;
    try {
      await authorService.deleteAuthor(id);
      loadAuthors();
    } catch (err) {
      setMessage(`Error: ${err.message}`);
    }
  };

  return (
    <div style={{ maxWidth: '1080px' }}>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: 'var(--text-3xl)', marginBottom: '4px' }}>Author Management</h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
          Manage contributor profiles, usernames, avatars, and bios
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '28px', alignItems: 'start' }}>
        <div className="admin-table-card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: 'var(--text-lg)', marginBottom: '16px' }}>
            {editingId ? 'Edit Author' : 'Add Author'}
          </h3>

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

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input
                type="text"
                required
                className="form-control"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Username *</label>
              <input
                type="text"
                required
                className="form-control"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value.toLowerCase() })}
                placeholder="e.g. babumani"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email *</label>
              <input
                type="email"
                required
                className="form-control"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Role</label>
              <input
                type="text"
                className="form-control"
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Avatar Path or URL</label>
              <input
                type="text"
                className="form-control"
                value={formData.avatar}
                onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Bio</label>
              <textarea
                rows="3"
                className="form-control"
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              />
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="submit" disabled={saving} className="btn btn-primary" style={{ flex: 1 }}>
                {saving ? 'Saving...' : editingId ? 'Update Author' : '+ Add Author'}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    setEditingId(null);
                    setFormData(emptyForm);
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="admin-table-card">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Author</th>
                <th>Username</th>
                <th>Articles</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', padding: '32px' }}>Loading authors...</td>
                </tr>
              ) : authors.length > 0 ? (
                authors.map((a) => (
                  <tr key={a._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <img
                          src={resolveMediaUrl(a.avatar)}
                          alt={a.name}
                          style={{ width: '34px', height: '34px', borderRadius: '9999px', objectFit: 'cover' }}
                        />
                        <div>
                          <strong>{a.name}</strong>
                          <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)' }}>{a.role}</div>
                        </div>
                      </div>
                    </td>
                    <td><code>@{a.username}</code></td>
                    <td>{a.articleCount || 0}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button type="button" onClick={() => handleEdit(a)} className="action-btn action-btn-edit">Edit</button>
                      <button type="button" onClick={() => handleDelete(a._id)} className="action-btn action-btn-delete">Delete</button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', padding: '32px' }}>No authors found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AuthorManagementPage;
