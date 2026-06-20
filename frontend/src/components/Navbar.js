import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ShoppingCart, Search, User, Menu, X, Package, LogOut, Settings, ChevronDown, Zap } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [location]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?keyword=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    navigate('/');
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.container}>
        {/* Logo */}
        <Link to="/" style={styles.logo}>
          <div style={styles.logoIcon}><Zap size={18} /></div>
          <span style={styles.logoText}>ShopWave</span>
        </Link>

        {/* Search bar */}
        <form onSubmit={handleSearch} style={styles.searchForm} className="navbar-search-form">
          <div style={styles.searchWrapper}>
            <Search size={16} style={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={styles.searchInput}
            />
          </div>
        </form>

        {/* Desktop nav */}
        <div style={styles.navRight}>
          <div className="navbar-desktop-only" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Link to="/products" style={styles.navLink}>Shop</Link>

            {/* User menu */}
            {user ? (
              <div ref={dropdownRef} style={{ position: 'relative' }}>
                <button onClick={() => setDropdownOpen(!dropdownOpen)} style={styles.userBtn}>
                  <div style={styles.avatar}>{user.name[0].toUpperCase()}</div>
                  <span style={styles.userName}>{user.name.split(' ')[0]}</span>
                  <ChevronDown size={14} style={{ color: '#94a3b8', transition: 'transform 0.2s', transform: dropdownOpen ? 'rotate(180deg)' : 'none' }} />
                </button>
                {dropdownOpen && (
                  <div style={styles.dropdown}>
                    <div style={styles.dropdownHeader}>
                      <div style={styles.dropdownAvatar}>{user.name[0].toUpperCase()}</div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{user.name}</div>
                        <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{user.email}</div>
                        {user.role === 'admin' && <span style={styles.roleBadge}>Admin</span>}
                      </div>
                    </div>
                    <hr style={styles.dropdownDivider} />
                    <Link to="/profile" style={styles.dropdownItem} onClick={() => setDropdownOpen(false)}>
                      <User size={15} /> My Profile
                    </Link>
                    <Link to="/orders" style={styles.dropdownItem} onClick={() => setDropdownOpen(false)}>
                      <Package size={15} /> My Orders
                    </Link>
                    {user.role === 'admin' && (
                      <Link to="/admin" style={styles.dropdownItem} onClick={() => setDropdownOpen(false)}>
                        <Settings size={15} /> Admin Panel
                      </Link>
                    )}
                    <hr style={styles.dropdownDivider} />
                    <button onClick={handleLogout} style={{ ...styles.dropdownItem, color: '#ef4444', width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}>
                      <LogOut size={15} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', gap: 8 }}>
                <Link to="/login" style={styles.loginBtn}>Sign In</Link>
                <Link to="/register" style={styles.registerBtn}>Sign Up</Link>
              </div>
            )}
          </div>

          {/* Cart - always visible */}
          <Link to="/cart" style={styles.cartBtn}>
            <ShoppingCart size={20} />
            {cartCount > 0 && <span style={styles.cartBadge}>{cartCount > 99 ? '99+' : cartCount}</span>}
          </Link>

          {/* Mobile toggle */}
          <button onClick={() => setMobileOpen(!mobileOpen)} style={styles.mobileToggle} className="navbar-mobile-toggle">
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div style={styles.mobileMenu}>
          <form onSubmit={handleSearch} style={{ padding: '12px 16px', borderBottom: '1px solid #f1f5f9' }}>
            <div style={styles.searchWrapper}>
              <Search size={16} style={styles.searchIcon} />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={styles.searchInput}
              />
            </div>
          </form>
          <Link to="/products" style={styles.mobileLink}>Shop</Link>
          <Link to="/cart" style={styles.mobileLink}>Cart ({cartCount})</Link>
          {user ? (
            <>
              <Link to="/profile" style={styles.mobileLink}>My Profile</Link>
              <Link to="/orders" style={styles.mobileLink}>My Orders</Link>
              {user.role === 'admin' && <Link to="/admin" style={styles.mobileLink}>Admin Panel</Link>}
              <button onClick={handleLogout} style={{ ...styles.mobileLink, color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', width: '100%' }}>
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={styles.mobileLink}>Sign In</Link>
              <Link to="/register" style={styles.mobileLink}>Sign Up</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}

const styles = {
  nav: { background: '#fff', borderBottom: '1px solid #e2e8f0', position: 'sticky', top: 0, zIndex: 1000, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' },
  container: { maxWidth: 1280, margin: '0 auto', padding: '0 20px', display: 'flex', alignItems: 'center', gap: 16, height: 64 },
  logo: { display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none', flexShrink: 0 },
  logoIcon: { width: 34, height: 34, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' },
  logoText: { fontWeight: 800, fontSize: '1.25rem', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '-0.02em' },
  searchForm: { flex: 1, maxWidth: 500 },
  searchWrapper: { position: 'relative' },
  searchIcon: { position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' },
  searchInput: { width: '100%', padding: '9px 14px 9px 38px', border: '1.5px solid #e2e8f0', borderRadius: 999, fontSize: '0.875rem', outline: 'none', background: '#f8fafc', transition: 'all 0.2s' },
  navRight: { display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 },
  navLink: { color: '#475569', fontWeight: 500, fontSize: '0.875rem', padding: '6px 12px', borderRadius: 8, textDecoration: 'none', transition: 'all 0.2s' },
  cartBtn: { position: 'relative', color: '#475569', padding: 8, borderRadius: 10, display: 'flex', transition: 'all 0.2s', textDecoration: 'none' },
  cartBadge: { position: 'absolute', top: 2, right: 2, background: '#6366f1', color: '#fff', borderRadius: 999, fontSize: '0.65rem', fontWeight: 700, minWidth: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px', border: '2px solid #fff' },
  userBtn: { display: 'flex', alignItems: 'center', gap: 8, background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: 10, padding: '6px 12px', cursor: 'pointer', transition: 'all 0.2s' },
  avatar: { width: 28, height: 28, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', borderRadius: '50%', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem' },
  userName: { fontWeight: 600, fontSize: '0.875rem', color: '#0f172a' },
  dropdown: { position: 'absolute', right: 0, top: 'calc(100% + 8px)', background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, boxShadow: '0 10px 40px rgba(0,0,0,0.12)', minWidth: 220, overflow: 'hidden', zIndex: 100 },
  dropdownHeader: { padding: '16px', display: 'flex', alignItems: 'center', gap: 12, background: '#f8fafc' },
  dropdownAvatar: { width: 40, height: 40, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', borderRadius: '50%', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1.1rem', flexShrink: 0 },
  roleBadge: { background: 'rgba(99,102,241,0.1)', color: '#6366f1', fontSize: '0.65rem', fontWeight: 700, padding: '2px 8px', borderRadius: 999, display: 'inline-block', marginTop: 2 },
  dropdownDivider: { border: 'none', borderTop: '1px solid #f1f5f9', margin: '4px 0' },
  dropdownItem: { display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', color: '#475569', fontSize: '0.875rem', fontWeight: 500, textDecoration: 'none', transition: 'background 0.15s' },
  loginBtn: { padding: '7px 16px', border: '1.5px solid #e2e8f0', borderRadius: 8, color: '#475569', fontWeight: 600, fontSize: '0.875rem', textDecoration: 'none', transition: 'all 0.2s' },
  registerBtn: { padding: '7px 16px', background: '#6366f1', border: '1.5px solid #6366f1', borderRadius: 8, color: '#fff', fontWeight: 600, fontSize: '0.875rem', textDecoration: 'none', transition: 'all 0.2s' },
  mobileToggle: { background: 'none', border: 'none', color: '#475569', padding: 6, display: 'none', cursor: 'pointer' },
  mobileMenu: { borderTop: '1px solid #e2e8f0', background: '#fff' },
  mobileLink: { display: 'block', padding: '14px 20px', color: '#475569', fontWeight: 500, textDecoration: 'none', borderBottom: '1px solid #f1f5f9', fontSize: '0.95rem' },
};
