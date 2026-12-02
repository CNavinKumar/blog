import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import HeroSection from '../../components/public/HeroSection';
import ArticleCard from '../../components/public/ArticleCard';
import { articleService } from '../../services/articleService';
import { categoryService } from '../../services/categoryService';
import { authorService } from '../../services/authorService';
import { resolveMediaUrl } from '../../services/api';
import { sampleArticles } from '../../data/sampleArticles';
import { sampleCategories } from '../../data/sampleCategories';
import { sampleAuthors } from '../../data/sampleAuthors';

function HomePage() {
  const [featuredArticles, setFeaturedArticles] = useState([]);
  const [latestArticles, setLatestArticles] = useState([]);
  const [popularArticles, setPopularArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [featRes, latestRes, popularRes, catRes, authRes] = await Promise.allSettled([
          articleService.getFeaturedArticles(3),
          articleService.getArticles({ limit: 6, sort: 'latest' }),
          articleService.getPopularArticles(3),
          categoryService.getCategories(),
          authorService.getAuthors(),
        ]);

        if (featRes.status === 'fulfilled' && featRes.value.success && featRes.value.data.length > 0) {
          setFeaturedArticles(featRes.value.data);
        } else {
          setFeaturedArticles(sampleArticles.filter((a) => a.isFeatured));
        }

        if (latestRes.status === 'fulfilled' && latestRes.value.success && latestRes.value.data.length > 0) {
          setLatestArticles(latestRes.value.data);
        } else {
          setLatestArticles(sampleArticles.slice(0, 6));
        }

        if (popularRes.status === 'fulfilled' && popularRes.value.success && popularRes.value.data.length > 0) {
          setPopularArticles(popularRes.value.data);
        } else {
          setPopularArticles([...sampleArticles].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 3));
        }

        if (catRes.status === 'fulfilled' && catRes.value.success && catRes.value.data.length > 0) {
          setCategories(catRes.value.data);
        } else {
          setCategories(sampleCategories);
        }

        if (authRes.status === 'fulfilled' && authRes.value.success && authRes.value.data.length > 0) {
          setAuthors(authRes.value.data);
        } else {
          setAuthors(sampleAuthors);
        }
      } catch (err) {
        setFeaturedArticles(sampleArticles.filter((a) => a.isFeatured));
        setLatestArticles(sampleArticles.slice(0, 6));
        setPopularArticles([...sampleArticles].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 3));
        setCategories(sampleCategories);
        setAuthors(sampleAuthors);
      } finally {
        setLoading(false);
      }
    };

    loadHomeData();
  }, []);

  const heroArticle = featuredArticles[0] || latestArticles[0];
  const secondaryFeatured = featuredArticles.slice(1, 3);

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setNewsletterSubscribed(true);
      setNewsletterEmail('');
    }
  };

  return (
    <div className="homepage-root">
      {/* 1. Hero Section */}
      <HeroSection />

      {/* 2. Featured Articles Section */}
      <section className="section-block" style={{ padding: '64px 0', backgroundColor: '#ffffff' }}>
        <div className="container">
          <div className="section-header" style={{ marginBottom: '32px' }}>
            <span className="badge badge-primary" style={{ marginBottom: '8px' }}>Editor's Picks</span>
            <h2>Featured Technical Guides</h2>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-base)' }}>
              Hand-picked architectural deep dives, engineering patterns, and platform guides.
            </p>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--color-text-muted)' }}>
              Loading featured articles...
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                gap: '28px',
              }}
            >
              {heroArticle && (
                <div style={{ gridColumn: '1 / -1' }}>
                  <ArticleCard article={heroArticle} isHeroFeatured={true} />
                </div>
              )}

              {secondaryFeatured.map((article) => (
                <ArticleCard key={article._id || article.id} article={article} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. Latest Articles Section */}
      <section
        className="section-block"
        style={{
          padding: '72px 0',
          backgroundColor: 'var(--color-bg-secondary)',
          borderTop: '1px solid var(--color-border)',
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <div className="container">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              marginBottom: '36px',
              flexWrap: 'wrap',
              gap: '16px',
            }}
          >
            <div>
              <span className="badge badge-primary" style={{ marginBottom: '8px' }}>Recent Publications</span>
              <h2>Latest Technology Articles</h2>
              <p style={{ color: 'var(--color-text-muted)' }}>
                Fresh updates from across our seven engineering domains.
              </p>
            </div>
            <Link to="/blog" className="btn btn-outline">
              View All Articles →
            </Link>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
              gap: '28px',
            }}
          >
            {latestArticles.map((article) => (
              <ArticleCard key={article._id || article.id} article={article} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Popular Articles Section */}
      <section className="section-block" style={{ padding: '72px 0', backgroundColor: '#ffffff' }}>
        <div className="container">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              marginBottom: '36px',
              flexWrap: 'wrap',
              gap: '16px',
            }}
          >
            <div>
              <span className="badge badge-primary" style={{ marginBottom: '8px' }}>Most Read</span>
              <h2>Popular Articles</h2>
              <p style={{ color: 'var(--color-text-muted)' }}>
                Top engineering articles ranked by reader engagement.
              </p>
            </div>
            <Link to="/blog?sort=popular" className="btn btn-outline">
              Browse Most Popular →
            </Link>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
              gap: '28px',
            }}
          >
            {popularArticles.map((article) => (
              <ArticleCard key={`pop-${article._id || article.id}`} article={article} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. Browse by Category Section */}
      <section
        id="categories"
        className="section-block"
        style={{
          padding: '72px 0',
          backgroundColor: 'var(--color-bg-secondary)',
          borderTop: '1px solid var(--color-border)',
        }}
      >
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '680px', margin: '0 auto 48px auto' }}>
            <span className="badge badge-primary" style={{ marginBottom: '8px' }}>Topics</span>
            <h2>Explore by Engineering Domain</h2>
            <p style={{ color: 'var(--color-text-muted)' }}>
              Navigate technical topics by discipline to discover specialized tutorials and guides.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: '24px',
            }}
          >
            {categories.map((cat) => (
              <Link
                key={cat._id || cat.id}
                to={`/category/${cat.slug}`}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  padding: '24px',
                  backgroundColor: '#ffffff',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-lg)',
                  textDecoration: 'none',
                  transition: 'all var(--transition-normal)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--color-primary)';
                  e.currentTarget.style.transform = 'translateY(-3px)';
                  e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--color-border)';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <h4 style={{ color: 'var(--color-text-primary)', marginBottom: '8px', fontSize: 'var(--text-lg)' }}>
                  {cat.name}
                </h4>
                <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-xs)', flex: 1, marginBottom: '16px' }}>
                  {cat.description}
                </p>
                <div style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--font-semibold)', color: 'var(--color-primary)' }}>
                  {cat.articleCount || 0} Articles →
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Authors Strip */}
      <section className="section-block" style={{ padding: '72px 0', backgroundColor: '#ffffff', borderTop: '1px solid var(--color-border)' }}>
        <div className="container">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              marginBottom: '36px',
              flexWrap: 'wrap',
              gap: '16px',
            }}
          >
            <div>
              <span className="badge badge-primary" style={{ marginBottom: '8px' }}>Editorial Team</span>
              <h2>Meet Our Authors</h2>
              <p style={{ color: 'var(--color-text-muted)' }}>
                Engineers and architects contributing original technical articles across NOKO Tech.
              </p>
            </div>
            <Link to="/authors" className="btn btn-outline">
              All Authors →
            </Link>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: '20px',
            }}
          >
            {authors.map((author) => (
              <Link
                key={author._id || author.username}
                to={`/authors/${author.username}`}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  padding: '24px 16px',
                  backgroundColor: 'var(--color-bg-secondary)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-lg)',
                  textDecoration: 'none',
                  transition: 'border-color var(--transition-fast), transform var(--transition-fast)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--color-primary)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--color-border)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <img
                  src={resolveMediaUrl(author.avatar)}
                  alt={author.name}
                  style={{
                    width: '72px',
                    height: '72px',
                    borderRadius: 'var(--radius-full)',
                    objectFit: 'cover',
                    marginBottom: '12px',
                    border: '2px solid var(--color-primary-light)',
                  }}
                />
                <strong style={{ color: 'var(--color-text-primary)', fontSize: 'var(--text-base)', marginBottom: '2px' }}>
                  {author.name}
                </strong>
                <span style={{ color: 'var(--color-primary)', fontSize: 'var(--text-xs)', fontWeight: 'var(--font-medium)' }}>
                  {author.role}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Newsletter Section */}
      <section
        id="newsletter"
        style={{
          padding: '80px 0',
          backgroundColor: 'var(--color-footer-bg)',
          color: '#ffffff',
          textAlign: 'center',
        }}
      >
        <div className="container" style={{ maxWidth: '640px' }}>
          <span
            style={{
              display: 'inline-block',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              color: '#ffffff',
              fontSize: 'var(--text-xs)',
              fontWeight: 'var(--font-semibold)',
              padding: '4px 12px',
              borderRadius: 'var(--radius-full)',
              marginBottom: '16px',
              letterSpacing: '0.05em',
            }}
          >
            STAY AHEAD IN TECH
          </span>
          <h2 style={{ color: '#ffffff', fontSize: 'var(--text-3xl)', marginBottom: '16px' }}>
            Subscribe to NOKO Tech Weekly
          </h2>
          <p style={{ color: 'var(--color-footer-text)', fontSize: 'var(--text-base)', marginBottom: '32px' }}>
            Receive curated software design patterns, system architecture case studies, and engineering updates directly in your inbox.
          </p>

          {newsletterSubscribed ? (
            <div
              style={{
                backgroundColor: 'rgba(22, 163, 74, 0.15)',
                border: '1px solid var(--color-success)',
                color: '#4ade80',
                padding: '16px',
                borderRadius: 'var(--radius-md)',
                fontWeight: 'var(--font-medium)',
              }}
            >
              Thank you for subscribing. We have recorded your email for weekly updates.
            </div>
          ) : (
            <form
              onSubmit={handleNewsletterSubmit}
              style={{
                display: 'flex',
                gap: '12px',
                maxWidth: '480px',
                margin: '0 auto',
                flexWrap: 'wrap',
                justifyContent: 'center',
              }}
            >
              <input
                type="email"
                placeholder="Enter your engineering email..."
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                style={{
                  flex: '1 1 240px',
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid #334155',
                  backgroundColor: '#1e293b',
                  color: '#ffffff',
                  fontSize: 'var(--text-sm)',
                  outline: 'none',
                }}
              />
              <button type="submit" className="btn btn-primary" style={{ padding: '12px 24px' }}>
                Subscribe
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

export default HomePage;
