import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingCart, Star, ArrowLeft, Plus, Minus, Package, Truck, Shield, Share2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import toast from 'react-hot-toast';

export default function ProductDetail() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setLoading(true);
    API.get(`/products/${id}`)
      .then(r => { setProduct(r.data.product); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (!product) return <div className="empty-state"><h3>Product not found</h3><Link to="/products" className="btn btn-primary">Back to Products</Link></div>;

  const discount = product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;

  const handleAddToCart = () => {
    if (qty > product.stock) { toast.error('Not enough stock'); return; }
    addToCart(product, qty);
    toast.success(`${qty}x ${product.name} added to cart!`);
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please login to review'); return; }
    setSubmittingReview(true);
    try {
      await API.post(`/products/${id}/reviews`, { rating: reviewRating, comment: reviewComment });
      toast.success('Review submitted!');
      setReviewComment('');
      const r = await API.get(`/products/${id}`);
      setProduct(r.data.product);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error submitting review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const images = product.images?.length > 0 ? product.images : ['https://images.unsplash.com/photo-1560343090-f0409e92791a?w=600'];

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {/* Breadcrumb */}
        <div style={styles.breadcrumb}>
          <Link to="/products" style={styles.backLink}><ArrowLeft size={16} /> Back to Products</Link>
          <span style={styles.breadcrumbSep}>/</span>
          <span style={{ color: '#94a3b8' }}>{product.category}</span>
          <span style={styles.breadcrumbSep}>/</span>
          <span style={{ color: '#0f172a', fontWeight: 500 }}>{product.name}</span>
        </div>

        <div style={styles.layout}>
          {/* Images */}
          <div style={styles.imageSection}>
            <div style={styles.mainImgWrap}>
              <img src={images[activeImg]} alt={product.name} style={styles.mainImg}
                onError={e => { e.target.src = 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=600'; }} />
              {discount > 0 && <div style={styles.discBadge}>-{discount}% OFF</div>}
            </div>
            {images.length > 1 && (
              <div style={styles.thumbs}>
                {images.map((img, i) => (
                  <img key={i} src={img} alt="" onClick={() => setActiveImg(i)}
                    style={{ ...styles.thumb, border: i === activeImg ? '2px solid #6366f1' : '2px solid transparent' }}
                    onError={e => { e.target.src = 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=200'; }} />
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div style={styles.infoSection}>
            <div style={styles.categoryTag}>{product.category}</div>
            <h1 style={styles.productName}>{product.name}</h1>
            {product.brand && <div style={styles.brand}>by {product.brand}</div>}

            {/* Rating */}
            <div style={styles.ratingRow}>
              <div style={styles.stars}>
                {[1,2,3,4,5].map(s => (
                  <Star key={s} size={18} fill={s <= Math.round(product.ratings) ? '#f59e0b' : 'none'} color={s <= Math.round(product.ratings) ? '#f59e0b' : '#e2e8f0'} />
                ))}
              </div>
              <span style={styles.ratingNum}>{product.ratings.toFixed(1)}</span>
              <span style={styles.reviewCount}>({product.numReviews} reviews)</span>
            </div>

            {/* Price */}
            <div style={styles.priceSection}>
              <span style={styles.price}>${product.price.toFixed(2)}</span>
              {discount > 0 && <>
                <span style={styles.origPrice}>${product.originalPrice.toFixed(2)}</span>
                <span style={styles.savings}>Save ${(product.originalPrice - product.price).toFixed(2)}</span>
              </>}
            </div>

            {/* Stock */}
            <div style={{ ...styles.stockBadge, background: product.stock > 0 ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', color: product.stock > 0 ? '#10b981' : '#ef4444' }}>
              <Package size={14} />
              {product.stock > 0 ? `In Stock (${product.stock} available)` : 'Out of Stock'}
            </div>

            {/* Description */}
            <p style={styles.desc}>{product.description}</p>

            {/* Quantity + Cart */}
            {product.stock > 0 && (
              <div style={styles.addSection}>
                <div style={styles.qtyControl}>
                  <button onClick={() => setQty(q => Math.max(1, q - 1))} style={styles.qtyBtn}><Minus size={16} /></button>
                  <span style={styles.qtyNum}>{qty}</span>
                  <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} style={styles.qtyBtn}><Plus size={16} /></button>
                </div>
                <button onClick={handleAddToCart} style={styles.addBtn}>
                  <ShoppingCart size={18} /> Add to Cart
                </button>
              </div>
            )}

            {/* Perks */}
            <div style={styles.perks}>
              <div style={styles.perk}><Truck size={16} color="#10b981" /> Free shipping on orders over $100</div>
              <div style={styles.perk}><Shield size={16} color="#6366f1" /> 30-day return policy</div>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <div style={styles.reviewsSection}>
          <h2 style={styles.reviewsTitle}>Customer Reviews</h2>

          {/* Review form */}
          {user && (
            <div style={styles.reviewForm}>
              <h3 style={{ marginBottom: 16, fontSize: '1rem' }}>Write a Review</h3>
              <form onSubmit={handleReview}>
                <div style={{ marginBottom: 12 }}>
                  <label style={styles.label}>Rating</label>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {[1,2,3,4,5].map(s => (
                      <Star key={s} size={28} fill={s <= reviewRating ? '#f59e0b' : 'none'} color={s <= reviewRating ? '#f59e0b' : '#e2e8f0'}
                        style={{ cursor: 'pointer' }} onClick={() => setReviewRating(s)} />
                    ))}
                  </div>
                </div>
                <div style={{ marginBottom: 14 }}>
                  <label style={styles.label}>Comment</label>
                  <textarea value={reviewComment} onChange={e => setReviewComment(e.target.value)} required
                    rows={4} placeholder="Share your experience..." style={{ ...styles.textarea }} />
                </div>
                <button type="submit" disabled={submittingReview} style={styles.submitBtn}>
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            </div>
          )}

          {/* Reviews list */}
          {product.reviews?.length > 0 ? (
            <div style={styles.reviewsList}>
              {product.reviews.map((r, i) => (
                <div key={i} style={styles.reviewCard}>
                  <div style={styles.reviewHeader}>
                    <div style={styles.reviewAvatar}>{r.name[0].toUpperCase()}</div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{r.name}</div>
                      <div style={{ display: 'flex', gap: 2 }}>
                        {[1,2,3,4,5].map(s => <Star key={s} size={12} fill={s <= r.rating ? '#f59e0b' : 'none'} color={s <= r.rating ? '#f59e0b' : '#e2e8f0'} />)}
                      </div>
                    </div>
                    <span style={styles.reviewDate}>{new Date(r.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p style={styles.reviewText}>{r.comment}</p>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#94a3b8', padding: '24px 0', textAlign: 'center' }}>No reviews yet. Be the first to review!</div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { padding: '32px 0 80px' },
  container: { maxWidth: 1280, margin: '0 auto', padding: '0 20px' },
  breadcrumb: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 32, fontSize: '0.875rem', flexWrap: 'wrap' },
  backLink: { display: 'flex', alignItems: 'center', gap: 4, color: '#6366f1', fontWeight: 600, textDecoration: 'none' },
  breadcrumbSep: { color: '#cbd5e1' },
  layout: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64, marginBottom: 64 },
  imageSection: {},
  mainImgWrap: { position: 'relative', borderRadius: 20, overflow: 'hidden', marginBottom: 12, background: '#f8fafc' },
  mainImg: { width: '100%', height: 480, objectFit: 'cover' },
  discBadge: { position: 'absolute', top: 16, left: 16, background: '#ef4444', color: '#fff', fontWeight: 700, padding: '6px 14px', borderRadius: 999, fontSize: '0.8rem' },
  thumbs: { display: 'flex', gap: 10, flexWrap: 'wrap' },
  thumb: { width: 70, height: 70, objectFit: 'cover', borderRadius: 10, cursor: 'pointer' },
  infoSection: {},
  categoryTag: { fontSize: '0.75rem', fontWeight: 700, color: '#6366f1', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 },
  productName: { fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', marginBottom: 6, letterSpacing: '-0.02em', lineHeight: 1.2 },
  brand: { color: '#94a3b8', fontSize: '0.9rem', marginBottom: 16 },
  ratingRow: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 },
  stars: { display: 'flex', gap: 2 },
  ratingNum: { fontWeight: 700, color: '#0f172a' },
  reviewCount: { color: '#94a3b8', fontSize: '0.875rem' },
  priceSection: { display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 16 },
  price: { fontSize: '2rem', fontWeight: 900, color: '#0f172a' },
  origPrice: { fontSize: '1.1rem', color: '#94a3b8', textDecoration: 'line-through' },
  savings: { background: 'rgba(16,185,129,0.1)', color: '#10b981', padding: '3px 10px', borderRadius: 999, fontSize: '0.8rem', fontWeight: 700 },
  stockBadge: { display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 999, fontSize: '0.8rem', fontWeight: 600, marginBottom: 16 },
  desc: { color: '#64748b', lineHeight: 1.8, marginBottom: 28, fontSize: '0.95rem' },
  addSection: { display: 'flex', gap: 12, marginBottom: 24 },
  qtyControl: { display: 'flex', alignItems: 'center', border: '1.5px solid #e2e8f0', borderRadius: 10, overflow: 'hidden' },
  qtyBtn: { width: 40, height: 48, background: '#f8fafc', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#475569', fontSize: '1.1rem', transition: 'background 0.15s' },
  qtyNum: { width: 48, textAlign: 'center', fontWeight: 700, fontSize: '1rem' },
  addBtn: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, background: '#6366f1', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: '1rem', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 4px 16px rgba(99,102,241,0.35)' },
  perks: { display: 'flex', flexDirection: 'column', gap: 10, padding: '16px', background: '#f8fafc', borderRadius: 12 },
  perk: { display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.875rem', color: '#475569', fontWeight: 500 },
  reviewsSection: { borderTop: '1px solid #e2e8f0', paddingTop: 48 },
  reviewsTitle: { fontSize: '1.5rem', fontWeight: 800, marginBottom: 28 },
  reviewForm: { background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: 16, padding: '24px', marginBottom: 32 },
  label: { display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#475569', marginBottom: 8 },
  textarea: { width: '100%', padding: '12px 14px', border: '1.5px solid #e2e8f0', borderRadius: 10, fontSize: '0.9rem', resize: 'vertical', outline: 'none', fontFamily: 'Inter, sans-serif' },
  submitBtn: { background: '#6366f1', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 24px', fontWeight: 700, cursor: 'pointer', fontSize: '0.9rem' },
  reviewsList: { display: 'flex', flexDirection: 'column', gap: 20 },
  reviewCard: { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: '20px' },
  reviewHeader: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 },
  reviewAvatar: { width: 40, height: 40, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', borderRadius: '50%', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0 },
  reviewDate: { marginLeft: 'auto', fontSize: '0.8rem', color: '#94a3b8' },
  reviewText: { color: '#475569', fontSize: '0.9rem', lineHeight: 1.7 },
};
