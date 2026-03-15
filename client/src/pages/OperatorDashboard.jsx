import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PollutionCard from '../components/PollutionCard';
import TrendChart from '../components/TrendChart';
import ComparisonChart from '../components/ComparisonChart';
import MapComponent from '../components/MapComponent';
import AlertPanel from '../components/AlertPanel';
import ForecastWidget from '../components/ForecastWidget';
import CompliancePanel from '../components/CompliancePanel';
import HeatmapComponent from '../components/HeatmapComponent';
import {
  fetchStats, fetchMapData, fetchStations, fetchDataAlerts, addStation,
  fetchAirTrend, fetchWaterTrend, fetchNoiseTrend,
  fetchCombinedTrend, fetchDistrictComparison,
} from '../services/monitoring';
import API from '../services/api';
import logoImg from '../assets/logo.png';

const sidebarItems = [
  { key: 'overview', icon: '📊', label: 'Monitor Dashboard' },
  { key: 'ai', icon: '🤖', label: 'AI Intelligence' },
  { key: 'stations', icon: '📡', label: 'Station Management' },
  { key: 'monitoring', icon: '🏭', label: 'Data Entry' },
  { key: 'alerts', icon: '🔔', label: 'System Alerts' },
  { key: 'messages', icon: '✉️', label: 'Citizen Reports' },
];

const OperatorDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [active, setActive] = useState('overview');
  const [stats, setStats] = useState({});
  const [alerts, setAlerts] = useState([]);
  const [stations, setStations] = useState([]);
  const [mapData, setMapData] = useState([]);
  const [mapFilter, setMapFilter] = useState('all');
  const [messages, setMessages] = useState([]);
  const [newStation, setNewStation] = useState({ name: '', district: '', type: 'air', lat: '', lng: '' });
  const [uploadForm, setUploadForm] = useState({ stationId: '', parameter: 'AQI', value: '', type: 'air' });
  const [toast, setToast] = useState('');

  // Trend data
  const [airTrend, setAirTrend] = useState([]);
  const [waterTrend, setWaterTrend] = useState([]);
  const [noiseTrend, setNoiseTrend] = useState([]);
  const [combinedTrend, setCombinedTrend] = useState([]);
  const [districtAir, setDistrictAir] = useState([]);
  const [districtWater, setDistrictWater] = useState([]);

  // Station filter modal state
  const [stationModal, setStationModal] = useState(null);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  useEffect(() => {
    fetchStats().then(setStats).catch(() => {});
    fetchDataAlerts().then(setAlerts).catch(() => {});
    fetchStations().then(setStations).catch(() => {});
    fetchMapData().then(setMapData).catch(() => {});
    fetchAirTrend()
      .then((data) => { if (process.env.NODE_ENV !== 'production') console.log('[OperatorDashboard] air trend received', Array.isArray(data) ? data.length : 0, 'points'); setAirTrend(Array.isArray(data) ? data : []); })
      .catch(() => setAirTrend([]));
    fetchWaterTrend()
      .then((data) => { if (process.env.NODE_ENV !== 'production') console.log('[OperatorDashboard] water trend received', Array.isArray(data) ? data.length : 0, 'points'); setWaterTrend(Array.isArray(data) ? data : []); })
      .catch(() => setWaterTrend([]));
    fetchNoiseTrend()
      .then((data) => { if (process.env.NODE_ENV !== 'production') console.log('[OperatorDashboard] noise trend received', Array.isArray(data) ? data.length : 0, 'points'); setNoiseTrend(Array.isArray(data) ? data : []); })
      .catch(() => setNoiseTrend([]));
    fetchCombinedTrend()
      .then((data) => { if (process.env.NODE_ENV !== 'production') console.log('[OperatorDashboard] combined trend received', Array.isArray(data) ? data.length : 0, 'points'); setCombinedTrend(Array.isArray(data) ? data : []); })
      .catch(() => setCombinedTrend([]));
    fetchDistrictComparison('air').then((data) => setDistrictAir(Array.isArray(data) ? data : [])).catch(() => setDistrictAir([]));
    fetchDistrictComparison('water').then((data) => setDistrictWater(Array.isArray(data) ? data : [])).catch(() => setDistrictWater([]));
    API.get('/contact').then(r => setMessages(r.data)).catch(() => {});
  }, []);

  const handleAddStation = async (e) => {
    e.preventDefault();
    try {
      await addStation({ name: newStation.name, district: newStation.district, type: newStation.type, location: { lat: +newStation.lat, lng: +newStation.lng } });
      fetchStations().then(setStations);
      setNewStation({ name: '', district: '', type: 'air', lat: '', lng: '' });
      showToast('✅ Station registered successfully!');
    } catch { showToast('❌ Failed to register station'); }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    try {
      await API.post('/monitoring', { ...uploadForm, value: +uploadForm.value, timestamp: new Date() });
      setUploadForm({ stationId: '', parameter: 'AQI', value: '', type: 'air' });
      showToast('✅ Environmental reading recorded!');
    } catch { showToast('❌ Recording failed'); }
  };

  // Filter stations for the modal
  const filteredStations = stationModal
    ? stations.filter(s => s.type === stationModal).sort((a, b) => a.district?.localeCompare(b.district))
    : [];

  // Station Filter Modal
  const StationModal = () => {
    if (!stationModal) return null;
    const typeInfo = { air: { icon: '💨', label: 'Air Stations', color: '#008751' }, water: { icon: '💧', label: 'Water Stations', color: '#0056b3' }, noise: { icon: '🔊', label: 'Noise Stations', color: '#f59e0b' }};
    const info = typeInfo[stationModal];
    return (
      <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(2px)' }} onClick={() => setStationModal(null)}>
        <div style={{ background: '#fff', borderRadius: 8, padding: 32, width: '90%', maxWidth: 560, maxHeight: '70vh', overflow: 'auto', boxShadow: '0 10px 40px rgba(0,0,0,0.2)' }} onClick={e => e.stopPropagation()}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, borderBottom: '1px solid #eee', paddingBottom: 12 }}>
            <h3 style={{ fontFamily: 'Roboto,sans-serif', fontWeight: 700, fontSize: '1.2rem', color: '#212529' }}>{info.icon} {info.label} Directory</h3>
            <button onClick={() => setStationModal(null)} style={{ border: 'none', background: '#f8f9fa', borderRadius: 4, width: 32, height: 32, cursor: 'pointer', fontSize: 16 }}>✕</button>
          </div>
          {filteredStations.length === 0 ? (
            <p style={{ color: '#6c757d', textAlign: 'center', padding: 24 }}>No stations registered for this category.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {filteredStations.map(s => (
                <div key={s._id} style={{ padding: '14px 18px', background: '#f8f9fa', border: '1px solid #dee2e6', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <p style={{ fontWeight: 600, color: '#212529', fontSize: '0.95rem' }}>{s.name}</p>
                    <p style={{ color: '#6c757d', fontSize: '0.8rem' }}>District: {s.district} | Coordinates: {s.location?.lat?.toFixed(4)}, {s.location?.lng?.toFixed(4)}</p>
                  </div>
                  <span className="badge" style={{ background: `${info.color}15`, color: info.color, border: `1px solid ${info.color}30` }}>{stationModal}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  const getLatestAvg = (trend) => trend.length > 0 ? trend[trend.length - 1].avg : 0;
  
  // Derived trend % from last two months of real API data
  const calcTrend = (trend) => {
    if (trend.length < 2) return undefined;
    const current = trend[trend.length - 1].avg;
    const prev = trend[trend.length - 2].avg;
    return prev === 0 ? 0 : Number((((current - prev) / prev) * 100).toFixed(1));
  };

  const content = {
    overview: (
      <div>
        <div style={{ marginBottom: 32 }}>
          <h2 className="section-title" style={{ marginBottom: 4 }}>Central Monitoring Dashboard</h2>
          <p className="section-subtitle">Real-time environmental data acquisition from {stats.totalStations || 0} remote sensoring stations.</p>
        </div>

        {/* Section 1: Environmental Summary Cards */}
        <div className="dashboard-section">
          <h3 style={{ fontFamily: 'Roboto,sans-serif', fontWeight: 700, marginBottom: 16, color: '#343a40', fontSize: '1.1rem', borderBottom: '2px solid #008751', paddingBottom: 8, display: 'inline-block' }}>SECTION 1: ENVIRONMENTAL SUMMARY</h3>
          <div className="grid-3">
            <PollutionCard 
              title="Air Quality (PM2.5 Avg)"
              value={getLatestAvg(airTrend)}
              unit="µg/m³"
              icon="💨"
              statusLabel={getLatestAvg(airTrend) > 50 ? 'Moderate' : 'Safe'}
              statusColor={getLatestAvg(airTrend) > 50 ? '#f0ad4e' : '#5cb85c'}
              trend={calcTrend(airTrend)}
            />
            <PollutionCard 
              title="Water Quality (pH Avg)"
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
              title="Noise Pollution (Avg)"
              value={getLatestAvg(noiseTrend)}
              unit="dB"
              icon="🔊"
              statusLabel={getLatestAvg(noiseTrend) > 70 ? 'Elevated' : 'Normal'}
              statusColor={getLatestAvg(noiseTrend) > 70 ? '#f0ad4e' : '#5cb85c'}
              trend={calcTrend(noiseTrend)}
            />
          </div>
        </div>

        {/* Section 2: Monthly Trend Analysis Charts */}
        <div className="dashboard-section">
          <h3 style={{ fontFamily: 'Roboto,sans-serif', fontWeight: 700, marginBottom: 16, color: '#343a40', fontSize: '1.1rem', borderBottom: '2px solid #0056b3', paddingBottom: 8, display: 'inline-block' }}>SECTION 2: MONTHLY TREND ANALYSIS</h3>
          <div className="grid-2">
            <TrendChart 
              title="Air Pollution Trend (PM2.5)" 
              type="area" 
              data={airTrend.map(d => ({ name: d.month, air: d.avg }))} 
              dataKeys={['air']} 
            />
            <TrendChart 
              title="Water Metrics (pH & DO)" 
              type="area" 
              data={waterTrend.map(d => ({ name: d.month, pH: d.avg, DO: d.doAvg }))} 
              dataKeys={['pH', 'DO']} 
            />
          </div>
          <div className="grid-2" style={{ marginTop: 20 }}>
            <TrendChart 
              title="Noise Level Trend (dB)" 
              type="line" 
              data={noiseTrend.map(d => ({ name: d.month, noise: d.avg }))} 
              dataKeys={['noise']} 
            />
            <TrendChart 
              title="Composite Environmental Trend" 
              type="line" 
              data={combinedTrend} 
              dataKeys={['air', 'water', 'do', 'noise']} 
            />
          </div>
        </div>

        {/* Section 3: Pollution Comparison Charts */}
        <div className="dashboard-section">
          <h3 style={{ fontFamily: 'Roboto,sans-serif', fontWeight: 700, marginBottom: 16, color: '#343a40', fontSize: '1.1rem', borderBottom: '2px solid #f59e0b', paddingBottom: 8, display: 'inline-block' }}>SECTION 3: REGIONAL COMPARISONS</h3>
          <div className="grid-2">
            <ComparisonChart 
              title="District Air Pollution Comparison" 
              data={districtAir.map(d => ({ name: d.district, AQI: d.avg }))} 
              dataKeys={['AQI']} 
            />
            <ComparisonChart 
              title="District Water Pollution Comparison (pH)" 
              data={districtWater.map(d => ({ name: d.district, 'pH Level': d.avg }))} 
              dataKeys={['pH Level']} 
            />
          </div>
        </div>
        
        {/* Section 4: Interactive Map */}
        <div className="dashboard-section" style={{ marginBottom: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 16 }}>
            <h3 style={{ fontFamily: 'Roboto,sans-serif', fontWeight: 700, margin: 0, color: '#343a40', fontSize: '1.1rem', borderBottom: '2px solid #d9534f', paddingBottom: 8, display: 'inline-block' }}>SECTION 4: GEOSPATIAL ANALYSIS</h3>
            <div style={{ display: 'flex', gap: 8 }}>
              {['all','air','water','noise'].map(f => (
                <button key={f} onClick={() => setMapFilter(f)} className={`btn ${mapFilter === f ? 'btn-primary' : 'btn-outline'}`} style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                  {{all:'All Parameters', air:'Air', water:'Water', noise:'Noise'}[f]}
                </button>
              ))}
            </div>
          </div>
          <MapComponent data={mapData} filter={mapFilter} />
        </div>
      </div>
    ),

    stations: (
      <div>
        <h2 className="section-title">Station Management Directory</h2>
        <p className="section-subtitle">Manage and monitor remote environmental sensoring hardware.</p>
        
        <div style={{ display: 'flex', gap: 16, marginBottom: 32, flexWrap: 'wrap' }}>
          {[
            { type: 'air', icon: '💨', label: 'Air Quality Sensors', count: stats.airStations || 0, color: '#008751', bg: '#f2fcf6' },
            { type: 'water', icon: '💧', label: 'Water Quality Sensors', count: stats.waterStations || 0, color: '#0056b3', bg: '#f4f8fe' },
            { type: 'noise', icon: '🔊', label: 'Noise Sensors', count: stats.noiseStations || 0, color: '#f59e0b', bg: '#fffbf0' },
          ].map(cat => (
            <button key={cat.type} onClick={() => setStationModal(cat.type)} style={{
              flex: '1 1 200px', padding: '24px', borderRadius: 8,
              border: `1px solid ${cat.color}40`, background: cat.bg, cursor: 'pointer',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12,
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = `0 6px 16px ${cat.color}15`; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
            >
              <span style={{ fontSize: 36 }}>{cat.icon}</span>
              <span style={{ fontWeight: 800, fontSize: '1.8rem', color: cat.color }}>{cat.count}</span>
              <span style={{ fontWeight: 600, fontSize: '0.95rem', color: '#495057' }}>{cat.label}</span>
              <span style={{ fontSize: '0.75rem', color: '#6c757d', background: '#fff', padding: '4px 8px', borderRadius: 4, border: '1px solid #e0e0e0' }}>View Registry →</span>
            </button>
          ))}
        </div>

        <div className="glass-card" style={{ padding: 32 }}>
          <h3 style={{ fontFamily: 'Roboto,sans-serif', fontWeight: 700, marginBottom: 24, fontSize: '1.2rem', color: '#212529', borderBottom: '1px solid #e0e0e0', paddingBottom: 12 }}>Register New Sensor Station</h3>
          <form onSubmit={handleAddStation} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: '0.85rem', fontWeight: 600, color: '#495057' }}>Designation Name *</label>
              <input className="input-field" placeholder="e.g. STN-AIR-01" required value={newStation.name} onChange={e => setNewStation({...newStation, name: e.target.value})} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: '0.85rem', fontWeight: 600, color: '#495057' }}>Administrative District *</label>
              <input className="input-field" placeholder="e.g. Raipur" required value={newStation.district} onChange={e => setNewStation({...newStation, district: e.target.value})} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: '0.85rem', fontWeight: 600, color: '#495057' }}>Sensor Class *</label>
              <select className="input-field" value={newStation.type} onChange={e => setNewStation({...newStation, type: e.target.value})}>
                <option value="air">Air Quality (PM, AQI)</option>
                <option value="water">Water Quality (pH, DO)</option>
                <option value="noise">Noise Decibel (dB)</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: '0.85rem', fontWeight: 600, color: '#495057' }}>Latitude Coordinates *</label>
              <input className="input-field" placeholder="e.g. 21.2514" type="number" step="any" required value={newStation.lat} onChange={e => setNewStation({...newStation, lat: e.target.value})} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: '0.85rem', fontWeight: 600, color: '#495057' }}>Longitude Coordinates *</label>
              <input className="input-field" placeholder="e.g. 81.6296" type="number" step="any" required value={newStation.lng} onChange={e => setNewStation({...newStation, lng: e.target.value})} />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button type="submit" className="btn btn-primary" style={{ height: '44px', width: '100%', fontWeight: 700 }}>+ Register Hardware</button>
            </div>
          </form>
        </div>
      </div>
    ),

    monitoring: (
      <div>
        <h2 className="section-title">Manual Data Entry Interface</h2>
        <p className="section-subtitle">Override or append environmental sensor readings manually.</p>
        <div className="glass-card" style={{ padding: 40, maxWidth: 600 }}>
          <form onSubmit={handleUpload} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div>
              <label style={{ color: '#495057', fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: 8 }}>Target Sensor Station</label>
              <select className="input-field" required value={uploadForm.stationId} onChange={e => setUploadForm({...uploadForm, stationId: e.target.value})}>
                <option value="">Select established station...</option>
                {stations.map(s => <option key={s._id} value={s._id}>[{s.type.toUpperCase()}] {s.name} ({s.district})</option>)}
              </select>
            </div>
            <div className="grid-2">
              <div>
                <label style={{ color: '#495057', fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: 8 }}>Parameter Type</label>
                <select className="input-field" value={uploadForm.type} onChange={e => setUploadForm({...uploadForm, type: e.target.value})}>
                  <option value="air">Air</option>
                  <option value="water">Water</option>
                  <option value="noise">Noise</option>
                </select>
              </div>
              <div>
                <label style={{ color: '#495057', fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: 8 }}>Metric (e.g. PM2.5, pH)</label>
                <input className="input-field" placeholder="Parameter metric" required value={uploadForm.parameter} onChange={e => setUploadForm({...uploadForm, parameter: e.target.value})} />
              </div>
            </div>
            <div>
              <label style={{ color: '#495057', fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: 8 }}>Recorded Value</label>
              <input type="number" step="any" className="input-field" placeholder="Input numerical value" required value={uploadForm.value} onChange={e => setUploadForm({...uploadForm, value: e.target.value})} />
            </div>
            <div style={{ marginTop: 8, paddingTop: 20, borderTop: '1px solid #e0e0e0' }}>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px', fontSize: '1rem' }}>Submit Official Record</button>
            </div>
          </form>
        </div>
      </div>
    ),

    alerts: (
      <div>
        <h2 className="section-title">Automated System Alerts</h2>
        <p className="section-subtitle">
          Data-driven threshold breaches derived from live environmental inputs.
        </p>
        <div className="grid-3" style={{ marginBottom: 24 }}>
          {/* Using custom simplified info cards here for variety */}
          {[
            { level: 'Critical', count: alerts.filter(a => a.level === 'critical').length, color: '#d9534f' },
            { level: 'Warning', count: alerts.filter(a => a.level === 'high').length, color: '#f0ad4e' },
            { level: 'Advisory', count: alerts.filter(a => a.level === 'medium').length, color: '#f59e0b' },
          ].map(({ level, count, color }) => (
            <div key={level} style={{ background: '#fff', border: `1px solid ${color}40`, borderTop: `4px solid ${color}`, borderRadius: 6, padding: '20px', textAlign: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
              <p style={{ fontSize: '2.5rem', fontWeight: 800, color, lineHeight: 1, marginBottom: 8 }}>{count}</p>
              <p style={{ color: '#495057', fontSize: '0.9rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{level} ALERTS</p>
            </div>
          ))}
        </div>
        <AlertPanel alerts={alerts.slice(0, 50)} />
      </div>
    ),

    messages: (
      <div>
        <h2 className="section-title">Citizen Environmental Reports</h2>
        <p className="section-subtitle">Official complaints and observations submitted by public individuals.</p>
        
        {messages.length === 0 ? (
          <div className="glass-card" style={{ padding: 40, textAlign: 'center', color: '#6c757d' }}>No citizen reports recorded in registry.</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16 }}>
            {messages.map(m => (
              <div key={m._id} className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ background: '#f8f9fa', padding: '12px 20px', borderBottom: '1px solid #e0e0e0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ background: '#0056b3', color: '#fff', padding: '4px 8px', borderRadius: 4, fontSize: '0.75rem', fontWeight: 700 }}>REPORT ID: {m._id.slice(-6).toUpperCase()}</span>
                    <span style={{ color: '#495057', fontSize: '0.85rem', fontWeight: 600 }}>{m.name}</span>
                  </div>
                  <span style={{ color: '#6c757d', fontSize: '0.8rem' }}>{new Date(m.createdAt).toLocaleString()}</span>
                </div>
                <div style={{ padding: '20px' }}>
                  <p style={{ color: '#0056b3', fontSize: '0.85rem', marginBottom: 16, fontWeight: 500 }}>Contact: {m.email}</p>
                  <p style={{ color: '#212529', fontSize: '0.95rem', lineHeight: 1.6 }}>{m.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    ),

    ai: (
      <div>
        <div style={{ marginBottom: 32 }}>
          <h2 className="section-title" style={{ marginBottom: 4 }}>🤖 AI Environmental Intelligence</h2>
          <p className="section-subtitle">AI-powered forecasting, compliance analysis, and risk visualization powered by Google Gemini</p>
        </div>

        {/* AI Forecast */}
        <div className="dashboard-section">
          <h3 style={{ fontFamily: 'Roboto,sans-serif', fontWeight: 700, marginBottom: 16, color: '#343a40', fontSize: '1.1rem', borderBottom: '2px solid #0056b3', paddingBottom: 8, display: 'inline-block' }}>POLLUTION FORECASTING</h3>
          <ForecastWidget />
        </div>

        {/* Heatmap */}
        <div className="dashboard-section">
          <h3 style={{ fontFamily: 'Roboto,sans-serif', fontWeight: 700, marginBottom: 16, color: '#343a40', fontSize: '1.1rem', borderBottom: '2px solid #28a745', paddingBottom: 8, display: 'inline-block' }}>ENVIRONMENTAL HEATMAP</h3>
          <HeatmapComponent />
        </div>

        {/* Compliance */}
        <div className="dashboard-section" style={{ marginBottom: 0 }}>
          <h3 style={{ fontFamily: 'Roboto,sans-serif', fontWeight: 700, marginBottom: 16, color: '#343a40', fontSize: '1.1rem', borderBottom: '2px solid #dc3545', paddingBottom: 8, display: 'inline-block' }}>AI COMPLIANCE ASSISTANT</h3>
          <CompliancePanel />
        </div>
      </div>
    ),
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div style={{ padding: '0 20px 20px', borderBottom: '1px solid #e0e0e0', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <img src={logoImg} alt="PrithviNet" style={{ width: 40, height: 40, borderRadius: 6, objectFit: 'cover' }} />
            <div>
              <p style={{ fontFamily: 'Roboto,sans-serif', fontWeight: 900, color: '#1a3c34', fontSize: '1.05rem', letterSpacing: '-0.3px' }}>PRITHVI<span style={{color: '#198754'}}>NET</span></p>
              <p style={{ color: '#5a6c72', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.5px', textTransform: 'uppercase' }}>Dept. of Environment</p>
            </div>
          </div>
        </div>

        <div style={{ padding: '0 12px' }}>
          <p style={{ fontSize: '0.7rem', fontWeight: 700, color: '#a0aec0', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8, paddingLeft: 8 }}>Administration</p>
          {sidebarItems.map(item => (
            <button key={item.key} onClick={() => setActive(item.key)} style={{
              display: 'flex', alignItems: 'center', gap: 12, width: '100%',
              padding: '10px 16px', marginBottom: 4,
              background: active === item.key ? '#e6f3eb' : 'transparent',
              borderRadius: 6,
              border: 'none',
              color: active === item.key ? 'var(--primary-dark)' : '#495057',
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
              <p style={{ color: '#6c757d', fontSize: '0.75rem', fontWeight: 500 }}>System Operator ID: {user?.id?.slice(-4) || 'AUTH'}</p>
            </div>
          </div>
          <button onClick={() => { logout(); navigate('/'); }} className="btn btn-outline" style={{ width: '100%', padding: '8px', fontSize: '0.85rem' }}>Secure Logout</button>
        </div>
      </aside>

      <main className="main-content">
        <div className="container" style={{ maxWidth: 1400, margin: '0 auto' }}>
          {content[active]}
        </div>
      </main>

      <StationModal />
      {toast && (
        <div style={{
          position: 'fixed', bottom: 30, right: 30, zIndex: 9999,
          background: '#343a40', color: '#fff',
          borderRadius: 6, padding: '14px 24px', fontSize: '0.95rem',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)', fontWeight: 500,
          animation: 'fadeIn 0.3s ease',
        }}>{toast}</div>
      )}
    </div>
  );
};

export default OperatorDashboard;
