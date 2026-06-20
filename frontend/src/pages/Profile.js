import React, { useState } from 'react';
import { User, Mail, MapPin, Save, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    address: {
      street: user?.address?.street || '',
      city: user?.address?.city || '',
      state: user?.address?.state || '',
      zipCode: user?.address?.zipCode || '',
      country: user?.address?.country || '',
    }
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('address.')) {
      const field = name.split('.')[1];
      setForm(prev => ({ ...prev, address: { ...prev.address, [field]: value } }));
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await API.put('/auth/profile', form);
      updateUser(data.user);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const s = {
    page: { padding: '48px 0 80px' },
    container: { maxWidth: 720, margin: '0 auto', padding: '0 20px' },
    header: { marginBottom: 36 },
    title: { fontSize: '2rem', fontWeight: 800, marginBottom: 6, color: 'var(--text)' },
    subtitle: { color: 'var(--text-2)', fontSize: '0.95rem' },
    card: {
      background: 'var(--surface)', border: '1.5px solid var(--border)',
      borderRadius: 20, padding: 32, marginBottom: 24,
      boxShadow: 'var(--shadow-sm)'
    },
    sectionTitle: {
      display: 'flex', alignItems: 'center', gap: 10,
      fontWeight: 700, fontSize: '1rem', marginBottom: 24,
      color: 'var(--text)', paddingBottom: 16,
      borderBottom: '1px solid var(--border)'
    },
    grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 },
    avatar: {
      width: 80, height: 80, borderRadius: '50%',
      background: 'linear-gradient(135deg, var(--primary), var(--accent))',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: 'white', fontSize: '2rem', fontWeight: 800, marginBottom: 16
    },
    roleBadge: {
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '4px 12px', borderRadius: 999,
      background: user?.role === 'admin' ? 'rgba(99,102,241,0.1)' : 'rgba(16,185,129,0.1)',
      color: user?.role === 'admin' ? 'var(--primary)' : 'var(--success)',
      fontSize: '0.8rem', fontWeight: 700, textTransform: 'capitalize'
    }
  };

  return (
    <div style={s.page}>
      <div style={s.container}>
        <div style={s.header}>
          <h1 style={s.title}>My Profile</h1>
          <p style={s.subtitle}>Manage your account details and shipping address</p>
        </div>

        {/* Avatar & Info */}
        <div style={{ ...s.card, display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={s.avatar}>{user?.name?.charAt(0).toUpperCase()}</div>
          <div>
            <h2 style={{ fontWeight: 800, fontSize: '1.3rem', marginBottom: 4 }}>{user?.name}</h2>
            <p style={{ color: 'var(--text-2)', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Mail size={14} /> {user?.email}
            </p>
            <span style={s.roleBadge}>{user?.role}</span>
          </div>
        </div>

        {/* Edit Form */}
        <form onSubmit={handleSubmit}>
          <div style={s.card}>
            <div style={s.sectionTitle}>
              <User size={18} color="var(--primary)" />
              Personal Information
            </div>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-control" name="name" value={form.name} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input className="form-control" value={user?.email} disabled style={{ background: 'var(--surface-2)', color: 'var(--text-3)' }} />
              <small style={{ color: 'var(--text-3)', fontSize: '0.78rem' }}>Email cannot be changed</small>
            </div>
          </div>

          <div style={s.card}>
            <div style={s.sectionTitle}>
              <MapPin size={18} color="var(--primary)" />
              Shipping Address
            </div>
            <div className="form-group">
              <label className="form-label">Street Address</label>
              <input className="form-control" name="address.street" value={form.address.street} onChange={handleChange} placeholder="123 Main St" />
            </div>
            <div style={s.grid2}>
              <div className="form-group">
                <label className="form-label">City</label>
                <input className="form-control" name="address.city" value={form.address.city} onChange={handleChange} placeholder="New York" />
              </div>
              <div className="form-group">
                <label className="form-label">State</label>
                <input className="form-control" name="address.state" value={form.address.state} onChange={handleChange} placeholder="NY" />
              </div>
            </div>
            <div style={s.grid2}>
              <div className="form-group">
                <label className="form-label">ZIP Code</label>
                <input className="form-control" name="address.zipCode" value={form.address.zipCode} onChange={handleChange} placeholder="10001" />
              </div>
              <div className="form-group">
                <label className="form-label">Country</label>
                <input className="form-control" name="address.country" value={form.address.country} onChange={handleChange} placeholder="US" />
              </div>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            <Save size={18} />
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
