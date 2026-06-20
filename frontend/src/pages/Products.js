import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, ChevronLeft, ChevronRight } from 'lucide-react';
import API from '../utils/api';
import ProductCard from '../components/ProductCard';

const CATEGORIES = ['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Toys', 'Beauty', 'Food', 'Other'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'popular', label: 'Most Popular' },
];

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const keyword = searchParams.get('keyword') || '';
  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = parseInt(searchParams.get('page') || '1');
  const featured = searchParams.get('featured') || '';
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 12, sort });
      if (keyword) params.append('keyword', keyword);
      if (category) params.append('category', category);
      if (featured) params.append('featured', featured);
      if (minPrice) params.append('minPrice', minPrice);
      if (maxPrice) params.append('maxPrice', maxPrice);

      const { data } = await API.get(`/products?${params}`);
      setProducts(data.products);
      setTotal(data.total);
      setPages(data.pages);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [keyword, category, sort, page, featured, minPrice, maxPrice]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value); else next.delete(key);
    next.delete('page');
    setSearchParams(next);
  };

  const applyPriceFilter = () => {
    const next = new URLSearchParams(searchParams);
    if (minPrice) next.set('minPrice', minPrice); else next.delete('minPrice');
    if (maxPrice) next.set('maxPrice', maxPrice); else next.delete('maxPrice');
    next.delete('page');
    setSearchParams(next);
  };

  const clearFilters = () => {
    setMinPrice(''); setMaxPrice('');
    setSearchParams({});
  };

  const activeFilters = [keyword && `Search: "${keyword}"`, category && `Category: ${category}`, featured && 'Featured', minPrice && `Min: $${minPrice}`, maxPrice && `Max: $${maxPrice}`].filter(Boolean);

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>{category || keyword ? (category || `Results for "${keyword}"`) : 'All Products'}</h1>
            <p style={styles.subtitle}>{total} product{total !== 1 ? 's' : ''} found</p>
          </div>
          <div style={styles.headerRight}>
            <select value={sort} onChange={e => updateParam('sort', e.target.value)} style={styles.sortSelect}>
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <button onClick={() => setShowFilters(!showFilters)} style={styles.filterToggle}>
              <SlidersHorizontal size={16} /> Filters
            </button>
          </div>
        </div>

        {/* Active filters */}
        {activeFilters.length > 0 && (
          <div style={styles.activeFilters}>
            {activeFilters.map(f => (
              <span key={f} style={styles.filterTag}>{f}</span>
            ))}
            <button onClick={clearFilters} style={styles.clearBtn}><X size={14} /> Clear All</button>
          </div>
        )}

        <div style={styles.layout}>
          {/* Sidebar filters */}
          <aside style={{ ...styles.sidebar, display: showFilters || window.innerWidth > 768 ? 'block' : 'none' }}>
            <div style={styles.filterCard}>
              <h3 style={styles.filterTitle}>Categories</h3>
              <div style={styles.filterList}>
                <button onClick={() => updateParam('category', '')} style={{ ...styles.filterItem, fontWeight: !category ? 700 : 400, color: !category ? '#6366f1' : '#475569' }}>
                  All Categories
                </button>
                {CATEGORIES.map(cat => (
                  <button key={cat} onClick={() => updateParam('category', cat)} style={{ ...styles.filterItem, fontWeight: category === cat ? 700 : 400, color: category === cat ? '#6366f1' : '#475569', background: category === cat ? 'rgba(99,102,241,0.05)' : 'transparent' }}>
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div style={styles.filterCard}>
              <h3 style={styles.filterTitle}>Price Range</h3>
              <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                <input type="number" placeholder="Min $" value={minPrice} onChange={e => setMinPrice(e.target.value)} style={styles.priceInput} />
                <input type="number" placeholder="Max $" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} style={styles.priceInput} />
              </div>
              <button onClick={applyPriceFilter} style={styles.applyBtn}>Apply</button>
            </div>

            <div style={styles.filterCard}>
              <h3 style={styles.filterTitle}>Special</h3>
              <button onClick={() => updateParam('featured', featured ? '' : 'true')} style={{ ...styles.filterItem, fontWeight: featured ? 700 : 400, color: featured ? '#6366f1' : '#475569', background: featured ? 'rgba(99,102,241,0.05)' : 'transparent' }}>
                ⭐ Featured Only
              </button>
            </div>
          </aside>

          {/* Products grid */}
          <main style={styles.main}>
            {loading ? (
              <div className="loading-center"><div className="spinner" /><p>Loading products...</p></div>
            ) : products.length === 0 ? (
              <div className="empty-state">
                <div style={{ fontSize: '3rem', marginBottom: 16 }}>🔍</div>
                <h3>No products found</h3>
                <p>Try adjusting your search or filters</p>
                <button onClick={clearFilters} className="btn btn-primary">Clear Filters</button>
              </div>
            ) : (
              <>
                <div style={styles.productsGrid}>
                  {products.map(p => <ProductCard key={p._id} product={p} />)}
                </div>

                {/* Pagination */}
                {pages > 1 && (
                  <div style={styles.pagination}>
                    <button
                      onClick={() => updateParam('page', String(page - 1))}
                      disabled={page === 1}
                      style={{ ...styles.pageBtn, opacity: page === 1 ? 0.4 : 1 }}
                    >
                      <ChevronLeft size={16} /> Prev
                    </button>
                    <div style={styles.pageNumbers}>
                      {Array.from({ length: Math.min(pages, 7) }, (_, i) => {
                        const p = i + 1;
                        return (
                          <button key={p} onClick={() => updateParam('page', String(p))} style={{ ...styles.pageNum, background: page === p ? '#6366f1' : 'transparent', color: page === p ? '#fff' : '#475569' }}>
                            {p}
                          </button>
                        );
                      })}
                    </div>
                    <button
                      onClick={() => updateParam('page', String(page + 1))}
                      disabled={page === pages}
                      style={{ ...styles.pageBtn, opacity: page === pages ? 0.4 : 1 }}
                    >
                      Next <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { padding: '40px 0' },
  container: { maxWidth: 1280, margin: '0 auto', padding: '0 20px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 16 },
  title: { fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' },
  subtitle: { color: '#94a3b8', fontSize: '0.875rem', marginTop: 4 },
  headerRight: { display: 'flex', gap: 10, alignItems: 'center' },
  sortSelect: { padding: '8px 14px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: '0.875rem', color: '#475569', background: '#fff', cursor: 'pointer', outline: 'none' },
  filterToggle: { display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', border: '1.5px solid #e2e8f0', borderRadius: 8, background: '#fff', color: '#475569', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer' },
  activeFilters: { display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  filterTag: { background: 'rgba(99,102,241,0.1)', color: '#6366f1', padding: '4px 12px', borderRadius: 999, fontSize: '0.8rem', fontWeight: 600 },
  clearBtn: { display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: '1px solid #e2e8f0', borderRadius: 999, padding: '4px 12px', fontSize: '0.8rem', color: '#ef4444', cursor: 'pointer', fontWeight: 600 },
  layout: { display: 'grid', gridTemplateColumns: '260px 1fr', gap: 32, alignItems: 'start' },
  sidebar: { position: 'sticky', top: 84 },
  filterCard: { background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0', padding: '20px', marginBottom: 16 },
  filterTitle: { fontSize: '0.9rem', fontWeight: 700, color: '#0f172a', marginBottom: 14 },
  filterList: { display: 'flex', flexDirection: 'column', gap: 2 },
  filterItem: { padding: '8px 12px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: '0.875rem', textAlign: 'left', transition: 'all 0.15s' },
  priceInput: { flex: 1, padding: '8px 10px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: '0.875rem', outline: 'none' },
  applyBtn: { width: '100%', padding: '8px', background: '#6366f1', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer' },
  main: { minWidth: 0 },
  productsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20 },
  pagination: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 48 },
  pageBtn: { display: 'flex', alignItems: 'center', gap: 4, padding: '8px 16px', border: '1.5px solid #e2e8f0', borderRadius: 8, background: '#fff', color: '#475569', cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem', transition: 'all 0.2s' },
  pageNumbers: { display: 'flex', gap: 4 },
  pageNum: { width: 36, height: 36, border: '1.5px solid #e2e8f0', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem', transition: 'all 0.2s' },
};
