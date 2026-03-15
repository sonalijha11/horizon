import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PollutionCard from '../components/PollutionCard';
import TrendChart from '../components/TrendChart';
import MapComponent from '../components/MapComponent';
import AlertPanel from '../components/AlertPanel';
import NearMeMap from '../components/NearMeMap';
import logoImg from '../assets/logo.png';
import {
  fetchStats, fetchMapData, fetchDataAlerts,
  fetchAirTrend, fetchWaterTrend, fetchNoiseTrend,
} from '../services/monitoring';
import API from '../services/api';

const navItems = [
  { key: 'dashboard', icon: '📋', label: 'Environmental Status' },
  { key: 'nearme', icon: '📍', label: 'Pollution Near Me' },
  { key: 'alerts', icon: '📢', label: 'Public Advisories' },
  { key: 'complaint', icon: '📝', label: 'Submit Report' },
];

const CitizenDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [active, setActive] = useState('dashboard');
  const [stats, setStats] = useState({});
  const [alerts, setAlerts] = useState([]);
  const [mapData, setMapData] = useState([]);
  const [mapFilter, setMapFilter] = useState('all');
  const [complaint, setComplaint] = useState({ type: 'air', location: '', description: '', contact: '' });
  const [complaintStatus, setComplaintStatus] = useState(null);

  // Trend data
  const [airTrend, setAirTrend] = useState([]);
  const [waterTrend, setWaterTrend] = useState([]);
  const [noiseTrend, setNoiseTrend] = useState([]);

  useEffect(() => {
    fetchStats().then(setStats).catch(() => {});
    fetchDataAlerts().then(setAlerts).catch(() => {});
    fetchMapData().then(setMapData).catch(() => {});
    fetchAirTrend()
      .then((data) => { if (process.env.NODE_ENV !== 'production') console.log('[CitizenDashboard] air trend received', Array.isArray(data) ? data.length : 0); setAirTrend(Array.isArray(data) ? data : []); })
      .catch(() => setAirTrend([]));
    fetchWaterTrend()
      .then((data) => { if (process.env.NODE_ENV !== 'production') console.log('[CitizenDashboard] water trend received', Array.isArray(data) ? data.length : 0); setWaterTrend(Array.isArray(data) ? data : []); })
      .catch(() => setWaterTrend([]));
    fetchNoiseTrend()
      .then((data) => { if (process.env.NODE_ENV !== 'production') console.log('[CitizenDashboard] noise trend received', Array.isArray(data) ? data.length : 0); setNoiseTrend(Array.isArray(data) ? data : []); })
      .catch(() => setNoiseTrend([]));
  }, []);

  const handleComplaint = async (e) => {
    e.preventDefault();
    try {
      await API.post('/contact', {
        name: user.name,
        email: user.email,
        message: `[OFFICIAL REPORT - ${complaint.type.toUpperCase()}] Location: ${complaint.location} | Contact: ${complaint.contact} | Description: ${complaint.description}`,
      });
      setComplaintStatus('success');
      setComplaint({ type: 'air', location: '', description: '', contact: '' });
      setTimeout(() => setComplaintStatus(null), 5000);
    } catch { 
      setComplaintStatus('error'); 
      setTimeout(() => setComplaintStatus(null), 5000);
    }
  };

  const getLatestAvg = (trend) => trend.length > 0 ? trend[trend.length - 1].avg : 0;
  
  const calcTrend = (trend) => {
    if (trend.length < 2) return undefined;
    const current = trend[trend.length - 1].avg;
    const prev = trend[trend.length - 2].avg;
    return prev === 0 ? 0 : Number((((current - prev) / prev) * 100).toFixed(1));
  };

  const content = {
    dashboard: (
      <div>
        <div style={{ marginBottom: 32 }}>
          <h2 className="section-title" style={{ marginBottom: 4 }}>Public Access Portal</h2>
          <p className="section-subtitle">Welcome, {user?.name}. View verified environmental data provided by PrithviNet monitoring stations.</p>
        </div>

        {/* Section 1: Current Environmental Status */}
        <div className="dashboard-section">
          <h3 style={{ fontFamily: 'Roboto,sans-serif', fontWeight: 700, marginBottom: 16, color: '#343a40', fontSize: '1.1rem', borderBottom: '2px solid #008751', paddingBottom: 8, display: 'inline-block' }}>SECTION 1: CURRENT REGIONAL STATUS</h3>
          <div className="grid-3">
             <PollutionCard 
              title="Recent Air Quality (PM2.5 Avg)"
              value={getLatestAvg(airTrend)}
              unit="µg/m³"
              icon="💨"
              statusLabel={getLatestAvg(airTrend) > 50 ? 'Moderate' : 'Safe'}
              statusColor={getLatestAvg(airTrend) > 50 ? '#f0ad4e' : '#5cb85c'}
              trend={calcTrend(airTrend)}
            />
            <PollutionCard 
              title="Recent Water Quality (pH Avg)"
              value={getLatestAvg(waterTrend)}
              unit="pH"
              icon="💧"
              statusLabel={getLatestAvg(waterTrend) < 6.5 || getLatestAvg(waterTrend) > 8.5 ? 'Warning' : 'Normal'}
              statusColor={getLatestAvg(waterTrend) < 6.5 || getLatestAvg(waterTrend) > 8.5 ? '#d9534f' : '#0056b3'}
              trend={calcTrend(waterTrend)}
            />
             <PollutionCard 
              title="Dissolved Oxygen (Avg)"
              value={waterTrend.length > 0 ? waterTrend[waterTrend.length - 1].doAvg : 0}
              unit="mg/L"
              icon="🧪"
              statusLabel={(waterTrend.length > 0 ? waterTrend[waterTrend.length - 1].doAvg : 0) < 6 ? 'Low' : 'Normal'}
              statusColor={(waterTrend.length > 0 ? waterTrend[waterTrend.length - 1].doAvg : 0) < 4 ? '#d9534f' : ((waterTrend.length > 0 ? waterTrend[waterTrend.length - 1].doAvg : 0) < 6 ? '#f0ad4e' : '#0056b3')}
              trend={undefined} 
            />
             <PollutionCard 
              title="Recent Noise Levels (Avg)"
              value={getLatestAvg(noiseTrend)}
              unit="dB"
              icon="🔊"
              statusLabel={getLatestAvg(noiseTrend) > 70 ? 'Elevated' : 'Normal'}
              statusColor={getLatestAvg(noiseTrend) > 70 ? '#f0ad4e' : '#5cb85c'}
              trend={calcTrend(noiseTrend)}
            />
          </div>
        </div>

        {/* Section 2: Simplified Pollution Trend Charts */}
        <div className="dashboard-section">
          <h3 style={{ fontFamily: 'Roboto,sans-serif', fontWeight: 700, marginBottom: 16, color: '#343a40', fontSize: '1.1rem', borderBottom: '2px solid #0056b3', paddingBottom: 8, display: 'inline-block' }}>SECTION 2: DATA TRENDS</h3>
          <div className="grid-3">
            <TrendChart 
              title="Air Quality History" 
              type="area" 
              data={airTrend.map(d => ({ name: d.month, air: d.avg }))} 
              dataKeys={['air']} 
            />
            <TrendChart 
              title="Water History (pH & DO)" 
              type="line" 
              data={waterTrend.map(d => ({ name: d.month, pH: d.avg, DO: d.doAvg }))} 
              dataKeys={['pH', 'DO']} 
            />
            <TrendChart 
              title="Noise Level History" 
              type="area" 
              data={noiseTrend.map(d => ({ name: d.month, noise: d.avg }))} 
              dataKeys={['noise']} 
            />
          </div>
        </div>

      </div>
    ),

    nearme: (
      <div>
        <div style={{ marginBottom: 32 }}>
          <h2 className="section-title" style={{ marginBottom: 4 }}>Pollution Near Me</h2>
          <p className="section-subtitle">View real-time environmental conditions around your current location using live GPS data.</p>
        </div>
        <NearMeMap mapData={mapData} />
      </div>
    ),

    map: (
      <div>
        <h2 className="section-title">Expanded View: Pollution Map</h2>
        <p className="section-subtitle">Navigate through geospatial data collected from public sensor locations.</p>
        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          {['all','air','water','noise'].map(f => (
             <button key={f} onClick={() => setMapFilter(f)} className={`btn ${mapFilter === f ? 'btn-primary' : 'btn-outline'}`}>
              {{all:'Combined Layers', air:'Air Quality Layer', water:'Water Quality Layer', noise:'Noise Layer'}[f]}
            </button>
          ))}
        </div>
        <MapComponent data={mapData} filter={mapFilter} />

        <div className="grid-3" style={{ marginTop: 32 }}>
          {[['🟢 Safe Status', 'Measurements fall within established governmental guidelines for safety.'], 
            ['🟡 Moderate Status', 'Slightly elevated numbers. Sensitive groups should exercise standard precautions.'], 
            ['🔴 Hazardous Status', 'Measurements exceed safe limits. Avoid prolonged exposure in localized areas.']].map(([title, desc]) => (
            <div key={title} className="glass-card" style={{ padding: 20 }}>
              <p style={{ fontWeight: 700, marginBottom: 8, fontSize: '0.95rem', color: '#212529' }}>{title}</p>
              <p style={{ color: '#495057', fontSize: '0.85rem', lineHeight: 1.5 }}>{desc}</p>
            </div>
          ))}
        </div>
      </div>
    ),

    alerts: (
      <div>
        <h2 className="section-title">Public Advisories & Alerts</h2>
        <p className="section-subtitle">
          Official notifications triggered when regional pollution data exceeds statutory thresholds.
        </p>
        
        {alerts.length > 0 ? (
          <div style={{ padding: 24, background: '#fffcf5', borderLeft: '4px solid #f0ad4e', borderRadius: 4, marginBottom: 24, border: '1px solid #faebcc', borderLeftWidth: '4px' }}>
            <p style={{ margin: 0, fontWeight: 600, color: '#8a6d3b', fontSize: '0.95rem' }}>Attention: There are currently {alerts.filter(a => a.level === 'critical').length} severe warnings in the database. Please exercise caution if traveling near listed coordinates.</p>
          </div>
        ) : null}

        <AlertPanel alerts={alerts.slice(0, 30)} />
      </div>
    ),

    complaint: (
      <div>
        <h2 className="section-title">Submit Official Environmental Report</h2>
        <p className="section-subtitle">File an official claim regarding severe pollution violations or maintenance issues in your area.</p>
        <div className="glass-card" style={{ padding: 40, maxWidth: 650 }}>
          {complaintStatus === 'success' && (
            <div className="badge-success" style={{ display: 'block', padding: '16px', borderRadius: '4px', marginBottom: '24px', fontSize: '0.9rem' }}>
              <strong>✓ Report Received.</strong> A ticket has been generated and forwarded to the appropriate municipal department.
            </div>
          )}
          {complaintStatus === 'error' && (
            <div className="badge-danger" style={{ display: 'block', padding: '16px', borderRadius: '4px', marginBottom: '24px', fontSize: '0.9rem' }}>
              <strong>✕ Submission Failed.</strong> We were unable to record your report due to a system interruption. Please try again.
            </div>
          )}
          <form onSubmit={handleComplaint} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div>
              <label style={{ color: '#495057', fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: 8 }}>Categorization *</label>
              <select className="input-field" value={complaint.type} onChange={e => setComplaint({...complaint, type: e.target.value})}>
                <option value="air">Air Quality / Smoke Violation</option>
                <option value="water">Water Body Contamination / Dumping</option>
                <option value="noise">Noise Ordinance Violation</option>
                <option value="other">Other Environmental Issue</option>
              </select>
            </div>
            <div>
              <label style={{ color: '#495057', fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: 8 }}>Incident Location *</label>
              <input className="input-field" placeholder="Provide precise address or landmark" required value={complaint.location} onChange={e => setComplaint({...complaint, location: e.target.value})} />
            </div>
            <div>
              <label style={{ color: '#495057', fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: 8 }}>Contact Number (for verification)</label>
              <input className="input-field" placeholder="Optional but recommended" value={complaint.contact} onChange={e => setComplaint({...complaint, contact: e.target.value})} />
            </div>
            <div>
              <label style={{ color: '#495057', fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: 8 }}>Detailed Description *</label>
              <textarea rows={5} className="input-field" style={{ resize: 'vertical' }} required placeholder="Describe the severity, duration, and exact nature of the offense..." value={complaint.description} onChange={e => setComplaint({...complaint, description: e.target.value})} />
            </div>
            <div style={{ marginTop: 8, paddingTop: 24, borderTop: '1px solid #e0e0e0' }}>
              <button type="submit" className="btn btn-primary" style={{ padding: '12px 24px', fontSize: '1rem' }}>Submit Formal Report</button>
            </div>
          </form>
        </div>
      </div>
    ),
  };

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div style={{ padding: '0 20px 20px', borderBottom: '1px solid #e0e0e0', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <img src={logoImg} alt="PrithviNet" style={{ width: 40, height: 40, borderRadius: 6, objectFit: 'cover' }} />
            <div>
              <p style={{ fontFamily: 'Roboto,sans-serif', fontWeight: 900, color: '#1a3c34', fontSize: '1.05rem', letterSpacing: '-0.3px' }}>PRITHVI<span style={{color: '#0d6efd'}}>NET</span></p>
              <p style={{ color: '#5a6c72', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.5px', textTransform: 'uppercase' }}>Public Service</p>
            </div>
          </div>
        </div>

        <div style={{ padding: '0 12px' }}>
          <p style={{ fontSize: '0.7rem', fontWeight: 700, color: '#a0aec0', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8, paddingLeft: 8 }}>Navigation</p>
          {navItems.map(item => (
            <button key={item.key} onClick={() => setActive(item.key)} style={{
              display: 'flex', alignItems: 'center', gap: 12, width: '100%',
              padding: '10px 16px', marginBottom: 4,
              background: active === item.key ? '#e6f0ff' : 'transparent',
              borderRadius: 6,
              border: 'none',
              color: active === item.key ? 'var(--secondary-dark)' : '#495057',
              cursor: 'pointer', textAlign: 'left', fontSize: '0.9rem', fontWeight: active === item.key ? 700 : 500,
              transition: 'var(--transition)',
            }}>
              <span style={{ fontSize: 16, opacity: active === item.key ? 1 : 0.7 }}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>

        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '20px', borderTop: '1px solid #e0e0e0', background: '#f8f9fa' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#dee2e6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>👤</div>
            <div>
              <p style={{ color: '#212529', fontSize: '0.9rem', fontWeight: 700, lineHeight: 1.2 }}>{user?.name}</p>
              <p style={{ color: '#6c757d', fontSize: '0.75rem', fontWeight: 500 }}>Citizen Account</p>
            </div>
          </div>
          <button onClick={() => { logout(); navigate('/'); }} className="btn btn-outline" style={{ width: '100%', padding: '8px', fontSize: '0.85rem' }}>Sign Out</button>
        </div>
      </aside>

      <main className="main-content">
        <div className="container" style={{ maxWidth: 1400, margin: '0 auto' }}>
          {content[active]}
        </div>
      </main>
    </div>
  );
};

export default CitizenDashboard;
