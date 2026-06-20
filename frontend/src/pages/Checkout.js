import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Truck, CheckCircle, MapPin } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import toast from 'react-hot-toast';

export default function Checkout() {
  const { cartItems, subtotal, shipping, tax, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState(null);

  // Redirect to cart if empty (and not on success step)
  React.useEffect(() => {
    if (cartItems.length === 0 && step !== 3) {
      navigate('/cart');
    }
  }, [cartItems.length, step, navigate]);


  const [shipping_addr, setShippingAddr] = useState({
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    zipCode: user?.address?.zipCode || '',
    country: user?.address?.country || 'US',
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');

  const handleShippingSubmit = (e) => {
    e.preventDefault();
    if (!shipping_addr.street || !shipping_addr.city || !shipping_addr.state || !shipping_addr.zipCode) {
      toast.error('Please fill all shipping fields'); return;
    }
    setStep(2);
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      const orderItems = cartItems.map(i => ({ product: i._id, quantity: i.quantity }));
      const { data } = await API.post('/orders', {
        orderItems,
        shippingAddress: shipping_addr,
        paymentMethod,
      });
      setOrderId(data.order._id);
      clearCart();
      setStep(3);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Order failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { n: 1, label: 'Shipping', icon: <MapPin size={16} /> },
    { n: 2, label: 'Review & Pay', icon: <CreditCard size={16} /> },
    { n: 3, label: 'Confirmed', icon: <CheckCircle size={16} /> },
  ];

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <h1 style={styles.title}>Checkout</h1>

        {/* Progress */}
        <div style={styles.progress}>
          {steps.map((s, i) => (
            <React.Fragment key={s.n}>
              <div style={styles.stepItem}>
                <div style={{ ...styles.stepCircle, background: step >= s.n ? '#6366f1' : '#f1f5f9', color: step >= s.n ? '#fff' : '#94a3b8' }}>
                  {step > s.n ? <CheckCircle size={16} /> : s.icon}
                </div>
                <span style={{ ...styles.stepLabel, color: step >= s.n ? '#0f172a' : '#94a3b8', fontWeight: step === s.n ? 700 : 400 }}>{s.label}</span>
              </div>
              {i < steps.length - 1 && <div style={{ ...styles.connector, background: step > s.n ? '#6366f1' : '#e2e8f0' }} />}
            </React.Fragment>
          ))}
        </div>

        {/* Step 1: Shipping */}
        {step === 1 && (
          <div style={styles.layout}>
            <div style={styles.formSection}>
              <h2 style={styles.sectionTitle}><Truck size={20} /> Shipping Address</h2>
              <form onSubmit={handleShippingSubmit}>
                <div className="form-group">
                  <label className="form-label">Street Address</label>
                  <input className="form-control" placeholder="123 Main Street, Apt 4B" value={shipping_addr.street} onChange={e => setShippingAddr(p => ({ ...p, street: e.target.value }))} required />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div className="form-group">
                    <label className="form-label">City</label>
                    <input className="form-control" placeholder="New York" value={shipping_addr.city} onChange={e => setShippingAddr(p => ({ ...p, city: e.target.value }))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">State</label>
                    <input className="form-control" placeholder="NY" value={shipping_addr.state} onChange={e => setShippingAddr(p => ({ ...p, state: e.target.value }))} required />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div className="form-group">
                    <label className="form-label">ZIP Code</label>
                    <input className="form-control" placeholder="10001" value={shipping_addr.zipCode} onChange={e => setShippingAddr(p => ({ ...p, zipCode: e.target.value }))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Country</label>
                    <select className="form-control" value={shipping_addr.country} onChange={e => setShippingAddr(p => ({ ...p, country: e.target.value }))}>
                      <option value="US">United States</option>
                      <option value="CA">Canada</option>
                      <option value="GB">United Kingdom</option>
                      <option value="AU">Australia</option>
                      <option value="IN">India</option>
                    </select>
                  </div>
                </div>
                <button type="submit" style={styles.nextBtn}>Continue to Payment →</button>
              </form>
            </div>
            <OrderSummaryBox cartItems={cartItems} subtotal={subtotal} shipping={shipping} tax={tax} total={total} />
          </div>
        )}

        {/* Step 2: Review & Pay */}
        {step === 2 && (
          <div style={styles.layout}>
            <div style={styles.formSection}>
              <h2 style={styles.sectionTitle}><CreditCard size={20} /> Payment Method</h2>
              <div style={styles.paymentOptions}>
                {[
                  { value: 'cod', label: 'Cash on Delivery', icon: '💵', desc: 'Pay when your order arrives' },
                  { value: 'credit_card', label: 'Credit Card', icon: '💳', desc: 'Visa, Mastercard, Amex' },
                  { value: 'debit_card', label: 'Debit Card', icon: '🏧', desc: 'Direct bank payment' },
                  { value: 'paypal', label: 'PayPal', icon: '🅿️', desc: 'Fast & secure' },
                ].map(opt => (
                  <label key={opt.value} style={{ ...styles.payOpt, border: paymentMethod === opt.value ? '2px solid #6366f1' : '1.5px solid #e2e8f0', background: paymentMethod === opt.value ? 'rgba(99,102,241,0.04)' : '#fff' }}>
                    <input type="radio" name="payment" value={opt.value} checked={paymentMethod === opt.value} onChange={() => setPaymentMethod(opt.value)} style={{ display: 'none' }} />
                    <div style={styles.payIcon}>{opt.icon}</div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{opt.label}</div>
                      <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{opt.desc}</div>
                    </div>
                    {paymentMethod === opt.value && <CheckCircle size={18} color="#6366f1" style={{ marginLeft: 'auto' }} />}
                  </label>
                ))}
              </div>

              <h2 style={{ ...styles.sectionTitle, marginTop: 32 }}>Shipping to</h2>
              <div style={styles.addrDisplay}>
                <MapPin size={16} color="#6366f1" />
                <div>
                  <div style={{ fontWeight: 600 }}>{shipping_addr.street}</div>
                  <div style={{ color: '#64748b', fontSize: '0.875rem' }}>{shipping_addr.city}, {shipping_addr.state} {shipping_addr.zipCode}, {shipping_addr.country}</div>
                </div>
                <button onClick={() => setStep(1)} style={styles.editBtn}>Edit</button>
              </div>

              <div style={styles.btns}>
                <button onClick={() => setStep(1)} style={styles.backBtn}>← Back</button>
                <button onClick={handlePlaceOrder} disabled={loading} style={styles.placeBtn}>
                  {loading ? 'Placing Order...' : `Place Order • $${total.toFixed(2)}`}
                </button>
              </div>
            </div>
            <OrderSummaryBox cartItems={cartItems} subtotal={subtotal} shipping={shipping} tax={tax} total={total} />
          </div>
        )}

        {/* Step 3: Success */}
        {step === 3 && (
          <div style={styles.success}>
            <div style={styles.successIcon}>🎉</div>
            <h2 style={styles.successTitle}>Order Placed Successfully!</h2>
            <p style={styles.successDesc}>Thank you for your order. You'll receive an email confirmation shortly.</p>
            {orderId && <p style={styles.orderId}>Order ID: <strong>#{orderId.slice(-8).toUpperCase()}</strong></p>}
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button onClick={() => navigate('/orders')} style={styles.trackBtn}>Track Your Order</button>
              <button onClick={() => navigate('/products')} style={styles.continueBtn}>Continue Shopping</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function OrderSummaryBox({ cartItems, subtotal, shipping, tax, total }) {
  return (
    <div style={styles.summaryBox}>
      <h3 style={styles.summaryTitle}>Order Summary</h3>
      <div style={styles.summaryItems}>
        {cartItems.map(item => (
          <div key={item._id} style={styles.summaryItem}>
            <img src={item.images?.[0] || 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=80'} alt={item.name} style={styles.summaryImg} onError={e => { e.target.src = 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=80'; }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: '0.85rem', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</div>
              <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Qty: {item.quantity}</div>
            </div>
            <div style={{ fontWeight: 700, fontSize: '0.9rem', flexShrink: 0 }}>${(item.price * item.quantity).toFixed(2)}</div>
          </div>
        ))}
      </div>
      <hr style={{ border: 'none', borderTop: '1.5px solid #f1f5f9', margin: '14px 0' }} />
      {[['Subtotal', `$${subtotal.toFixed(2)}`], ['Shipping', shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`], ['Tax', `$${tax.toFixed(2)}`]].map(([k, v]) => (
        <div key={k} style={styles.summaryRow}><span>{k}</span><span style={{ color: v === 'FREE' ? '#10b981' : '#0f172a' }}>{v}</span></div>
      ))}
      <hr style={{ border: 'none', borderTop: '1.5px solid #f1f5f9', margin: '14px 0' }} />
      <div style={{ ...styles.summaryRow, fontWeight: 800, fontSize: '1.1rem' }}><span>Total</span><span>${total.toFixed(2)}</span></div>
    </div>
  );
}

const styles = {
  page: { padding: '40px 0 80px' },
  container: { maxWidth: 900, margin: '0 auto', padding: '0 20px' },
  title: { fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', marginBottom: 32 },
  progress: { display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 48, gap: 0 },
  stepItem: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 },
  stepCircle: { width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.3s' },
  stepLabel: { fontSize: '0.8rem', transition: 'all 0.3s', whiteSpace: 'nowrap' },
  connector: { height: 2, width: 80, transition: 'background 0.3s', margin: '0 8px', marginBottom: 22 },
  layout: { display: 'grid', gridTemplateColumns: '1fr 340px', gap: 32, alignItems: 'start' },
  formSection: { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 20, padding: '32px' },
  sectionTitle: { fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 8 },
  nextBtn: { width: '100%', background: '#6366f1', color: '#fff', border: 'none', borderRadius: 12, padding: '14px', fontWeight: 700, fontSize: '1rem', cursor: 'pointer', marginTop: 8 },
  paymentOptions: { display: 'flex', flexDirection: 'column', gap: 10 },
  payOpt: { display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', borderRadius: 12, cursor: 'pointer', transition: 'all 0.2s' },
  payIcon: { fontSize: '1.5rem', flexShrink: 0 },
  addrDisplay: { display: 'flex', alignItems: 'flex-start', gap: 10, background: '#f8fafc', borderRadius: 12, padding: '14px 16px' },
  editBtn: { marginLeft: 'auto', background: 'none', border: '1.5px solid #e2e8f0', borderRadius: 8, padding: '4px 12px', cursor: 'pointer', color: '#6366f1', fontWeight: 600, fontSize: '0.8rem', flexShrink: 0 },
  btns: { display: 'flex', gap: 12, marginTop: 28 },
  backBtn: { padding: '12px 20px', border: '1.5px solid #e2e8f0', borderRadius: 10, background: '#fff', color: '#475569', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem' },
  placeBtn: { flex: 1, background: '#6366f1', color: '#fff', border: 'none', borderRadius: 10, padding: '13px', fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer', boxShadow: '0 4px 14px rgba(99,102,241,0.35)' },
  summaryBox: { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 20, padding: '24px', position: 'sticky', top: 84 },
  summaryTitle: { fontWeight: 800, fontSize: '1rem', marginBottom: 16 },
  summaryItems: { display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 4 },
  summaryItem: { display: 'flex', alignItems: 'center', gap: 10 },
  summaryImg: { width: 44, height: 44, objectFit: 'cover', borderRadius: 8, background: '#f8fafc', flexShrink: 0 },
  summaryRow: { display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: '#475569', marginBottom: 6 },
  success: { textAlign: 'center', padding: '60px 20px', background: '#fff', borderRadius: 20, border: '1px solid #e2e8f0' },
  successIcon: { fontSize: '4rem', marginBottom: 16 },
  successTitle: { fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', marginBottom: 12 },
  successDesc: { color: '#64748b', marginBottom: 12, fontSize: '1rem' },
  orderId: { color: '#94a3b8', fontSize: '0.875rem', marginBottom: 28 },
  trackBtn: { background: '#6366f1', color: '#fff', border: 'none', borderRadius: 10, padding: '12px 24px', fontWeight: 700, cursor: 'pointer', fontSize: '0.95rem' },
  continueBtn: { background: '#f1f5f9', color: '#475569', border: 'none', borderRadius: 10, padding: '12px 24px', fontWeight: 600, cursor: 'pointer', fontSize: '0.95rem' },
};
