import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Zap, Lock, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Welcome back!');
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role) => {
    if (role === 'admin') { setEmail('admin@shopwave.com'); setPassword('admin123'); }
    else { setEmail('john@example.com'); setPassword('user123'); }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.logo}><Zap size={20} /></div>
          <h1 style={styles.title}>Welcome back</h1>
          <p style={styles.subtitle}>Sign in to your ShopWave account</p>
        </div>

        {/* Demo accounts */}
        <div style={styles.demoBtns}>
          <button onClick={() => fillDemo('user')} style={styles.demoBtn}>Try as User</button>
          <button onClick={() => fillDemo('admin')} style={{ ...styles.demoBtn, background: 'rgba(99,102,241,0.08)', color: '#6366f1', borderColor: 'rgba(99,102,241,0.2)' }}>Try as Admin</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={styles.inputWrap}>
              <Mail size={16} style={styles.inputIcon} />
              <input type="email" className="form-control" style={{ paddingLeft: 38 }} placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={styles.inputWrap}>
              <Lock size={16} style={styles.inputIcon} />
              <input type={showPw ? 'text' : 'password'} className="form-control" style={{ paddingLeft: 38, paddingRight: 40 }} placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required />
              <button type="button" onClick={() => setShowPw(!showPw)} style={styles.eyeBtn}>
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} style={styles.submitBtn}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p style={styles.footer}>
          Don't have an account? <Link to="/register" style={styles.link}>Create one free</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '85vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', background: 'linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%)' },
  card: { width: '100%', maxWidth: 420, background: '#fff', border: '1px solid #e2e8f0', borderRadius: 24, padding: '40px 36px', boxShadow: '0 20px 50px rgba(0,0,0,0.08)' },
  header: { textAlign: 'center', marginBottom: 28 },
  logo: { width: 52, height: 52, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', margin: '0 auto 16px', boxShadow: '0 4px 14px rgba(99,102,241,0.35)' },
  title: { fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', marginBottom: 4 },
  subtitle: { color: '#94a3b8', fontSize: '0.875rem' },
  demoBtns: { display: 'flex', gap: 8, marginBottom: 24 },
  demoBtn: { flex: 1, padding: '8px', border: '1.5px solid #e2e8f0', borderRadius: 8, background: '#f8fafc', color: '#475569', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' },
  inputWrap: { position: 'relative' },
  inputIcon: { position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' },
  eyeBtn: { position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0, display: 'flex' },
  submitBtn: { width: '100%', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff', border: 'none', borderRadius: 12, padding: '13px', fontWeight: 700, fontSize: '1rem', cursor: 'pointer', boxShadow: '0 4px 14px rgba(99,102,241,0.35)', marginTop: 4 },
  footer: { textAlign: 'center', fontSize: '0.875rem', color: '#64748b', marginTop: 24 },
  link: { color: '#6366f1', fontWeight: 700 },
};
