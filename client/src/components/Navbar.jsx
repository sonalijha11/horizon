import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import logoImg from '../assets/logo.png';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 1000,
      background: 'rgba(10,15,30,0.92)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(255,255,255,0.08)',
      padding: '0 24px',
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <img src={logoImg} alt="PrithviNet" style={{ width: 36, height: 36, borderRadius: 10, objectFit: 'cover' }} />
          <span style={{ fontFamily: 'Poppins,sans-serif', fontWeight: 700, fontSize: '1.1rem', color: '#f1f5f9' }}>
            Prithvi<span style={{ color: '#4ade80' }}>Net</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }} className="nav-desktop">
          {[
            { path: '/', label: 'Dashboard' },
            { path: '/about', label: 'About Us' },
            { path: '/contact', label: 'Contact Us' },
          ].map(({ path, label }) => (
            <Link key={path} to={path} style={{
              padding: '8px 16px', borderRadius: 8, textDecoration: 'none',
              color: isActive(path) ? '#00a86b' : '#94a3b8',
              background: isActive(path) ? 'rgba(0,168,107,0.1)' : 'transparent',
              fontWeight: 500, fontSize: '0.9rem',
              transition: 'all 0.2s',
              borderBottom: isActive(path) ? '2px solid #00a86b' : '2px solid transparent',
            }}>
              {label}
            </Link>
          ))}

          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 8 }}>
              <Link to={user.role === 'operator' ? '/operator' : '/citizen'} style={{
                padding: '8px 16px', borderRadius: 8, textDecoration: 'none',
                color: '#0ea5e9', fontWeight: 500, fontSize: '0.9rem',
              }}>
                {user.role === 'operator' ? '⚙️ Operator Panel' : '🌿 My Dashboard'}
              </Link>
              <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '7px 16px', fontSize: '0.85rem' }}>
                Logout
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary" style={{ marginLeft: 8, padding: '8px 20px' }}>
              Login
            </Link>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          style={{ display: 'none', background: 'none', border: 'none', color: '#f1f5f9', fontSize: 24, cursor: 'pointer' }}
          className="nav-mobile-btn"
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div style={{
          padding: '12px 24px 20px',
          display: 'flex', flexDirection: 'column', gap: 8,
          borderTop: '1px solid rgba(255,255,255,0.08)',
        }}>
          {[
            { path: '/', label: 'Dashboard' },
            { path: '/about', label: 'About Us' },
            { path: '/contact', label: 'Contact Us' },
          ].map(({ path, label }) => (
            <Link key={path} to={path} onClick={() => setMenuOpen(false)} style={{
              padding: '10px 16px', borderRadius: 8, textDecoration: 'none',
              color: '#94a3b8', fontWeight: 500,
            }}>{label}</Link>
          ))}
          {user ? (
            <>
              <Link to={user.role === 'operator' ? '/operator' : '/citizen'} onClick={() => setMenuOpen(false)} style={{ padding: '10px 16px', color: '#0ea5e9', textDecoration: 'none' }}>
                My Dashboard
              </Link>
              <button onClick={handleLogout} className="btn btn-outline">Logout</button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary" onClick={() => setMenuOpen(false)}>Login</Link>
          )}
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .nav-desktop { display: none !important; }
          .nav-mobile-btn { display: block !important; }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
