import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star, Heart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();

  const handleAddToCart = (e) => {
    e.preventDefault();
    if (product.stock === 0) return;
    addToCart(product, 1);
    toast.success(`${product.name} added to cart!`);
  };

  const discount = product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <Link to={`/products/${product._id}`} style={{ textDecoration: 'none', display: 'block' }} className="product-card-link">
      <div style={styles.card} className="product-card">
        {/* Image */}
        <div style={styles.imageWrap}>
          <img
            src={product.images?.[0] || 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=400'}
            alt={product.name}
            style={styles.image}
            className="product-card-img"
            onError={e => { e.target.src = 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=400'; }}
          />
          {discount > 0 && <div style={styles.discountBadge}>-{discount}%</div>}
          {product.stock === 0 && <div style={styles.outOfStock}>Out of Stock</div>}
          <button
            onClick={handleAddToCart}
            style={{ ...styles.addBtn, opacity: product.stock === 0 ? 0.5 : 1 }}
            disabled={product.stock === 0}
            className="product-card-addbtn"
          >
            <ShoppingCart size={16} />
            Add to Cart
          </button>
        </div>

        {/* Info */}
        <div style={styles.info}>
          <div style={styles.category}>{product.category}</div>
          <h3 style={styles.name}>{product.name}</h3>

          {/* Rating */}
          <div style={styles.ratingRow}>
            <div style={styles.stars}>
              {[1, 2, 3, 4, 5].map(s => (
                <Star key={s} size={12} fill={s <= Math.round(product.ratings) ? '#f59e0b' : 'none'} color={s <= Math.round(product.ratings) ? '#f59e0b' : '#cbd5e1'} />
              ))}
            </div>
            <span style={styles.reviewCount}>({product.numReviews})</span>
          </div>

          {/* Price */}
          <div style={styles.priceRow}>
            <span style={styles.price}>${product.price.toFixed(2)}</span>
            {discount > 0 && <span style={styles.originalPrice}>${product.originalPrice.toFixed(2)}</span>}
          </div>

          {product.stock > 0 && product.stock <= 5 && (
            <div style={styles.lowStock}>Only {product.stock} left!</div>
          )}
        </div>
      </div>
    </Link>
  );
}

const styles = {
  card: { background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0', overflow: 'hidden', transition: 'all 0.25s', cursor: 'pointer', height: '100%', display: 'flex', flexDirection: 'column' },
  imageWrap: { position: 'relative', paddingBottom: '72%', background: '#f8fafc', overflow: 'hidden' },
  image: { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s' },
  discountBadge: { position: 'absolute', top: 10, left: 10, background: '#ef4444', color: '#fff', fontSize: '0.7rem', fontWeight: 700, padding: '3px 8px', borderRadius: 999 },
  outOfStock: { position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.45)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.875rem', letterSpacing: '0.05em' },
  addBtn: { position: 'absolute', bottom: 10, left: '50%', transform: 'translateX(-50%) translateY(60px)', background: '#6366f1', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap', transition: 'all 0.25s', boxShadow: '0 4px 12px rgba(99,102,241,0.4)' },
  info: { padding: '14px 16px', flex: 1, display: 'flex', flexDirection: 'column', gap: 6 },
  category: { fontSize: '0.7rem', fontWeight: 600, color: '#6366f1', textTransform: 'uppercase', letterSpacing: '0.06em' },
  name: { fontSize: '0.9rem', fontWeight: 600, color: '#0f172a', lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' },
  ratingRow: { display: 'flex', alignItems: 'center', gap: 6 },
  stars: { display: 'flex', gap: 1 },
  reviewCount: { fontSize: '0.75rem', color: '#94a3b8' },
  priceRow: { display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 },
  price: { fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' },
  originalPrice: { fontSize: '0.85rem', color: '#94a3b8', textDecoration: 'line-through' },
  lowStock: { fontSize: '0.75rem', color: '#f59e0b', fontWeight: 600 },
};
