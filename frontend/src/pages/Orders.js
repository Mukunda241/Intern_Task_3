import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronRight, Clock, CheckCircle, Truck, XCircle, AlertCircle } from 'lucide-react';
import API from '../utils/api';

const STATUS_MAP = {
  pending:    { label: 'Pending',    color: '#f59e0b', bg: 'rgba(245,158,11,0.1)',    icon: <Clock size={14} /> },
  processing: { label: 'Processing', color: '#6366f1', bg: 'rgba(99,102,241,0.1)',    icon: <AlertCircle size={14} /> },
  shipped:    { label: 'Shipped',    color: '#3b82f6', bg: 'rgba(59,130,246,0.1)',     icon: <Truck size={14} /> },
  delivered:  { label: 'Delivered',  color: '#10b981', bg: 'rgba(16,185,129,0.1)',    icon: <CheckCircle size={14} /> },
  cancelled:  { label: 'Cancelled',  color: '#ef4444', bg: 'rgba(239,68,68,0.1)',     icon: <XCircle size={14} /> },
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    API.get('/orders/myorders')
      .then(r => { setOrders(r.data.orders); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <h1 style={styles.title}>My Orders</h1>

        {orders.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: '3rem', marginBottom: 16 }}>📦</div>
            <h3>No orders yet</h3>
            <p>Your orders will appear here once you make a purchase</p>
            <Link to="/products" className="btn btn-primary">Start Shopping</Link>
          </div>
        ) : (
          <div style={styles.layout}>
            {/* Orders list */}
            <div style={styles.list}>
              {orders.map(order => {
                const status = STATUS_MAP[order.status] || STATUS_MAP.pending;
                return (
                  <div key={order._id} onClick={() => setSelected(order._id === selected ? null : order._id)}
                    style={{ ...styles.orderCard, border: selected === order._id ? '2px solid #6366f1' : '1.5px solid #e2e8f0', cursor: 'pointer' }}>
                    <div style={styles.orderHeader}>
                      <div style={styles.orderLeft}>
                        <div style={styles.orderId}>#{order._id.slice(-8).toUpperCase()}</div>
                        <div style={styles.orderDate}>{new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span style={{ ...styles.statusBadge, background: status.bg, color: status.color }}>
                          {status.icon} {status.label}
                        </span>
                        <span style={styles.orderTotal}>${order.totalPrice.toFixed(2)}</span>
                        <ChevronRight size={16} color="#94a3b8" style={{ transform: selected === order._id ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s' }} />
                      </div>
                    </div>

                    {/* Items preview */}
                    <div style={styles.itemsPreview}>
                      {order.orderItems.slice(0, 3).map((item, i) => (
                        <img key={i} src={item.image || 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=80'} alt={item.name}
                          style={styles.previewImg} onError={e => { e.target.src = 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=80'; }} />
                      ))}
                      {order.orderItems.length > 3 && (
                        <div style={styles.moreItems}>+{order.orderItems.length - 3}</div>
                      )}
                    </div>

                    {/* Expanded detail */}
                    {selected === order._id && (
                      <div style={styles.orderDetail}>
                        <hr style={{ border: 'none', borderTop: '1px solid #f1f5f9', margin: '16px 0' }} />

                        {/* Items */}
                        <h4 style={styles.detailSection}>Order Items</h4>
                        <div style={styles.detailItems}>
                          {order.orderItems.map((item, i) => (
                            <div key={i} style={styles.detailItem}>
                              <img src={item.image || 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=80'} alt={item.name}
                                style={styles.detailImg} onError={e => { e.target.src = 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=80'; }} />
                              <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{item.name}</div>
                                <div style={{ color: '#94a3b8', fontSize: '0.8rem' }}>Qty: {item.quantity}</div>
                              </div>
                              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>${(item.price * item.quantity).toFixed(2)}</div>
                            </div>
                          ))}
                        </div>

                        {/* Shipping */}
                        <h4 style={styles.detailSection}>Shipping Address</h4>
                        <div style={styles.addrBox}>
                          <div>{order.shippingAddress.street}</div>
                          <div>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}</div>
                          <div>{order.shippingAddress.country}</div>
                        </div>

                        {/* Price breakdown */}
                        <h4 style={styles.detailSection}>Price Summary</h4>
                        <div style={styles.priceBreakdown}>
                          {[['Items', `$${order.itemsPrice.toFixed(2)}`], ['Shipping', order.shippingPrice === 0 ? 'FREE' : `$${order.shippingPrice.toFixed(2)}`], ['Tax', `$${order.taxPrice.toFixed(2)}`]].map(([k, v]) => (
                            <div key={k} style={styles.priceRow}><span style={{ color: '#64748b' }}>{k}</span><span style={{ color: v === 'FREE' ? '#10b981' : '#0f172a' }}>{v}</span></div>
                          ))}
                          <div style={{ ...styles.priceRow, fontWeight: 800, fontSize: '1.05rem', borderTop: '1.5px solid #f1f5f9', paddingTop: 8, marginTop: 4 }}>
                            <span>Total</span><span>${order.totalPrice.toFixed(2)}</span>
                          </div>
                        </div>

                        {order.trackingNumber && (
                          <div style={styles.tracking}>
                            <Truck size={14} /> Tracking: <strong>{order.trackingNumber}</strong>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Stats sidebar */}
            <div style={styles.statsSidebar}>
              <div style={styles.statsCard}>
                <h3 style={styles.statsTitle}>Order Stats</h3>
                <div style={styles.stat}>
                  <div style={styles.statNum}>{orders.length}</div>
                  <div style={styles.statLabel}>Total Orders</div>
                </div>
                <div style={styles.stat}>
                  <div style={styles.statNum}>${orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.totalPrice, 0).toFixed(2)}</div>
                  <div style={styles.statLabel}>Total Spent</div>
                </div>
                <div style={styles.statGrid}>
                  {Object.entries(STATUS_MAP).map(([key, val]) => {
                    const count = orders.filter(o => o.status === key).length;
                    if (count === 0) return null;
                    return (
                      <div key={key} style={{ ...styles.miniStat, background: val.bg }}>
                        <span style={{ color: val.color, fontWeight: 700 }}>{count}</span>
                        <span style={{ color: val.color, fontSize: '0.7rem' }}>{val.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { padding: '40px 0 80px' },
  container: { maxWidth: 1100, margin: '0 auto', padding: '0 20px' },
  title: { fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', marginBottom: 32 },
  layout: { display: 'grid', gridTemplateColumns: '1fr 260px', gap: 28, alignItems: 'start' },
  list: { display: 'flex', flexDirection: 'column', gap: 14 },
  orderCard: { background: '#fff', borderRadius: 16, padding: '20px', transition: 'all 0.2s' },
  orderHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  orderLeft: {},
  orderId: { fontWeight: 700, color: '#0f172a', fontSize: '0.95rem' },
  orderDate: { fontSize: '0.8rem', color: '#94a3b8', marginTop: 2 },
  statusBadge: { display: 'flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 999, fontSize: '0.75rem', fontWeight: 600 },
  orderTotal: { fontWeight: 800, fontSize: '1.05rem', color: '#0f172a' },
  itemsPreview: { display: 'flex', gap: 8 },
  previewImg: { width: 44, height: 44, objectFit: 'cover', borderRadius: 8, background: '#f8fafc' },
  moreItems: { width: 44, height: 44, background: '#f1f5f9', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, color: '#64748b' },
  orderDetail: {},
  detailSection: { fontSize: '0.8rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10, marginTop: 0 },
  detailItems: { display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 },
  detailItem: { display: 'flex', alignItems: 'center', gap: 10 },
  detailImg: { width: 48, height: 48, objectFit: 'cover', borderRadius: 8, background: '#f8fafc', flexShrink: 0 },
  addrBox: { background: '#f8fafc', borderRadius: 10, padding: '12px 14px', fontSize: '0.875rem', color: '#475569', lineHeight: 1.6, marginBottom: 20 },
  priceBreakdown: { background: '#f8fafc', borderRadius: 10, padding: '12px 14px', marginBottom: 16 },
  priceRow: { display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: 6 },
  tracking: { display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(59,130,246,0.08)', color: '#3b82f6', padding: '8px 12px', borderRadius: 8, fontSize: '0.8rem' },
  statsSidebar: { position: 'sticky', top: 84 },
  statsCard: { background: '#fff', border: '1.5px solid #e2e8f0', borderRadius: 16, padding: '24px' },
  statsTitle: { fontSize: '0.9rem', fontWeight: 700, color: '#0f172a', marginBottom: 20 },
  stat: { textAlign: 'center', padding: '16px 0', borderBottom: '1px solid #f1f5f9' },
  statNum: { fontSize: '1.8rem', fontWeight: 900, color: '#6366f1' },
  statLabel: { fontSize: '0.8rem', color: '#94a3b8', marginTop: 2 },
  statGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 16 },
  miniStat: { borderRadius: 8, padding: '8px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 },
};
