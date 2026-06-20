import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Cart() {
  const { cartItems, removeFromCart, updateQuantity, subtotal, shipping, tax, total, cartCount } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (cartItems.length === 0) return (
    <div style={styles.empty}>
      <div style={{ fontSize: '4rem', marginBottom: 16 }}>🛒</div>
      <h2>Your cart is empty</h2>
      <p style={{ color: '#94a3b8', marginBottom: 24 }}>Add items to your cart to get started</p>
      <Link to="/products" style={styles.shopBtn}>Continue Shopping</Link>
    </div>
  );

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <h1 style={styles.title}>Shopping Cart <span style={styles.cartCount}>{cartCount} item{cartCount !== 1 ? 's' : ''}</span></h1>

        <div style={styles.layout}>
          {/* Cart items */}
          <div style={styles.itemsSection}>
            {cartItems.map(item => (
              <div key={item._id} style={styles.item}>
                <img
                  src={item.images?.[0] || 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=200'}
                  alt={item.name}
                  style={styles.itemImg}
                  onError={e => { e.target.src = 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=200'; }}
                />
                <div style={styles.itemInfo}>
                  <Link to={`/products/${item._id}`} style={styles.itemName}>{item.name}</Link>
                  <div style={styles.itemCategory}>{item.category}</div>
                  <div style={styles.itemPrice}>${item.price.toFixed(2)}</div>
                </div>
                <div style={styles.itemActions}>
                  <div style={styles.qtyControl}>
                    <button onClick={() => updateQuantity(item._id, item.quantity - 1)} style={styles.qtyBtn}><Minus size={14} /></button>
                    <span style={styles.qtyNum}>{item.quantity}</span>
                    <button onClick={() => updateQuantity(item._id, item.quantity + 1)} disabled={item.quantity >= item.stock} style={styles.qtyBtn}><Plus size={14} /></button>
                  </div>
                  <div style={styles.lineTotal}>${(item.price * item.quantity).toFixed(2)}</div>
                  <button onClick={() => removeFromCart(item._id)} style={styles.removeBtn}><Trash2 size={16} /></button>
                </div>
              </div>
            ))}
          </div>

          {/* Order summary */}
          <div style={styles.summary}>
            <h2 style={styles.summaryTitle}>Order Summary</h2>

            <div style={styles.summaryRows}>
              <div style={styles.summaryRow}>
                <span>Subtotal ({cartCount} items)</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div style={styles.summaryRow}>
                <span>Shipping</span>
                <span style={{ color: shipping === 0 ? '#10b981' : '#0f172a' }}>
                  {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
                </span>
              </div>
              <div style={styles.summaryRow}>
                <span>Tax (10%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              {subtotal > 0 && subtotal <= 100 && (
                <div style={styles.freeShipNote}>
                  <Tag size={12} /> Add ${(100 - subtotal).toFixed(2)} more for free shipping
                </div>
              )}
            </div>

            <div style={styles.totalRow}>
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>

            <button
              onClick={() => user ? navigate('/checkout') : navigate('/login')}
              style={styles.checkoutBtn}
            >
              {user ? 'Proceed to Checkout' : 'Sign In to Checkout'} <ArrowRight size={18} />
            </button>

            <Link to="/products" style={styles.continueShopping}>
              <ShoppingBag size={15} /> Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { padding: '40px 0 80px' },
  container: { maxWidth: 1280, margin: '0 auto', padding: '0 20px' },
  title: { fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', marginBottom: 32, display: 'flex', alignItems: 'center', gap: 12 },
  cartCount: { background: '#f1f5f9', color: '#64748b', fontSize: '1rem', fontWeight: 600, padding: '4px 14px', borderRadius: 999 },
  empty: { textAlign: 'center', padding: '100px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center' },
  shopBtn: { display: 'inline-flex', alignItems: 'center', gap: 8, background: '#6366f1', color: '#fff', padding: '12px 28px', borderRadius: 10, fontWeight: 700, textDecoration: 'none' },
  layout: { display: 'grid', gridTemplateColumns: '1fr 360px', gap: 32, alignItems: 'start' },
  itemsSection: { display: 'flex', flexDirection: 'column', gap: 12 },
  item: { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' },
  itemImg: { width: 80, height: 80, objectFit: 'cover', borderRadius: 10, background: '#f8fafc', flexShrink: 0 },
  itemInfo: { flex: 1, minWidth: 0 },
  itemName: { fontWeight: 600, color: '#0f172a', textDecoration: 'none', fontSize: '0.95rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' },
  itemCategory: { fontSize: '0.75rem', color: '#94a3b8', marginTop: 2 },
  itemPrice: { fontWeight: 700, color: '#6366f1', marginTop: 4 },
  itemActions: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 },
  qtyControl: { display: 'flex', alignItems: 'center', border: '1.5px solid #e2e8f0', borderRadius: 8, overflow: 'hidden' },
  qtyBtn: { width: 32, height: 32, background: '#f8fafc', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#475569' },
  qtyNum: { width: 36, textAlign: 'center', fontWeight: 700, fontSize: '0.9rem' },
  lineTotal: { fontWeight: 700, fontSize: '1rem', color: '#0f172a' },
  removeBtn: { background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: 4, borderRadius: 6, display: 'flex' },
  summary: { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 20, padding: '28px', position: 'sticky', top: 84 },
  summaryTitle: { fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', marginBottom: 20 },
  summaryRows: { display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 16, paddingBottom: 16, borderBottom: '1.5px solid #f1f5f9' },
  summaryRow: { display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#475569' },
  freeShipNote: { display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(245,158,11,0.08)', color: '#f59e0b', padding: '8px 12px', borderRadius: 8, fontSize: '0.8rem', fontWeight: 600 },
  totalRow: { display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.2rem', color: '#0f172a', marginBottom: 20 },
  checkoutBtn: { width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, background: '#6366f1', color: '#fff', border: 'none', borderRadius: 12, padding: '14px', fontWeight: 700, fontSize: '1rem', cursor: 'pointer', boxShadow: '0 4px 16px rgba(99,102,241,0.35)', marginBottom: 12 },
  continueShopping: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, color: '#64748b', fontSize: '0.875rem', fontWeight: 500, textDecoration: 'none' },
};
