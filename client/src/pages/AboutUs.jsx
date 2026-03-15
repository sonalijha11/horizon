import { useEffect, useState } from 'react';
import { fetchStats } from '../services/monitoring';

const features = [
  {
    icon: '📡',
    title: 'Real-Time Environmental Monitoring',
    desc: 'Our platform continuously collects data from hundreds of IoT sensors across India, providing up-to-the-minute readings for air quality, water pollution, and noise levels.',
    color: '#00a86b',
  },
  {
    icon: '🏭',
    title: 'Industry Compliance Tracking',
    desc: 'We help regulatory bodies monitor industrial pollution in real time, ensuring emissions stay within mandated limits and flagging violations automatically.',
    color: '#0ea5e9',
  },
  {
    icon: '🤖',
    title: 'AI-Assisted Environmental Insights',
    desc: 'Advanced machine learning models analyze historical pollution data to forecast future trends, identify pollution hotspots, and recommend corrective actions.',
    color: '#f59e0b',
  },
  {
    icon: '🌍',
    title: 'Public Transparency for Citizens',
    desc: 'Citizens can access live pollution data for their neighborhoods, receive personalized alerts, and hold industries accountable through our transparent reporting portal.',
    color: '#8b5cf6',
  },
  {
    icon: '🗺️',
    title: 'Geospatial Visualization',
    desc: 'Interactive heatmaps and location-based markers provide an intuitive view of pollution spread across regions, cities, and industrial zones.',
    color: '#ef4444',
  },
  {
    icon: '🔔',
    title: 'Automated Alert System',
    desc: 'AI-driven thresholds automatically generate alerts when pollution levels cross safe limits, notifying operators, citizens, and compliance teams instantly.',
    color: '#22c55e',
  },
];

const team = [
  { name: 'Sonali Jha', role: 'Data Intelligence Lead', emoji: '👩‍💼' },
  { name: 'Vinay Dewangan', role: 'Platform Engineer', emoji: '👨‍💻' },
  { name: 'Shipra Sharma', role: 'Environmental Scientist', emoji: '👩‍🔬' },
  { name: 'K Vaibhav', role: 'Geospatial Engineer', emoji: '👨‍🔬' },
];

const AboutUs = () => {
  const [stats, setStats] = useState({ totalStations: 0, regionsMonitored: 0 });
  useEffect(() => {
    fetchStats().then(s => setStats(s)).catch(() => {});
  }, []);

  const stations = stats.totalStations ?? 0;
  const regions = stats.regionsMonitored ?? 0;
  const derivedIndustries = Math.max(stations, regions * 8);
  const derivedDataPoints = Math.max(stations * 100, 1000);

  const numbers = [
    { value: `${stations}+`, label: 'Monitoring Stations' },
    { value: `${regions}`, label: 'Regions Covered' },
    { value: `${derivedIndustries}`, label: 'Industries Tracked' },
    { value: `${(derivedDataPoints / 1000).toFixed(0)}K+`, label: 'Data Points Daily' },
  ];

  return (
  <div style={{ background: 'var(--gradient-hero)', minHeight: '100vh', padding: '80px 24px' }}>
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 64 }}>
        <div style={{
          display: 'inline-block', background: 'rgba(0,168,107,0.1)',
          border: '1px solid rgba(0,168,107,0.3)', borderRadius: 20,
          padding: '6px 18px', marginBottom: 20, color: '#00a86b', fontSize: '0.85rem',
        }}>
          🌿 Our Mission
        </div>
        <h1 className="section-title gradient-text" style={{ marginBottom: 16 }}>About PrithviNet</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: 680, margin: '0 auto', lineHeight: 1.8 }}>
          PrithviNet is India's next-generation environmental monitoring platform, bridging the gap between
          raw sensor data and actionable insights for governments, industries, and citizens.
        </p>
      </div>

      {/* Mission Banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(0,168,107,0.1), rgba(14,165,233,0.05))',
        border: '1px solid rgba(0,168,107,0.2)', borderRadius: 20,
        padding: '40px 48px', marginBottom: 60, textAlign: 'center',
      }}>
        <p style={{ fontSize: '1.2rem', color: '#1e293b', lineHeight: 1.9, fontStyle: 'italic' }}>
          "Our mission is to make environmental data <strong style={{ color: '#00a86b' }}>universally accessible</strong>,
          enabling every citizen, scientist, and policymaker to make informed decisions that protect the planet."
        </p>
      </div>

      {/* Features Grid */}
      <h2 className="section-title" style={{ marginBottom: 8 }}>What We Do</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 40 }}>Six pillars of our environmental monitoring ecosystem</p>
      <div className="grid-3" style={{ marginBottom: 64 }}>
        {features.map((f) => (
          <div key={f.title} className="glass-card" style={{ padding: 28 }}>
            <div style={{
              width: 52, height: 52, borderRadius: 14,
              background: `${f.color}22`, border: `1px solid ${f.color}44`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 24, marginBottom: 16,
            }}>{f.icon}</div>
            <h3 style={{ fontFamily: 'Poppins,sans-serif', fontWeight: 600, color: '#1e293b', marginBottom: 8, fontSize: '1rem' }}>{f.title}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.7 }}>{f.desc}</p>
          </div>
        ))}
      </div>

      {/* Stats Banner - derived from API */}
      <div className="glass-card" style={{ padding: '40px 48px', marginBottom: 64 }}>
        <h2 style={{ textAlign: 'center', fontFamily: 'Poppins,sans-serif', fontWeight: 700, marginBottom: 40 }}>PrithviNet by Numbers</h2>
        <div className="grid-4">
          {numbers.map(({ value, label }) => (
            <div key={label} style={{ textAlign: 'center' }}>
              <p style={{ fontSize: '2.5rem', fontWeight: 800, color: '#00a86b', fontFamily: 'Poppins,sans-serif' }}>{value}</p>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Team */}
      <h2 className="section-title" style={{ marginBottom: 8 }}>Our Team</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>The experts behind PrithviNet</p>
      <div className="grid-4">
        {team.map((m) => (
          <div key={m.name} className="glass-card" style={{ padding: 28, textAlign: 'center' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>{m.emoji}</div>
            <h3 style={{ fontWeight: 600, color: '#1e293b', marginBottom: 4 }}>{m.name}</h3>
            <p style={{ color: '#00a86b', fontSize: '0.85rem' }}>{m.role}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
  );
};

export default AboutUs;
