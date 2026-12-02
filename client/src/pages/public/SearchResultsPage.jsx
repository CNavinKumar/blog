import React from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import Breadcrumb from '../../components/common/Breadcrumb';
import ArticleCard from '../../components/public/ArticleCard';
import SearchBar from '../../components/common/SearchBar';
import { sampleArticles } from '../../data/sampleArticles';

function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  const handleSearchChange = (newQuery) => {
    if (newQuery) {
      setSearchParams({ q: newQuery });
    } else {
      setSearchParams({});
    }
  };

  const matchingArticles = sampleArticles.filter((article) => {
    if (!query) return true;
    const q = query.trim().toLowerCase();
    return (
      article.title.toLowerCase().includes(q) ||
      article.excerpt.toLowerCase().includes(q) ||
      article.category?.name.toLowerCase().includes(q)
    );
  });

  const breadcrumbs = [{ label: 'Search Results' }];

  return (
    <div style={{ padding: '48px 0 80px 0', backgroundColor: '#ffffff' }}>
      <div className="container">
        <Breadcrumb items={breadcrumbs} />

        <div style={{ maxWidth: '680px', margin: '0 auto 40px auto', textAlign: 'center' }}>
          <h1 style={{ fontSize: 'var(--text-3xl)', marginBottom: '12px' }}>Search Articles</h1>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '24px' }}>
            Search across our technical library by keywords, technologies, or architectures.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <SearchBar
              searchQuery={query}
              onSearchChange={handleSearchChange}
              placeholder="Search by keywords..."
            />
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '28px',
            paddingBottom: '12px',
            borderBottom: '1px solid var(--color-border)',
            fontSize: 'var(--text-sm)',
            color: 'var(--color-text-muted)',
          }}
        >
          <span>
            {query ? (
              <>
                Found <strong style={{ color: 'var(--color-text-primary)' }}>{matchingArticles.length}</strong> results for &ldquo;{query}&rdquo;
              </>
            ) : (
              <>Showing all {sampleArticles.length} articles</>
            )}
          </span>
          <Link to="/blog" style={{ fontSize: 'var(--text-xs)' }}>
            Browse with Category Filter →
          </Link>
        </div>

        {matchingArticles.length > 0 ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
              gap: '28px',
            }}
          >
            {matchingArticles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        ) : (
          <div
            style={{
              padding: '64px 24px',
              textAlign: 'center',
              backgroundColor: 'var(--color-bg-secondary)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-border)',
            }}
          >
            <h3>No matching articles</h3>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: '16px' }}>
              We could not find any articles matching your search &ldquo;{query}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => handleSearchChange('')}
              className="btn btn-outline"
            >
              Clear Query
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default SearchResultsPage;
