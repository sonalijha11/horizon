import { useState, useEffect } from 'react';
import { fetchPollutionForecast } from '../services/monitoring';

const SEVERITY = {
  good: { bg: '#d4edda', border: '#28a745', text: '#155724', label: 'Good' },
  moderate: { bg: '#fff3cd', border: '#ffc107', text: '#856404', label: 'Moderate' },
  poor: { bg: '#f8d7da', border: '#dc3545', text: '#721c24', label: 'Poor' },
  hazardous: { bg: '#f5c6cb', border: '#dc3545', text: '#721c24', label: 'Hazardous' },
};

function getAqiSeverity(aqi) {
  if (aqi <= 50) return SEVERITY.good;
  if (aqi <= 100) return SEVERITY.moderate;
  if (aqi <= 200) return SEVERITY.poor;
  return SEVERITY.hazardous;
}

const ForecastWidget = () => {
  const [district, setDistrict] = useState('Raipur');
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const districts = ['Raipur', 'Bilaspur', 'Durg', 'Korba', 'Raigarh'];

  const loadForecast = async (d) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchPollutionForecast(d);
      setForecast(data);
    } catch (err) {
      setError('Failed to load forecast. Please try again.');
    }
    setLoading(false);
  };

  useEffect(() => { loadForecast(district); }, [district]);

  const cardStyle = (severity) => ({
    background: severity.bg,
    border: `2px solid ${severity.border}`,
    borderRadius: 10,
    padding: '20px',
    textAlign: 'center',
    position: 'relative',
    transition: 'transform 0.2s, box-shadow 0.2s',
  });

  return (
    <div className="glass-card" style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h3 className="card-title" style={{ margin: 0 }}>🔮 AI Pollution Forecast</h3>
          <p style={{ color: '#6c757d', fontSize: '0.8rem', margin: '4px 0 0' }}>Powered by Google Gemini AI</p>
        </div>
        <select
          value={district}
          onChange={(e) => { setDistrict(e.target.value); }}
          className="input-field"
          style={{ width: 'auto', padding: '8px 16px', fontSize: '0.85rem' }}
        >
          {districts.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: 40, color: '#6c757d' }}>
          <div style={{ fontSize: 32, marginBottom: 12, animation: 'pulse-ring 1.5s infinite' }}>🤖</div>
          <p>Analyzing environmental data...</p>
        </div>
      )}

      {error && (
        <div style={{ padding: 16, background: '#f8d7da', borderRadius: 8, color: '#721c24', marginBottom: 16 }}>
          {error}
        </div>
      )}

      {forecast && !loading && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 20 }}>
            {['24h', '48h', '72h'].map((period) => {
              const f = forecast.forecast?.[period];
              if (!f) return null;
              const severity = getAqiSeverity(f.AQI || 0);
              const unc = forecast.uncertainty?.[period];
              return (
                <div key={period} style={cardStyle(severity)}>
                  <div style={{
                    position: 'absolute', top: 8, right: 12,
                    background: severity.border, color: '#fff', padding: '2px 10px',
                    borderRadius: 12, fontSize: '0.7rem', fontWeight: 700,
                  }}>
                    {severity.label}
                  </div>
                  <p style={{ fontSize: '0.75rem', fontWeight: 700, color: severity.text, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {period === '24h' ? 'Next 24 Hours' : period === '48h' ? 'Next 48 Hours' : 'Next 72 Hours'}
                  </p>
                  <p style={{ fontSize: '2.2rem', fontWeight: 800, color: severity.text, margin: '8px 0 0' }}>
                    {f.AQI}
                  </p>
                  <p style={{ fontSize: '0.7rem', color: severity.text, opacity: 0.7 }}>AQI {unc ? unc.AQI : ''}</p>
                  <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, fontSize: '0.72rem', color: severity.text }}>
                    <span>PM2.5: {f.PM25} {unc ? unc.PM25 : ''}</span>
                    <span>pH: {f.pH} {unc ? unc.pH : ''}</span>
                    <span>Noise: {f.noise_dB}dB {unc ? unc.noise_dB : ''}</span>
                    <span>Conf: {(f.confidence * 100).toFixed(0)}%</span>
                  </div>
                </div>
              );
            })}
          </div>

          {forecast.analysis && (
            <div style={{ background: '#e8f4fd', border: '1px solid #bee5eb', borderRadius: 8, padding: 16 }}>
              <p style={{ fontWeight: 700, color: '#0c5460', marginBottom: 4, fontSize: '0.85rem' }}>📊 AI Analysis</p>
              <p style={{ color: '#0c5460', fontSize: '0.82rem', lineHeight: 1.6, margin: 0 }}>{forecast.analysis}</p>
            </div>
          )}

          {forecast.source === 'statistical_model' && (
            <p style={{ textAlign: 'center', color: '#999', fontSize: '0.7rem', marginTop: 8 }}>
              ⚠️ Using statistical model (Gemini API key not configured)
            </p>
          )}
        </>
      )}
    </div>
  );
};

export default ForecastWidget;
