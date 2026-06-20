import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, Mail, Phone, MapPin, Facebook, Twitter, Instagram } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={styles.footer}>
      <div style={styles.container}>
        <div style={styles.grid}>
          <div>
            <div style={styles.logo}>
              <div style={styles.logoIcon}><Zap size={16} /></div>
              <span style={styles.logoText}>ShopWave</span>
            </div>
            <p style={styles.desc}>Your one-stop destination for premium products. Quality, convenience, and value — delivered to your door.</p>
            <div style={styles.social}>
              <a href="#" style={styles.socialBtn}><Facebook size={16} /></a>
              <a href="#" style={styles.socialBtn}><Twitter size={16} /></a>
              <a href="#" style={styles.socialBtn}><Instagram size={16} /></a>
            </div>
          </div>

          <div>
            <h4 style={styles.colTitle}>Quick Links</h4>
            <div style={styles.links}>
              <Link to="/" style={styles.link}>Home</Link>
              <Link to="/products" style={styles.link}>Shop All</Link>
              <Link to="/products?featured=true" style={styles.link}>Featured</Link>
              <Link to="/orders" style={styles.link}>Track Order</Link>
            </div>
          </div>

          <div>
            <h4 style={styles.colTitle}>Categories</h4>
            <div style={styles.links}>
              {['Electronics', 'Clothing', 'Sports', 'Books', 'Home & Garden', 'Beauty'].map(cat => (
                <Link key={cat} to={`/products?category=${cat}`} style={styles.link}>{cat}</Link>
              ))}
            </div>
          </div>

          <div>
            <h4 style={styles.colTitle}>Contact Us</h4>
            <div style={styles.contacts}>
              <div style={styles.contactItem}><Mail size={14} /> support@shopwave.com</div>
              <div style={styles.contactItem}><Phone size={14} /> +1 (555) 123-4567</div>
              <div style={styles.contactItem}><MapPin size={14} /> 123 Commerce St, NY 10001</div>
            </div>
          </div>
        </div>

        <div style={styles.bottom}>
          <p style={styles.copyright}>© {new Date().getFullYear()} ShopWave. All rights reserved.</p>
          <div style={styles.bottomLinks}>
            <a href="#" style={styles.bottomLink}>Privacy Policy</a>
            <a href="#" style={styles.bottomLink}>Terms of Service</a>
            <a href="#" style={styles.bottomLink}>Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

const styles = {
  footer: { background: '#0f172a', color: '#94a3b8', marginTop: 80 },
  container: { maxWidth: 1280, margin: '0 auto', padding: '60px 20px 0' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 40, marginBottom: 48 },
  logo: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 },
  logoIcon: { width: 32, height: 32, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' },
  logoText: { fontWeight: 800, fontSize: '1.1rem', color: '#f8fafc', letterSpacing: '-0.02em' },
  desc: { fontSize: '0.875rem', lineHeight: 1.7, color: '#64748b', marginBottom: 20 },
  social: { display: 'flex', gap: 8 },
  socialBtn: { width: 36, height: 36, background: '#1e293b', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', transition: 'all 0.2s', textDecoration: 'none' },
  colTitle: { color: '#f8fafc', fontWeight: 700, marginBottom: 16, fontSize: '0.95rem' },
  links: { display: 'flex', flexDirection: 'column', gap: 10 },
  link: { color: '#64748b', fontSize: '0.875rem', textDecoration: 'none', transition: 'color 0.2s' },
  contacts: { display: 'flex', flexDirection: 'column', gap: 12 },
  contactItem: { display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.875rem', color: '#64748b' },
  bottom: { borderTop: '1px solid #1e293b', padding: '24px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 },
  copyright: { fontSize: '0.8rem', color: '#475569' },
  bottomLinks: { display: 'flex', gap: 20 },
  bottomLink: { fontSize: '0.8rem', color: '#475569', textDecoration: 'none' },
};
