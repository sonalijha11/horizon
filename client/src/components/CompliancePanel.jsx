import { useState } from 'react';
import { postComplianceCheck } from '../services/monitoring';

const RISK_COLORS = {
  High: { bg: '#f8d7da', border: '#dc3545', text: '#721c24', badge: '#dc3545' },
  Medium: { bg: '#fff3cd', border: '#ffc107', text: '#856404', badge: '#ffc107' },
  Low: { bg: '#d4edda', border: '#28a745', text: '#155724', badge: '#28a745' },
};

const CompliancePanel = () => {
  const [sensorData, setSensorData] = useState({ pm25: '', pm10: '', aqi: '', noise: '', ph: '', dissolved_oxygen: '' });
  const [industryData, setIndustryData] = useState({ pm25: '', pm10: '', aqi: '', noise: '', ph: '', dissolved_oxygen: '' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleCheck = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const sensor = {};
      const industry = {};
      Object.keys(sensorData).forEach(k => { if (sensorData[k] !== '') sensor[k] = parseFloat(sensorData[k]); });
      Object.keys(industryData).forEach(k => { if (industryData[k] !== '') industry[k] = parseFloat(industryData[k]); });
      const data = await postComplianceCheck({ sensorData: sensor, industryData: industry });
      setResult(data);
    } catch (err) {
      setError('Compliance check failed. Please try again.');
    }
    setLoading(false);
  };

  const fields = [
    { key: 'pm25', label: 'PM2.5 (µg/m³)', placeholder: 'e.g. 78' },
    { key: 'pm10', label: 'PM10 (µg/m³)', placeholder: 'e.g. 120' },
    { key: 'aqi', label: 'AQI', placeholder: 'e.g. 145' },
    { key: 'noise', label: 'Noise (dB)', placeholder: 'e.g. 82' },
    { key: 'ph', label: 'pH', placeholder: 'e.g. 7.2' },
    { key: 'dissolved_oxygen', label: 'DO (mg/L)', placeholder: 'e.g. 5.8' },
  ];

  const inputStyle = {
    width: '100%', padding: '8px 10px', border: '1px solid #dee2e6',
    borderRadius: 6, fontSize: '0.82rem', background: '#fff',
  };

  const riskStyle = result ? RISK_COLORS[result.risk_level] || RISK_COLORS.Low : null;

  return (
    <div className="glass-card" style={{ padding: 24 }}>
      <h3 className="card-title">🛡️ AI Compliance Assistant</h3>
      <p style={{ color: '#6c757d', fontSize: '0.8rem', marginBottom: 16 }}>Compare sensor data with industry reports to detect anomalies</p>

      <form onSubmit={handleCheck}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
          {/* Sensor Section */}
          <div>
            <p style={{ fontWeight: 700, fontSize: '0.85rem', color: '#212529', marginBottom: 12, borderBottom: '2px solid #0056b3', paddingBottom: 6, display: 'inline-block' }}>
              📡 Sensor Readings
            </p>
            <div style={{ display: 'grid', gap: 10 }}>
              {fields.map(f => (
                <div key={`sensor_${f.key}`}>
                  <label style={{ fontSize: '0.72rem', fontWeight: 600, color: '#495057', display: 'block', marginBottom: 2 }}>{f.label}</label>
                  <input
                    style={inputStyle}
                    type="number" step="any"
                    placeholder={f.placeholder}
                    value={sensorData[f.key]}
                    onChange={e => setSensorData({ ...sensorData, [f.key]: e.target.value })}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Industry Section */}
          <div>
            <p style={{ fontWeight: 700, fontSize: '0.85rem', color: '#212529', marginBottom: 12, borderBottom: '2px solid #f59e0b', paddingBottom: 6, display: 'inline-block' }}>
              🏭 Industry Reported
            </p>
            <div style={{ display: 'grid', gap: 10 }}>
              {fields.map(f => (
                <div key={`industry_${f.key}`}>
                  <label style={{ fontSize: '0.72rem', fontWeight: 600, color: '#495057', display: 'block', marginBottom: 2 }}>{f.label}</label>
                  <input
                    style={inputStyle}
                    type="number" step="any"
                    placeholder={f.placeholder}
                    value={industryData[f.key]}
                    onChange={e => setIndustryData({ ...industryData, [f.key]: e.target.value })}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px', fontSize: '0.95rem' }} disabled={loading}>
          {loading ? '🤖 Analyzing with AI...' : '🔍 Run Compliance Check'}
        </button>
      </form>

      {error && (
        <div style={{ marginTop: 16, padding: 14, background: '#f8d7da', borderRadius: 8, color: '#721c24', fontSize: '0.85rem' }}>
          {error}
        </div>
      )}

      {result && !loading && (
        <div style={{ marginTop: 20 }}>
          {/* Risk Badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <span style={{
              background: riskStyle.badge, color: '#fff', padding: '6px 18px',
              borderRadius: 20, fontSize: '0.85rem', fontWeight: 800, letterSpacing: '0.05em',
            }}>
              {result.risk_level} RISK
            </span>
            <span style={{ color: '#6c757d', fontSize: '0.82rem' }}>
              {result.issues?.length || 0} issue(s) detected
            </span>
          </div>

          {/* Issues */}
          {result.issues && result.issues.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              {result.issues.map((issue, i) => (
                <div key={i} style={{
                  padding: 14, marginBottom: 8, borderRadius: 8,
                  background: riskStyle.bg, borderLeft: `4px solid ${riskStyle.border}`,
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontWeight: 700, fontSize: '0.82rem', color: riskStyle.text }}>
                      {issue.type === 'mismatch' ? '⚠️' : issue.type === 'violation' ? '🚨' : '🔍'} {issue.parameter}
                    </span>
                    <span style={{
                      fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase',
                      padding: '2px 8px', borderRadius: 10, background: `${riskStyle.border}22`, color: riskStyle.text,
                    }}>
                      {issue.type}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.8rem', color: '#495057' }}>{issue.issue}</p>
                </div>
              ))}
            </div>
          )}

          {/* Recommendations */}
          {result.recommendations && result.recommendations.length > 0 && (
            <div style={{ background: '#e8f4fd', borderRadius: 8, padding: 14 }}>
              <p style={{ fontWeight: 700, color: '#0c5460', marginBottom: 6, fontSize: '0.82rem' }}>📋 Recommendations</p>
              <ul style={{ margin: 0, paddingLeft: 18 }}>
                {result.recommendations.map((rec, i) => (
                  <li key={i} style={{ fontSize: '0.8rem', color: '#0c5460', marginBottom: 4 }}>{rec}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Assessment */}
          {result.overall_assessment && (
            <p style={{ marginTop: 14, color: '#495057', fontSize: '0.8rem', fontStyle: 'italic', lineHeight: 1.5 }}>
              {result.overall_assessment}
            </p>
          )}

          {result.source === 'rule_based_engine' && (
            <p style={{ textAlign: 'center', color: '#999', fontSize: '0.7rem', marginTop: 8 }}>
              ⚠️ Using rule-based engine (Gemini API key not configured)
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default CompliancePanel;
