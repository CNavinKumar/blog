import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Breadcrumb from '../../components/common/Breadcrumb';
import ArticleCard from '../../components/public/ArticleCard';
import { authorService } from '../../services/authorService';
import { resolveMediaUrl } from '../../services/api';
import { sampleAuthors } from '../../data/sampleAuthors';
import { sampleArticles } from '../../data/sampleArticles';

function AuthorProfilePage() {
  const { username } = useParams();
  const [authors, setAuthors] = useState([]);
  const [author, setAuthor] = useState(null);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);

    const loadAuthorData = async () => {
      setLoading(true);
      if (username) {
        try {
          const res = await authorService.getAuthorByUsername(username);
          if (res.success && res.data) {
            setAuthor(res.data);
            setArticles(res.data.articles || []);
          } else {
            fallbackSingleAuthor();
          }
        } catch (err) {
          fallbackSingleAuthor();
        } finally {
          setLoading(false);
        }
      } else {
        try {
          const res = await authorService.getAuthors();
          if (res.success && res.data.length > 0) {
            setAuthors(res.data);
          } else {
            setAuthors(sampleAuthors);
          }
        } catch (err) {
          setAuthors(sampleAuthors);
        } finally {
          setLoading(false);
        }
      }
    };

    const fallbackSingleAuthor = () => {
      const found = sampleAuthors.find((a) => a.username === username.toLowerCase());
      setAuthor(found || null);
      if (found) {
        setArticles(sampleArticles.filter((art) => art.author?.username === found.username));
      } else {
        setArticles([]);
      }
    };

    loadAuthorData();
  }, [username]);

  if (loading) {
    return (
      <div style={{ padding: '80px 24px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
        Loading author profile...
      </div>
    );
  }

  // Directory View: /authors
  if (!username) {
    return (
      <div style={{ padding: '56px 0 80px 0', backgroundColor: '#ffffff' }}>
        <div className="container">
          <Breadcrumb items={[{ label: 'Authors' }]} />

          <div style={{ textAlign: 'center', maxWidth: '700px', margin: '0 auto 48px auto' }}>
            <span className="badge badge-primary" style={{ marginBottom: '8px' }}>Contributors</span>
            <h1 style={{ fontSize: 'var(--text-4xl)', marginBottom: '12px' }}>Editorial Authors</h1>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-base)' }}>
              Meet the software architects, machine learning engineers, cloud specialists, and security leads writing for NOKO Tech.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
              gap: '24px',
            }}
          >
            {authors.map((item) => (
              <Link
                key={item._id || item.username}
                to={`/authors/${item.username}`}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  padding: '28px 24px',
                  backgroundColor: '#ffffff',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-lg)',
                  textDecoration: 'none',
                  boxShadow: 'var(--shadow-sm)',
                  transition: 'border-color var(--transition-fast), transform var(--transition-fast)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--color-primary)';
                  e.currentTarget.style.transform = 'translateY(-3px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--color-border)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
                  <img
                    src={resolveMediaUrl(item.avatar)}
                    alt={item.name}
                    style={{
                      width: '64px',
                      height: '64px',
                      borderRadius: 'var(--radius-full)',
                      objectFit: 'cover',
                      border: '2px solid var(--color-primary-light)',
                      flexShrink: 0,
                    }}
                  />
                  <div>
                    <h3 style={{ fontSize: 'var(--text-lg)', marginBottom: '2px', color: 'var(--color-text-primary)' }}>
                      {item.name}
                    </h3>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                      @{item.username}
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--font-semibold)', color: 'var(--color-primary)', marginBottom: '10px' }}>
                  {item.role}
                </div>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.6, flex: 1 }}>
                  {item.bio}
                </p>
                <div style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--font-semibold)', color: 'var(--color-primary)', marginTop: '12px' }}>
                  View Profile &amp; Articles →
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Single Author Profile: /authors/:username
  if (!author) {
    return (
      <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <h2>Author Not Found</h2>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '24px' }}>
          No contributor found for username @{username}.
        </p>
        <Link to="/authors" className="btn btn-primary">
          ← Browse All Authors
        </Link>
      </div>
    );
  }

  return (
    <div style={{ padding: '48px 0 80px 0', backgroundColor: '#ffffff' }}>
      <div className="container">
        <Breadcrumb items={[{ label: 'Authors', to: '/authors' }, { label: author.name }]} />

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '28px',
            padding: '36px',
            backgroundColor: 'var(--color-bg-secondary)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)',
            marginBottom: '48px',
            flexWrap: 'wrap',
          }}
        >
          <img
            src={resolveMediaUrl(author.avatar)}
            alt={author.name}
            style={{
              width: '108px',
              height: '108px',
              borderRadius: 'var(--radius-full)',
              objectFit: 'cover',
              border: '3px solid var(--color-primary-light)',
              flexShrink: 0,
            }}
          />
          <div style={{ flex: '1 1 280px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '6px' }}>
              <h1 style={{ fontSize: 'var(--text-3xl)', margin: 0 }}>{author.name}</h1>
              <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
                @{author.username}
              </span>
            </div>
            <p style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--font-semibold)', color: 'var(--color-primary)', marginBottom: '12px' }}>
              {author.role}
            </p>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-base)', maxWidth: '720px', marginBottom: '16px' }}>
              {author.bio}
            </p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', fontSize: 'var(--text-xs)' }}>
              {author.linkedin && (
                <a href={author.linkedin} target="_blank" rel="noopener noreferrer" className="btn btn-outline" style={{ padding: '6px 14px' }}>
                  LinkedIn
                </a>
              )}
              {author.github && (
                <a href={author.github} target="_blank" rel="noopener noreferrer" className="btn btn-outline" style={{ padding: '6px 14px' }}>
                  GitHub
                </a>
              )}
            </div>
          </div>
        </div>

        <h2 style={{ fontSize: 'var(--text-2xl)', marginBottom: '24px' }}>
          Published Articles by {author.name} ({articles.length})
        </h2>

        {articles.length > 0 ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
              gap: '28px',
            }}
          >
            {articles.map((article) => (
              <ArticleCard key={article._id || article.id} article={article} />
            ))}
          </div>
        ) : (
          <div style={{ padding: '48px', textAlign: 'center', backgroundColor: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
            <p style={{ color: 'var(--color-text-muted)', margin: 0 }}>
              No published articles are currently assigned to {author.name}.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default AuthorProfilePage;
