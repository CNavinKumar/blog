import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Breadcrumb from '../../components/common/Breadcrumb';
import ArticleCard from '../../components/public/ArticleCard';
import SearchBar from '../../components/common/SearchBar';
import { articleService } from '../../services/articleService';
import { categoryService } from '../../services/categoryService';
import { sampleCategories } from '../../data/sampleCategories';
import { sampleArticles } from '../../data/sampleArticles';

function CategoryPage() {
  const { slug } = useParams();
  const [category, setCategory] = useState(null);
  const [articles, setArticles] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategoryAndArticles = async () => {
      setLoading(true);
      try {
        // Fetch category info
        const catRes = await categoryService.getCategoryBySlug(slug);
        if (catRes.success && catRes.data) {
          setCategory(catRes.data);
        } else {
          setCategory(sampleCategories.find((c) => c.slug === slug));
        }

        // Fetch articles in this category
        const artRes = await articleService.getArticles({
          category: slug,
          search: searchQuery,
          limit: 20,
        });

        if (artRes.success) {
          setArticles(artRes.data);
        } else {
          fallbackLocalCategoryArticles();
        }
      } catch (err) {
        fallbackLocalCategoryArticles();
      } finally {
        setLoading(false);
      }
    };

    const fallbackLocalCategoryArticles = () => {
      const cat = sampleCategories.find((c) => c.slug === slug);
      setCategory(cat);
      const filtered = sampleArticles.filter((art) => {
        const matchesCategory = art.category?.slug === slug;
        const q = searchQuery.trim().toLowerCase();
        const matchesSearch =
          !q ||
          art.title.toLowerCase().includes(q) ||
          art.excerpt.toLowerCase().includes(q);
        return matchesCategory && matchesSearch;
      });
      setArticles(filtered);
    };

    fetchCategoryAndArticles();
  }, [slug, searchQuery]);

  if (!loading && !category) {
    return (
      <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <h2>Category Not Found</h2>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '24px' }}>
          The technology domain you requested does not exist.
        </p>
        <Link to="/blog" className="btn btn-primary">
          ← Browse All Categories
        </Link>
      </div>
    );
  }

  const breadcrumbs = [{ label: 'Categories', to: '/blog' }, { label: category?.name || 'Category' }];

  return (
    <div style={{ padding: '48px 0 80px 0', backgroundColor: '#ffffff' }}>
      <div className="container">
        {/* Breadcrumb */}
        <Breadcrumb items={breadcrumbs} />

        {/* Category Header Banner */}
        <div
          style={{
            backgroundColor: 'var(--color-bg-secondary)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)',
            padding: '40px 32px',
            marginBottom: '48px',
          }}
        >
          <h1 style={{ fontSize: 'var(--text-3xl)', marginBottom: '12px' }}>{category?.name}</h1>
          <p style={{ color: 'var(--color-text-secondary)', maxWidth: '640px', fontSize: 'var(--text-base)', marginBottom: '24px' }}>
            {category?.description}
          </p>

          {/* Search inside this category */}
          <SearchBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            placeholder={`Search within ${category?.name || 'category'}...`}
          />
        </div>

        {/* Results Bar */}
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
            Found <strong style={{ color: 'var(--color-text-primary)' }}>{articles.length}</strong> articles in this category
            {searchQuery && ` matching "${searchQuery}"`}
          </span>

          <Link to="/blog" style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--font-semibold)' }}>
            ← View All Topics
          </Link>
        </div>

        {/* Articles Grid or Loading / Empty State */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '64px', color: 'var(--color-text-muted)' }}>
            Loading category articles...
          </div>
        ) : articles.length > 0 ? (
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
          <div
            style={{
              padding: '64px 24px',
              textAlign: 'center',
              backgroundColor: 'var(--color-bg-secondary)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-border)',
            }}
          >
            <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📂</div>
            <h3>No articles found</h3>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: '20px' }}>
              No articles match your search in this category.
            </p>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="btn btn-outline"
              >
                Clear Search Query
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default CategoryPage;
