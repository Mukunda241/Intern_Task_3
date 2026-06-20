import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Truck, Shield, RefreshCw, Headphones, Star, Zap } from 'lucide-react';
import API from '../utils/api';
import ProductCard from '../components/ProductCard';

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    API.get('/products?featured=true&limit=8')
      .then(r => setFeatured(r.data.products))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const categories = [
    { name: 'Electronics', icon: '⚡', color: '#6366f1', bg: 'rgba(99,102,241,0.08)' },
    { name: 'Clothing', icon: '👕', color: '#ec4899', bg: 'rgba(236,72,153,0.08)' },
    { name: 'Sports', icon: '🏃', color: '#10b981', bg: 'rgba(16,185,129,0.08)' },
    { name: 'Books', icon: '📚', color: '#f59e0b', bg: 'rgba(245,158,11,0.08)' },
    { name: 'Home & Garden', icon: '🏡', color: '#06b6d4', bg: 'rgba(6,182,212,0.08)' },
    { name: 'Beauty', icon: '✨', color: '#a855f7', bg: 'rgba(168,85,247,0.08)' },
  ];

  const features = [
    { icon: <Truck size={24} />, title: 'Free Shipping', desc: 'On orders over $100', color: '#6366f1' },
    { icon: <Shield size={24} />, title: 'Secure Payment', desc: '100% protected checkout', color: '#10b981' },
    { icon: <RefreshCw size={24} />, title: '30-Day Returns', desc: 'Hassle-free returns', color: '#f59e0b' },
    { icon: <Headphones size={24} />, title: '24/7 Support', desc: 'Always here to help', color: '#ec4899' },
  ];

  return (
    <div>
      {/* Hero */}
      <section style={styles.hero}>
        <div style={styles.heroContent}>
          <div style={styles.heroBadge}><Zap size={14} /> New Arrivals Every Week</div>
          <h1 style={styles.heroTitle}>
            Shop Smarter,<br />
            <span style={styles.heroGradient}>Live Better</span>
          </h1>
          <p style={styles.heroDesc}>
            Discover thousands of premium products across all categories. Quality guaranteed, delivered fast.
          </p>
          <div style={styles.heroActions}>
            <Link to="/products" style={styles.heroCTA}>
              Shop Now <ArrowRight size={18} />
            </Link>
            <Link to="/products?featured=true" style={styles.heroSecondary}>
              Featured Items
            </Link>
          </div>
          <div style={styles.heroStats}>
            {[['10K+', 'Products'], ['50K+', 'Customers'], ['4.8★', 'Rating']].map(([num, label]) => (
              <div key={label} style={styles.heroStat}>
                <div style={styles.heroStatNum}>{num}</div>
                <div style={styles.heroStatLabel}>{label}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={styles.heroVisual}>
          <div style={styles.heroImgWrap}>
            <img src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=600" alt="Shopping" style={styles.heroImg} />
            <div style={styles.heroFloating1}>
              <div style={{ fontSize: '1.5rem' }}>🎧</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.8rem', color: '#0f172a' }}>Best Seller</div>
                <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Headphones Pro</div>
              </div>
            </div>
            <div style={styles.heroFloating2}>
              <Star size={14} fill="#f59e0b" color="#f59e0b" />
              <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>4.9/5</span>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>128k reviews</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features bar */}
      <section style={styles.featuresBar}>
        <div style={styles.container}>
          <div style={styles.featuresGrid}>
            {features.map(f => (
              <div key={f.title} style={styles.featureItem}>
                <div style={{ ...styles.featureIcon, color: f.color, background: f.color + '15' }}>{f.icon}</div>
                <div>
                  <div style={styles.featureTitle}>{f.title}</div>
                  <div style={styles.featureDesc}>{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section style={styles.section}>
        <div style={styles.container}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>Shop by Category</h2>
            <Link to="/products" style={styles.seeAll}>See all <ArrowRight size={14} /></Link>
          </div>
          <div style={styles.categoryGrid}>
            {categories.map(cat => (
              <Link key={cat.name} to={`/products?category=${cat.name}`} style={{ textDecoration: 'none' }}>
                <div style={{ ...styles.categoryCard, background: cat.bg, borderColor: cat.color + '25' }}>
                  <div style={styles.categoryIcon}>{cat.icon}</div>
                  <div style={{ ...styles.categoryName, color: cat.color }}>{cat.name}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section style={styles.section}>
        <div style={styles.container}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>Featured Products</h2>
            <Link to="/products?featured=true" style={styles.seeAll}>See all <ArrowRight size={14} /></Link>
          </div>
          {loading ? (
            <div className="loading-center"><div className="spinner" /></div>
          ) : (
            <div style={styles.productsGrid}>
              {featured.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* CTA Banner */}
      <section style={styles.ctaBanner}>
        <div style={styles.container}>
          <div style={styles.ctaContent}>
            <h2 style={styles.ctaTitle}>Ready to Start Shopping?</h2>
            <p style={styles.ctaDesc}>Join thousands of happy customers and find your perfect products today.</p>
            <Link to="/products" style={styles.ctaBtn}>
              Browse All Products <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

const styles = {
  container: { maxWidth: 1280, margin: '0 auto', padding: '0 20px' },
  hero: { background: 'linear-gradient(135deg, #f8fafc 0%, #eef2ff 50%, #faf5ff 100%)', padding: '80px 20px', display: 'flex', alignItems: 'center', gap: 60, maxWidth: 1280, margin: '0 auto', minHeight: '85vh' },
  heroContent: { flex: 1 },
  heroBadge: { display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(99,102,241,0.1)', color: '#6366f1', padding: '6px 14px', borderRadius: 999, fontSize: '0.8rem', fontWeight: 600, marginBottom: 24 },
  heroTitle: { fontSize: 'clamp(2.5rem, 5vw, 4rem)', fontWeight: 900, lineHeight: 1.1, color: '#0f172a', marginBottom: 20, letterSpacing: '-0.03em' },
  heroGradient: { background: 'linear-gradient(135deg, #6366f1, #a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' },
  heroDesc: { fontSize: '1.1rem', color: '#64748b', marginBottom: 36, lineHeight: 1.7, maxWidth: 500 },
  heroActions: { display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 48 },
  heroCTA: { display: 'inline-flex', alignItems: 'center', gap: 8, background: '#6366f1', color: '#fff', padding: '14px 28px', borderRadius: 12, fontWeight: 700, fontSize: '1rem', textDecoration: 'none', boxShadow: '0 4px 20px rgba(99,102,241,0.4)', transition: 'all 0.2s' },
  heroSecondary: { display: 'inline-flex', alignItems: 'center', gap: 8, background: '#fff', color: '#0f172a', padding: '14px 28px', borderRadius: 12, fontWeight: 600, fontSize: '1rem', textDecoration: 'none', border: '1.5px solid #e2e8f0' },
  heroStats: { display: 'flex', gap: 32 },
  heroStat: { textAlign: 'center' },
  heroStatNum: { fontSize: '1.5rem', fontWeight: 800, color: '#0f172a' },
  heroStatLabel: { fontSize: '0.8rem', color: '#94a3b8', fontWeight: 500 },
  heroVisual: { flex: 1, display: 'flex', justifyContent: 'center' },
  heroImgWrap: { position: 'relative', width: '100%', maxWidth: 480 },
  heroImg: { width: '100%', borderRadius: 24, boxShadow: '0 20px 60px rgba(0,0,0,0.15)' },
  heroFloating1: { position: 'absolute', top: 24, right: -20, background: '#fff', borderRadius: 14, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 8px 24px rgba(0,0,0,0.12)' },
  heroFloating2: { position: 'absolute', bottom: 24, left: -20, background: '#fff', borderRadius: 14, padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 8, boxShadow: '0 8px 24px rgba(0,0,0,0.12)', fontWeight: 600 },
  featuresBar: { background: '#fff', borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0', padding: '32px 0' },
  featuresGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 32 },
  featureItem: { display: 'flex', alignItems: 'center', gap: 16 },
  featureIcon: { width: 48, height: 48, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  featureTitle: { fontWeight: 700, fontSize: '0.95rem', color: '#0f172a' },
  featureDesc: { fontSize: '0.8rem', color: '#94a3b8' },
  section: { padding: '72px 0' },
  sectionHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 36 },
  sectionTitle: { fontSize: 'clamp(1.5rem, 3vw, 2rem)', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' },
  seeAll: { display: 'flex', alignItems: 'center', gap: 4, color: '#6366f1', fontWeight: 600, fontSize: '0.875rem', textDecoration: 'none' },
  categoryGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 16 },
  categoryCard: { borderRadius: 16, padding: '28px 16px', border: '1.5px solid', textAlign: 'center', transition: 'all 0.2s', cursor: 'pointer' },
  categoryIcon: { fontSize: '2rem', marginBottom: 12 },
  categoryName: { fontWeight: 700, fontSize: '0.9rem' },
  productsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 24 },
  ctaBanner: { background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', padding: '72px 0', marginTop: 0 },
  ctaContent: { textAlign: 'center' },
  ctaTitle: { fontSize: 'clamp(1.8rem, 4vw, 2.5rem)', fontWeight: 900, color: '#fff', marginBottom: 12 },
  ctaDesc: { fontSize: '1.1rem', color: 'rgba(255,255,255,0.8)', marginBottom: 32 },
  ctaBtn: { display: 'inline-flex', alignItems: 'center', gap: 8, background: '#fff', color: '#6366f1', padding: '14px 32px', borderRadius: 12, fontWeight: 700, fontSize: '1rem', textDecoration: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' },
};
