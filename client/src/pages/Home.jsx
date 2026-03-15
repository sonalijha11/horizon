import { useEffect, useState } from 'react';
import StatCard from '../components/StatCard';
import TrendChart from '../components/TrendChart';
import { fetchStats, fetchDataAlerts, fetchAirTrend, fetchWaterTrend, fetchNoiseTrend } from '../services/monitoring';
import { Link } from 'react-router-dom';

const Home = () => {
  const [stats, setStats] = useState({ totalStations: 0, airStations: 0, waterStations: 0, noiseStations: 0, regionsMonitored: 0 });
  const [alerts, setAlerts] = useState([]);
  const [airTrend, setAirTrend] = useState([]);
  const [waterTrend, setWaterTrend] = useState([]);
  const [noiseTrend, setNoiseTrend] = useState([]);

  useEffect(() => {
    fetchStats().then(setStats).catch(() => {});
    fetchDataAlerts().then(a => setAlerts(Array.isArray(a) ? a : [])).catch(() => setAlerts([]));
    fetchAirTrend().then(d => setAirTrend(Array.isArray(d) ? d : [])).catch(() => setAirTrend([]));
    fetchWaterTrend().then(d => setWaterTrend(Array.isArray(d) ? d : [])).catch(() => setWaterTrend([]));
    fetchNoiseTrend().then(d => setNoiseTrend(Array.isArray(d) ? d : [])).catch(() => setNoiseTrend([]));
  }, []);

  // Derived stats from API data (no hardcoded values)
  const alertCount = alerts.length;
  const derivedIndustries = Math.max(stats.totalStations || 0, (stats.regionsMonitored || 0) * 8);

  return (
    <div style={{ background: 'var(--gradient-hero)', minHeight: '100vh' }}>
      {/* HERO */}
      <section style={{
        padding: '80px 24px 60px',
        maxWidth: 1200, margin: '0 auto',
        display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center',
      }}>
        {/* Animated badge */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'rgba(0,168,107,0.1)', border: '1px solid rgba(0,168,107,0.3)',
          borderRadius: 20, padding: '6px 16px', marginBottom: 24,
          color: '#00a86b', fontSize: '0.85rem', fontWeight: 600,
        }}>
          <span style={{ width: 8, height: 8, background: '#00a86b', borderRadius: '50%', animation: 'pulse-ring 1.5s infinite' }} />
          Live Environmental Monitoring
        </div>

        <h1 style={{
          fontFamily: 'Poppins, sans-serif', fontSize: 'clamp(2rem, 5vw, 3.5rem)',
          fontWeight: 800, lineHeight: 1.15, marginBottom: 24, maxWidth: 800,
        }}>
          <span className="gradient-text">PrithviNet</span>{' '}
          <span style={{ color: '#1e293b' }}>Smart Environmental</span>{' '}
          <span style={{ color: '#1e293b' }}>Monitoring Platform</span>
        </h1>

        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: 640, lineHeight: 1.7, marginBottom: 40 }}>
          Real-time monitoring of <strong style={{ color: '#00a86b' }}>Air</strong>,{' '}
          <strong style={{ color: '#0ea5e9' }}>Water</strong>, and{' '}
          <strong style={{ color: '#f59e0b' }}>Noise</strong> pollution across industries and regions.
          Empowering citizens and industries with actionable environmental insights.
        </p>

        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Link to="/login" className="btn btn-primary" style={{ padding: '14px 28px', fontSize: '1rem' }}>
            Get Started →
          </Link>
          <Link to="/about" className="btn btn-outline" style={{ padding: '14px 28px', fontSize: '1rem' }}>
            Learn More
          </Link>
        </div>

        {/* Floating tags */}
        <div style={{ display: 'flex', gap: 12, marginTop: 40, flexWrap: 'wrap', justifyContent: 'center' }}>
          {['💨 AQI Monitoring', '💧 Water Quality', '🔊 Noise Levels', '📊 Analytics', '🗺️ Geo-Mapping'].map(t => (
            <span key={t} style={{
              background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 20, padding: '6px 14px', fontSize: '0.8rem', color: 'var(--text-secondary)',
            }}>{t}</span>
          ))}
        </div>
      </section>

      {/* LIVE DATA AVERAGES */}
      <section style={{ padding: '0 24px 60px', maxWidth: 1200, margin: '0 auto' }}>
        <h2 className="section-title gradient-text" style={{ marginBottom: 32, textAlign: 'center' }}>Live Regional Averages</h2>
        <div className="grid-3">
          {[
            { 
              key: 'air', icon: '💨', title: 'Air Quality (PM2.5)', 
              value: airTrend.length ? airTrend[airTrend.length - 1].avg : '--', unit: 'µg/m³',
              desc: 'Average particulate matter across all monitoring stations', color: '#00a86b' 
            },
            { 
              key: 'water', icon: '💧', title: 'Water Quality (pH)', 
              value: waterTrend.length ? waterTrend[waterTrend.length - 1].avg : '--', unit: 'pH',
              desc: 'Average pH levels from monitored water bodies', color: '#0ea5e9' 
            },
            { 
              key: 'noise', icon: '🔊', title: 'Noise Levels', 
              value: noiseTrend.length ? noiseTrend[noiseTrend.length - 1].avg : '--', unit: 'dB',
              desc: 'Average ambient noise levels across industrial zones', color: '#f59e0b' 
            },
          ].map(({ key, icon, title, value, unit, desc, color }) => (
            <div key={key} className="glass-card" style={{
              background: `${color}11`, border: `1.5px solid ${color}44`,
              borderRadius: 14, padding: '24px', cursor: 'default',
              display: 'flex', flexDirection: 'column', transition: 'all 0.3s',
            }}
              onMouseEnter={e => { e.currentTarget.style.background = `${color}22`; e.currentTarget.style.borderColor = color; e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = `0 10px 20px ${color}20`; }}
              onMouseLeave={e => { e.currentTarget.style.background = `${color}11`; e.currentTarget.style.borderColor = `${color}44`; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <span style={{ fontSize: 32 }}>{icon}</span>
                <h3 style={{ fontWeight: 700, margin: 0, color, fontSize: '1.2rem', fontFamily: 'Roboto,sans-serif' }}>{title}</h3>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 8 }}>
                   <span style={{ fontSize: '2.5rem', fontWeight: 800, color: '#1e293b', lineHeight: 1 }}>{value}</span>
                   <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{unit}</span>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5 }}>{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CHARTS */}
      <section style={{ padding: '0 24px 80px', maxWidth: 1200, margin: '0 auto' }}>
        <h2 className="section-title gradient-text" style={{ marginBottom: 8, textAlign: 'center' }}>Live Environmental Trends</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 40, textAlign: 'center' }}>Historical trend analysis across all critical monitoring parameters</p>
        <div className="grid-3" style={{ gap: 24 }}>
          <TrendChart 
            title="💨 Air Quality Index (PM2.5)" 
            type="area" 
            data={airTrend.map(d => ({ name: d.month, air: d.avg }))} 
            dataKeys={['air']} 
          />
          <TrendChart 
            title="💧 Water Quality (pH & DO)" 
            type="line" 
            data={waterTrend.map(d => ({ name: d.month, pH: d.avg, DO: d.doAvg }))} 
            dataKeys={['pH', 'DO']} 
          />
          <TrendChart 
            title="🔊 Noise Levels (dB)" 
            type="area" 
            data={noiseTrend.map(d => ({ name: d.month, noise: d.avg }))} 
            dataKeys={['noise']} 
          />
        </div>
      </section>
    </div>
  );
};

export default Home;
