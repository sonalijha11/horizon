import { useState } from 'react';
import { submitContact } from '../services/monitoring';

const ContactUs = () => {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await submitContact(form);
      setStatus('success');
      setForm({ name: '', email: '', message: '' });
    } catch {
      setStatus('error');
    } finally {
      setLoading(false);
    }
  };

  const contactInfo = [
    { icon: '📍', label: 'Headquarters', value: 'Chhattisgarh, India' },
    { icon: '📧', label: 'Email', value: 'support@prithvinet.gov.in' },
    { icon: '📞', label: 'Helpline', value: '1800-ENV-INDIA' },
    { icon: '🕐', label: 'Support Hours', value: 'Mon–Sat, 9am–6pm IST' },
  ];

  return (
    <div style={{ background: 'var(--gradient-hero)', minHeight: '100vh', padding: '80px 24px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 60 }}>
          <div style={{
            display: 'inline-block', background: 'rgba(14,165,233,0.1)',
            border: '1px solid rgba(14,165,233,0.3)', borderRadius: 20,
            padding: '6px 18px', marginBottom: 20, color: '#0ea5e9', fontSize: '0.85rem',
          }}>✉️ Get In Touch</div>
          <h1 className="section-title gradient-text" style={{ marginBottom: 12 }}>Contact Us</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', maxWidth: 540, margin: '0 auto' }}>
            Have questions about environmental data, compliance, or partnerships? Reach out to PrithviNet.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, alignItems: 'start' }}>
          {/* Form */}
          <div className="glass-card" style={{ padding: 36 }}>
            <h2 style={{ fontFamily: 'Poppins,sans-serif', fontWeight: 600, marginBottom: 24, color: '#1e293b' }}>Send a Message</h2>

            {status === 'success' && (
              <div style={{
                background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)',
                borderRadius: 10, padding: '12px 16px', marginBottom: 20,
                color: '#22c55e', fontSize: '0.9rem',
              }}>
                ✅ Message sent successfully! We'll respond within 24 hours.
              </div>
            )}
            {status === 'error' && (
              <div style={{
                background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
                borderRadius: 10, padding: '12px 16px', marginBottom: 20,
                color: '#ef4444', fontSize: '0.9rem',
              }}>
                ❌ Failed to send. Please try again.
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div>
                <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 6 }}>Full Name</label>
                <input
                  type="text" required placeholder="Your name"
                  value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 6 }}>Email Address</label>
                <input
                  type="email" required placeholder="you@example.com"
                  value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 6 }}>Message</label>
                <textarea
                  rows={5} required placeholder="Describe your query..."
                  value={form.message} onChange={e => setForm({ ...form, message: e.target.value })}
                  className="input-field" style={{ resize: 'vertical' }}
                />
              </div>
              <button type="submit" disabled={loading} className="btn btn-primary" style={{ padding: '12px', fontSize: '0.95rem' }}>
                {loading ? 'Sending...' : 'Send Message →'}
              </button>
            </form>
          </div>

          {/* Contact Info */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {contactInfo.map(({ icon, label, value }) => (
              <div key={label} className="glass-card" style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 12,
                  background: 'rgba(0,168,107,0.1)', border: '1px solid rgba(0,168,107,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
                }}>{icon}</div>
                <div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginBottom: 2 }}>{label}</p>
                  <p style={{ color: '#1e293b', fontWeight: 500 }}>{value}</p>
                </div>
              </div>
            ))}

            <div className="glass-card" style={{ padding: 24, marginTop: 4 }}>
              <h3 style={{ fontFamily: 'Poppins,sans-serif', fontWeight: 600, marginBottom: 12, color: '#1e293b' }}>Report Environmental Violation</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.7 }}>
                Witness illegal dumping, excessive emissions, or noise violations? Report it instantly through our platform
                and our compliance team will investigate within 48 hours.
              </p>
              <div style={{ marginTop: 12, padding: '10px 16px', background: 'rgba(239,68,68,0.08)', borderRadius: 8, border: '1px solid rgba(239,68,68,0.2)' }}>
                <p style={{ color: '#ef4444', fontSize: '0.85rem', fontWeight: 600 }}>🚨 Emergency Hotline: 1800-ENV-SOS</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .contact-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};

export default ContactUs;
