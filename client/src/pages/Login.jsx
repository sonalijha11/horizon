import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login as doLogin } from '../services/auth';
import { useAuth } from '../context/AuthContext';
import logoImg from '../assets/logo.png';

const Login = () => {
  const [role, setRole] = useState(null);
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const demoCredentials = {
    operator: { email: 'operator@prithvinet.com', password: 'Operator@123' },
    citizen:  { email: 'citizen@prithvinet.com',  password: 'Citizen@123' },
  };

  const handleRoleSelect = (r) => {
    setRole(r);
    setForm(demoCredentials[r]);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await doLogin(form.email, form.password);
      login(data.user);
      navigate(data.user.role === 'operator' ? '/operator' : '/citizen');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--gradient-hero)', padding: 24,
    }}>
      <div style={{ width: '100%', maxWidth: 460 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <img src={logoImg} alt="PrithviNet" style={{
            width: 64, height: 64, borderRadius: 16,
            objectFit: 'cover', margin: '0 auto 16px', display: 'block',
          }} />
          <h1 style={{ fontFamily: 'Poppins,sans-serif', fontSize: '1.6rem', fontWeight: 700, color: '#1e293b' }}>
            Welcome to <span style={{ color: 'var(--primary)' }}>PrithviNet</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>
            Sign in to access your environmental dashboard
          </p>
        </div>

        <div className="glass-card" style={{ padding: 36 }}>
          {!role ? (
            /* Role Selection */
            <div>
              <h2 style={{ fontFamily: 'Poppins,sans-serif', fontWeight: 600, textAlign: 'center', marginBottom: 8, color: '#1e293b' }}>
                Select Your Role
              </h2>
              <p style={{ color: 'var(--text-secondary)', textAlign: 'center', fontSize: '0.85rem', marginBottom: 28 }}>
                Choose how you'll be using PrithviNet
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  { key: 'operator', icon: '⚙️', title: 'Operator Login', desc: 'Monitoring management, data upload, station control, compliance tools', color: '#00a86b' },
                  { key: 'citizen', icon: '🌿', title: 'Citizen Login', desc: 'View pollution levels, receive alerts, submit environmental complaints', color: '#0ea5e9' },
                ].map(({ key, icon, title, desc, color }) => (
                  <button key={key} onClick={() => handleRoleSelect(key)} style={{
                    background: `${color}11`, border: `1.5px solid ${color}44`,
                    borderRadius: 14, padding: '20px 24px', cursor: 'pointer',
                    textAlign: 'left', transition: 'all 0.3s', color: '#1e293b',
                  }}
                    onMouseEnter={e => { e.currentTarget.style.background = `${color}22`; e.currentTarget.style.borderColor = color; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = `${color}11`; e.currentTarget.style.borderColor = `${color}44`; e.currentTarget.style.transform = 'translateY(0)'; }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span style={{ fontSize: 28 }}>{icon}</span>
                      <div>
                        <p style={{ fontWeight: 600, marginBottom: 4, color }}>{title}</p>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{desc}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Login Form */
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                <button onClick={() => setRole(null)} style={{
                  background: 'none', border: 'none', color: 'var(--text-secondary)',
                  cursor: 'pointer', fontSize: '1.1rem',
                }}>←</button>
                <h2 style={{ fontFamily: 'Poppins,sans-serif', fontWeight: 600, color: '#1e293b' }}>
                  {role === 'operator' ? '⚙️ Operator Login' : '🌿 Citizen Login'}
                </h2>
              </div>

              {error && (
                <div style={{
                  background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
                  borderRadius: 10, padding: '10px 14px', marginBottom: 16,
                  color: '#ef4444', fontSize: '0.85rem',
                }}>{error}</div>
              )}

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 6 }}>Email</label>
                  <input
                    type="email" required placeholder="Enter email"
                    value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 6 }}>Password</label>
                  <input
                    type="password" required placeholder="Enter password"
                    value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                    className="input-field"
                  />
                </div>

                {/* Demo hint */}
                <div style={{ background: 'rgba(0,168,107,0.08)', border: '1px solid rgba(0,168,107,0.2)', borderRadius: 8, padding: '10px 14px', fontSize: '0.8rem', color: '#00a86b' }}>
                  💡 Demo credentials pre-filled. Click Sign In to proceed.
                </div>

                <button type="submit" disabled={loading} className="btn btn-primary" style={{ padding: '12px', fontSize: '0.95rem' }}>
                  {loading ? 'Signing in...' : 'Sign In →'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
