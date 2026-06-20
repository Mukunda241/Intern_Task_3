import React, { useState, useEffect } from 'react';
import { Package, ShoppingBag, Users, DollarSign, Plus, Edit, Trash2, CheckCircle, Clock, Truck, X, BarChart3 } from 'lucide-react';
import API from '../utils/api';
import toast from 'react-hot-toast';

const TABS = ['Dashboard', 'Products', 'Orders', 'Users'];
const CATEGORIES = ['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Toys', 'Beauty', 'Food', 'Other'];

export default function Admin() {
  const [tab, setTab] = useState('Dashboard');
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [productForm, setProductForm] = useState({ name: '', description: '', price: '', originalPrice: '', category: 'Electronics', brand: '', stock: '', images: '', featured: false });

  useEffect(() => {
    if (tab === 'Dashboard') loadStats();
    else if (tab === 'Products') loadProducts();
    else if (tab === 'Orders') loadOrders();
    else if (tab === 'Users') loadUsers();
  }, [tab]);

  const loadStats = async () => {
    try { const r = await API.get('/orders/stats'); setStats(r.data.stats); } catch (e) {}
  };
  const loadProducts = async () => {
    setLoading(true);
    try { const r = await API.get('/products?limit=100'); setProducts(r.data.products); } catch (e) {}
    setLoading(false);
  };
  const loadOrders = async () => {
    setLoading(true);
    try { const r = await API.get('/orders?limit=50'); setOrders(r.data.orders); } catch (e) {}
    setLoading(false);
  };
  const loadUsers = async () => {
    setLoading(true);
    try { const r = await API.get('/auth/users'); setUsers(r.data.users); } catch (e) {}
    setLoading(false);
  };

  const openNewProduct = () => {
    setEditProduct(null);
    setProductForm({ name: '', description: '', price: '', originalPrice: '', category: 'Electronics', brand: '', stock: '', images: '', featured: false });
    setShowProductForm(true);
  };

  const openEditProduct = (p) => {
    setEditProduct(p);
    setProductForm({ name: p.name, description: p.description, price: p.price, originalPrice: p.originalPrice || '', category: p.category, brand: p.brand || '', stock: p.stock, images: p.images?.join(', ') || '', featured: p.featured });
    setShowProductForm(true);
  };

  const handleProductSave = async (e) => {
    e.preventDefault();
    const payload = {
      ...productForm,
      price: parseFloat(productForm.price),
      originalPrice: parseFloat(productForm.originalPrice) || 0,
      stock: parseInt(productForm.stock),
      images: productForm.images ? productForm.images.split(',').map(s => s.trim()).filter(Boolean) : [],
    };
    try {
      if (editProduct) {
        await API.put(`/products/${editProduct._id}`, payload);
        toast.success('Product updated!');
      } else {
        await API.post('/products', payload);
        toast.success('Product created!');
      }
      setShowProductForm(false);
      loadProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving product');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try { await API.delete(`/products/${id}`); toast.success('Product deleted'); loadProducts(); }
    catch (err) { toast.error('Error deleting product'); }
  };

  const handleUpdateOrderStatus = async (orderId, status) => {
    try { await API.put(`/orders/${orderId}/status`, { status }); toast.success(`Order marked as ${status}`); loadOrders(); }
    catch (err) { toast.error('Error updating order'); }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try { await API.delete(`/auth/users/${id}`); toast.success('User deleted'); loadUsers(); }
    catch (err) { toast.error('Error deleting user'); }
  };

  const STATUS_COLORS = { pending: '#f59e0b', processing: '#6366f1', shipped: '#3b82f6', delivered: '#10b981', cancelled: '#ef4444' };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>Admin Panel</h1>
          <div style={styles.badge}>Admin</div>
        </div>

        {/* Tabs */}
        <div style={styles.tabs}>
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ ...styles.tab, background: tab === t ? '#6366f1' : 'transparent', color: tab === t ? '#fff' : '#64748b' }}>
              {t === 'Dashboard' && <BarChart3 size={15} />}
              {t === 'Products' && <Package size={15} />}
              {t === 'Orders' && <ShoppingBag size={15} />}
              {t === 'Users' && <Users size={15} />}
              {t}
            </button>
          ))}
        </div>

        {/* Dashboard */}
        {tab === 'Dashboard' && stats && (
          <div>
            <div style={styles.statsGrid}>
              {[
                { label: 'Total Orders', value: stats.totalOrders, icon: <ShoppingBag size={22} />, color: '#6366f1' },
                { label: 'Total Revenue', value: `$${stats.totalRevenue.toFixed(2)}`, icon: <DollarSign size={22} />, color: '#10b981' },
                { label: 'Total Products', value: products.length || '—', icon: <Package size={22} />, color: '#f59e0b' },
                { label: 'Users', value: users.length || '—', icon: <Users size={22} />, color: '#ec4899' },
              ].map(s => (
                <div key={s.label} style={styles.statCard}>
                  <div style={{ ...styles.statIcon, background: s.color + '18', color: s.color }}>{s.icon}</div>
                  <div style={styles.statValue}>{s.value}</div>
                  <div style={styles.statLabel}>{s.label}</div>
                </div>
              ))}
            </div>
            <h3 style={styles.sectionTitle}>Recent Orders</h3>
            <div style={styles.recentOrders}>
              {stats.recentOrders?.map(o => (
                <div key={o._id} style={styles.recentOrder}>
                  <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>#{o._id.slice(-6).toUpperCase()}</span>
                  <span style={{ color: '#64748b', fontSize: '0.8rem' }}>{o.user?.name || 'Unknown'}</span>
                  <span style={{ ...styles.statusPill, background: STATUS_COLORS[o.status] + '18', color: STATUS_COLORS[o.status] }}>{o.status}</span>
                  <span style={{ fontWeight: 700 }}>${o.totalPrice.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Products */}
        {tab === 'Products' && (
          <div>
            <div style={styles.tabHeader}>
              <span style={{ color: '#64748b', fontSize: '0.875rem' }}>{products.length} products</span>
              <button onClick={openNewProduct} style={styles.addBtn}><Plus size={16} /> Add Product</button>
            </div>
            {loading ? <div className="loading-center"><div className="spinner" /></div> : (
              <div style={styles.tableWrap}>
                <table style={styles.table}>
                  <thead>
                    <tr style={styles.thead}>
                      {['Image', 'Name', 'Category', 'Price', 'Stock', 'Featured', 'Actions'].map(h => (
                        <th key={h} style={styles.th}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {products.map(p => (
                      <tr key={p._id} style={styles.tr}>
                        <td style={styles.td}><img src={p.images?.[0] || 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=80'} alt={p.name} style={styles.tableImg} onError={e => { e.target.src = 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=80'; }} /></td>
                        <td style={{ ...styles.td, fontWeight: 600, maxWidth: 200 }}><div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</div></td>
                        <td style={styles.td}><span style={styles.catBadge}>{p.category}</span></td>
                        <td style={{ ...styles.td, fontWeight: 700 }}>${p.price.toFixed(2)}</td>
                        <td style={{ ...styles.td, color: p.stock === 0 ? '#ef4444' : p.stock <= 5 ? '#f59e0b' : '#10b981', fontWeight: 600 }}>{p.stock}</td>
                        <td style={styles.td}>{p.featured ? <CheckCircle size={16} color="#10b981" /> : <X size={16} color="#94a3b8" />}</td>
                        <td style={styles.td}>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button onClick={() => openEditProduct(p)} style={styles.editBtn}><Edit size={14} /></button>
                            <button onClick={() => handleDeleteProduct(p._id)} style={styles.delBtn}><Trash2 size={14} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Orders */}
        {tab === 'Orders' && (
          <div>
            <div style={styles.tabHeader}>
              <span style={{ color: '#64748b', fontSize: '0.875rem' }}>{orders.length} orders</span>
            </div>
            {loading ? <div className="loading-center"><div className="spinner" /></div> : (
              <div style={styles.tableWrap}>
                <table style={styles.table}>
                  <thead>
                    <tr style={styles.thead}>
                      {['Order ID', 'Customer', 'Date', 'Total', 'Status', 'Update Status'].map(h => <th key={h} style={styles.th}>{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map(o => (
                      <tr key={o._id} style={styles.tr}>
                        <td style={{ ...styles.td, fontWeight: 700, fontFamily: 'monospace' }}>#{o._id.slice(-8).toUpperCase()}</td>
                        <td style={styles.td}>{o.user?.name || 'N/A'}</td>
                        <td style={{ ...styles.td, color: '#64748b', fontSize: '0.85rem' }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                        <td style={{ ...styles.td, fontWeight: 700 }}>${o.totalPrice.toFixed(2)}</td>
                        <td style={styles.td}><span style={{ ...styles.statusPill, background: STATUS_COLORS[o.status] + '18', color: STATUS_COLORS[o.status] }}>{o.status}</span></td>
                        <td style={styles.td}>
                          <select value={o.status} onChange={e => handleUpdateOrderStatus(o._id, e.target.value)} style={styles.statusSelect}>
                            {['pending', 'processing', 'shipped', 'delivered', 'cancelled'].map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Users */}
        {tab === 'Users' && (
          <div>
            <div style={styles.tabHeader}>
              <span style={{ color: '#64748b', fontSize: '0.875rem' }}>{users.length} users</span>
            </div>
            {loading ? <div className="loading-center"><div className="spinner" /></div> : (
              <div style={styles.tableWrap}>
                <table style={styles.table}>
                  <thead>
                    <tr style={styles.thead}>
                      {['Name', 'Email', 'Role', 'Joined', 'Actions'].map(h => <th key={h} style={styles.th}>{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u._id} style={styles.tr}>
                        <td style={{ ...styles.td, fontWeight: 600 }}>{u.name}</td>
                        <td style={styles.td}>{u.email}</td>
                        <td style={styles.td}><span style={{ ...styles.statusPill, background: u.role === 'admin' ? 'rgba(99,102,241,0.1)' : 'rgba(16,185,129,0.1)', color: u.role === 'admin' ? '#6366f1' : '#10b981' }}>{u.role}</span></td>
                        <td style={{ ...styles.td, color: '#64748b', fontSize: '0.85rem' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                        <td style={styles.td}>
                          {u.role !== 'admin' && <button onClick={() => handleDeleteUser(u._id)} style={styles.delBtn}><Trash2 size={14} /></button>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Product Form Modal */}
      {showProductForm && (
        <div style={styles.modalOverlay} onClick={() => setShowProductForm(false)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{editProduct ? 'Edit Product' : 'Add New Product'}</h2>
              <button onClick={() => setShowProductForm(false)} style={styles.closeBtn}><X size={18} /></button>
            </div>
            <form onSubmit={handleProductSave} style={styles.modalForm}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Product Name *</label>
                  <input className="form-control" value={productForm.name} onChange={e => setProductForm(p => ({ ...p, name: e.target.value }))} required />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Brand</label>
                  <input className="form-control" value={productForm.brand} onChange={e => setProductForm(p => ({ ...p, brand: e.target.value }))} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Category *</label>
                  <select className="form-control" value={productForm.category} onChange={e => setProductForm(p => ({ ...p, category: e.target.value }))}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Stock *</label>
                  <input type="number" className="form-control" value={productForm.stock} onChange={e => setProductForm(p => ({ ...p, stock: e.target.value }))} required min="0" />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Price ($) *</label>
                  <input type="number" step="0.01" className="form-control" value={productForm.price} onChange={e => setProductForm(p => ({ ...p, price: e.target.value }))} required min="0" />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Original Price ($)</label>
                  <input type="number" step="0.01" className="form-control" value={productForm.originalPrice} onChange={e => setProductForm(p => ({ ...p, originalPrice: e.target.value }))} min="0" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea className="form-control" value={productForm.description} onChange={e => setProductForm(p => ({ ...p, description: e.target.value }))} required rows={3} style={{ resize: 'vertical' }} />
              </div>
              <div className="form-group">
                <label className="form-label">Image URLs (comma-separated)</label>
                <input className="form-control" value={productForm.images} onChange={e => setProductForm(p => ({ ...p, images: e.target.value }))} placeholder="https://..." />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginBottom: 16 }}>
                <input type="checkbox" checked={productForm.featured} onChange={e => setProductForm(p => ({ ...p, featured: e.target.checked }))} />
                <span style={{ fontWeight: 600, fontSize: '0.875rem', color: '#475569' }}>Featured product</span>
              </label>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" onClick={() => setShowProductForm(false)} style={styles.cancelBtn}>Cancel</button>
                <button type="submit" style={styles.saveBtn}>{editProduct ? 'Save Changes' : 'Create Product'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: { padding: '40px 0 80px' },
  container: { maxWidth: 1280, margin: '0 auto', padding: '0 20px' },
  header: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 },
  title: { fontSize: '1.8rem', fontWeight: 800, color: '#0f172a' },
  badge: { background: 'rgba(99,102,241,0.1)', color: '#6366f1', padding: '4px 12px', borderRadius: 999, fontSize: '0.8rem', fontWeight: 700 },
  tabs: { display: 'flex', gap: 4, background: '#f1f5f9', borderRadius: 12, padding: 4, marginBottom: 28, width: 'fit-content' },
  tab: { display: 'flex', alignItems: 'center', gap: 6, padding: '8px 18px', borderRadius: 8, border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem', transition: 'all 0.2s' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20, marginBottom: 36 },
  statCard: { background: '#fff', border: '1.5px solid #e2e8f0', borderRadius: 16, padding: '24px', textAlign: 'center' },
  statIcon: { width: 52, height: 52, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' },
  statValue: { fontSize: '1.8rem', fontWeight: 900, color: '#0f172a', marginBottom: 4 },
  statLabel: { fontSize: '0.8rem', color: '#94a3b8', fontWeight: 500 },
  sectionTitle: { fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginBottom: 14 },
  recentOrders: { background: '#fff', border: '1.5px solid #e2e8f0', borderRadius: 14, overflow: 'hidden' },
  recentOrder: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderBottom: '1px solid #f1f5f9' },
  statusPill: { padding: '3px 10px', borderRadius: 999, fontSize: '0.75rem', fontWeight: 600, textTransform: 'capitalize' },
  tabHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  addBtn: { display: 'flex', alignItems: 'center', gap: 6, background: '#6366f1', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer' },
  tableWrap: { background: '#fff', border: '1.5px solid #e2e8f0', borderRadius: 16, overflow: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: '#f8fafc' },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid #e2e8f0' },
  tr: { borderBottom: '1px solid #f1f5f9' },
  td: { padding: '12px 16px', fontSize: '0.875rem', color: '#0f172a' },
  tableImg: { width: 44, height: 44, objectFit: 'cover', borderRadius: 8, background: '#f8fafc' },
  catBadge: { background: 'rgba(99,102,241,0.1)', color: '#6366f1', padding: '3px 8px', borderRadius: 6, fontSize: '0.75rem', fontWeight: 600 },
  editBtn: { background: 'rgba(99,102,241,0.1)', color: '#6366f1', border: 'none', borderRadius: 6, padding: '6px 8px', cursor: 'pointer', display: 'flex' },
  delBtn: { background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: 'none', borderRadius: 6, padding: '6px 8px', cursor: 'pointer', display: 'flex' },
  statusSelect: { padding: '6px 10px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: '0.8rem', cursor: 'pointer', outline: 'none', background: '#fff', textTransform: 'capitalize' },
  modalOverlay: { position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, backdropFilter: 'blur(4px)' },
  modal: { background: '#fff', borderRadius: 24, padding: '32px', width: '100%', maxWidth: 600, maxHeight: '90vh', overflow: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  closeBtn: { background: '#f1f5f9', border: 'none', borderRadius: 8, padding: 6, cursor: 'pointer', display: 'flex', color: '#64748b' },
  modalForm: { display: 'flex', flexDirection: 'column', gap: 16 },
  cancelBtn: { flex: 1, padding: '11px', border: '1.5px solid #e2e8f0', borderRadius: 10, background: '#fff', color: '#475569', fontWeight: 600, cursor: 'pointer' },
  saveBtn: { flex: 2, padding: '11px', background: '#6366f1', border: 'none', borderRadius: 10, color: '#fff', fontWeight: 700, cursor: 'pointer' },
};
