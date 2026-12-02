import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ArticleCard from '../../components/public/ArticleCard';
import SearchBar from '../../components/common/SearchBar';
import CategoryFilter from '../../components/public/CategoryFilter';
import Pagination from '../../components/common/Pagination';
import { articleService } from '../../services/articleService';
import { categoryService } from '../../services/categoryService';
import { tagService } from '../../services/tagService';
import { sampleArticles } from '../../data/sampleArticles';
import { sampleCategories } from '../../data/sampleCategories';

function BlogListingPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [selectedTag, setSelectedTag] = useState(searchParams.get('tag') || 'all');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'latest');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMeta = async () => {
      try {
        const [catRes, tagRes] = await Promise.allSettled([
          categoryService.getCategories(),
          tagService.getTags(),
        ]);

        if (catRes.status === 'fulfilled' && catRes.value.success && catRes.value.data.length > 0) {
          setCategories(catRes.value.data);
        } else {
          setCategories(sampleCategories);
        }

        if (tagRes.status === 'fulfilled' && tagRes.value.success) {
          setTags(tagRes.value.data || []);
        }
      } catch (err) {
        setCategories(sampleCategories);
      }
    };
    loadMeta();
  }, []);

  useEffect(() => {
    const fetchArticles = async () => {
      setLoading(true);
      try {
        const res = await articleService.getArticles({
          page: currentPage,
          limit: 6,
          category: selectedCategory,
          tag: selectedTag,
          sort: sortBy,
          search: searchQuery,
        });

        if (res.success) {
          setArticles(res.data);
          setTotalCount(res.total);
          setTotalPages(res.totalPages);
        } else {
          fallbackLocalFilter();
        }
      } catch (err) {
        fallbackLocalFilter();
      } finally {
        setLoading(false);
      }
    };

    const fallbackLocalFilter = () => {
      let filtered = sampleArticles.filter((art) => {
        const matchesCategory =
          selectedCategory === 'all' || art.category?.slug === selectedCategory;
        const matchesTag =
          selectedTag === 'all' ||
          (art.tags || []).some((t) => t.slug === selectedTag);
        const q = searchQuery.trim().toLowerCase();
        const matchesSearch =
          !q ||
          art.title.toLowerCase().includes(q) ||
          art.excerpt.toLowerCase().includes(q) ||
          (art.author?.name || '').toLowerCase().includes(q);
        return matchesCategory && matchesTag && matchesSearch;
      });

      if (sortBy === 'popular') {
        filtered = [...filtered].sort((a, b) => (b.views || 0) - (a.views || 0));
      }

      setTotalCount(filtered.length);
      setTotalPages(Math.ceil(filtered.length / 6) || 1);
      const start = (currentPage - 1) * 6;
      setArticles(filtered.slice(start, start + 6));
    };

    fetchArticles();
  }, [currentPage, selectedCategory, selectedTag, sortBy, searchQuery]);

  const syncQueryParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, val]) => {
      if (!val || val === 'all' || (key === 'sort' && val === 'latest')) {
        next.delete(key);
      } else {
        next.set(key, val);
      }
    });
    setSearchParams(next, { replace: true });
  };

  const handleSearchChange = (query) => {
    setSearchQuery(query);
    setCurrentPage(1);
    syncQueryParams({ search: query });
  };

  const handleCategorySelect = (categorySlug) => {
    setSelectedCategory(categorySlug);
    setCurrentPage(1);
    syncQueryParams({ category: categorySlug });
  };

  const handleTagSelect = (tagSlug) => {
    setSelectedTag(tagSlug);
    setCurrentPage(1);
    syncQueryParams({ tag: tagSlug });
  };

  const handleSortChange = (nextSort) => {
    setSortBy(nextSort);
    setCurrentPage(1);
    syncQueryParams({ sort: nextSort });
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedTag('all');
    setSortBy('latest');
    setCurrentPage(1);
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="blog-listing-page" style={{ padding: '56px 0 80px 0', backgroundColor: '#ffffff' }}>
      <div className="container">
        {/* Page Banner Header */}
        <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 40px auto' }}>
          <span className="badge badge-primary" style={{ marginBottom: '8px' }}>
            Engineering Publication
          </span>
          <h1 style={{ fontSize: 'var(--text-4xl)', marginBottom: '12px' }}>
            Technology Articles &amp; Guides
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-base)' }}>
            Explore software development tutorials, cloud infrastructure blueprints,
            cybersecurity analysis, and AI research reports.
          </p>
        </div>

        {/* Search & Sort Controls */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '16px',
            flexWrap: 'wrap',
            marginBottom: '28px',
          }}
        >
          <SearchBar
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
            placeholder="Search by keywords (e.g. React, Cloud, Security)..."
          />

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <label htmlFor="blog-sort" style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--font-semibold)', color: 'var(--color-text-muted)' }}>
              Sort:
            </label>
            <select
              id="blog-sort"
              value={sortBy}
              onChange={(e) => handleSortChange(e.target.value)}
              style={{
                padding: '10px 14px',
                borderRadius: 'var(--radius-full)',
                border: '1px solid var(--color-border)',
                backgroundColor: '#ffffff',
                fontSize: 'var(--text-xs)',
                fontWeight: 'var(--font-semibold)',
                color: 'var(--color-text-primary)',
                cursor: 'pointer',
              }}
            >
              <option value="latest">Latest First</option>
              <option value="popular">Most Popular</option>
            </select>
          </div>
        </div>

        {/* Category Pill Filters */}
        <div style={{ marginBottom: tags.length > 0 ? '16px' : '36px' }}>
          <CategoryFilter
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={handleCategorySelect}
          />
        </div>

        {/* Optional Tag Filter Row */}
        {tags.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '32px' }}>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', fontWeight: 'var(--font-semibold)' }}>
              Tags:
            </span>
            <button
              type="button"
              onClick={() => handleTagSelect('all')}
              style={{
                padding: '4px 12px',
                borderRadius: 'var(--radius-full)',
                border: '1px solid var(--color-border)',
                fontSize: '0.72rem',
                cursor: 'pointer',
                backgroundColor: selectedTag === 'all' ? 'var(--color-text-primary)' : '#ffffff',
                color: selectedTag === 'all' ? '#ffffff' : 'var(--color-text-secondary)',
              }}
            >
              All
            </button>
            {tags.map((tag) => (
              <button
                key={tag._id || tag.slug}
                type="button"
                onClick={() => handleTagSelect(tag.slug)}
                style={{
                  padding: '4px 12px',
                  borderRadius: 'var(--radius-full)',
                  border: '1px solid var(--color-border)',
                  fontSize: '0.72rem',
                  cursor: 'pointer',
                  backgroundColor: selectedTag === tag.slug ? 'var(--color-primary)' : '#ffffff',
                  color: selectedTag === tag.slug ? '#ffffff' : 'var(--color-text-secondary)',
                }}
              >
                #{tag.name}
              </button>
            ))}
          </div>
        )}

        {/* Results Counter Bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '24px',
            paddingBottom: '12px',
            borderBottom: '1px solid var(--color-border)',
            fontSize: 'var(--text-sm)',
            color: 'var(--color-text-muted)',
          }}
        >
          <span>
            Showing <strong style={{ color: 'var(--color-text-primary)' }}>{articles.length}</strong> of{' '}
            <strong style={{ color: 'var(--color-text-primary)' }}>{totalCount}</strong> articles
            {selectedCategory !== 'all' &&
              ` in "${categories.find((c) => c.slug === selectedCategory)?.name || selectedCategory}"`}
            {selectedTag !== 'all' && ` tagged #${selectedTag}`}
            {searchQuery && ` matching "${searchQuery}"`}
          </span>

          {(selectedCategory !== 'all' || selectedTag !== 'all' || searchQuery || sortBy !== 'latest') && (
            <button
              type="button"
              onClick={handleResetFilters}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--color-primary)',
                fontWeight: 'var(--font-semibold)',
                cursor: 'pointer',
                fontSize: 'var(--text-xs)',
              }}
            >
              Reset all filters
            </button>
          )}
        </div>

        {/* Article Cards Grid or Empty State */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '64px', color: 'var(--color-text-muted)' }}>
            Loading articles from database...
          </div>
        ) : articles.length > 0 ? (
          <>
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

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </>
        ) : (
          <div
            style={{
              padding: '64px 24px',
              textAlign: 'center',
              backgroundColor: 'var(--color-bg-secondary)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-border)',
              margin: '24px 0',
            }}
          >
            <h3 style={{ marginBottom: '8px' }}>No matching articles found</h3>
            <p style={{ color: 'var(--color-text-muted)', maxWidth: '440px', margin: '0 auto 24px auto' }}>
              We could not find any articles matching your search criteria. Try a different keyword or reset filters.
            </p>
            <button type="button" onClick={handleResetFilters} className="btn btn-primary">
              View All Articles
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default BlogListingPage;
