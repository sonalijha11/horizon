import { useState, useEffect } from 'react';
import { fetchDistrictRisk, fetchMapData } from '../services/monitoring';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const RISK_COLORS = {
  High: '#dc3545',
  Medium: '#ffc107',
  Low: '#28a745',
};

const RISK_RADIUS = {
  High: 35,
  Medium: 25,
  Low: 18,
};

const Legend = () => {
  const map = useMap();
  useEffect(() => {
    const legend = L.control({ position: 'bottomright' });
    legend.onAdd = () => {
      const div = L.DomUtil.create('div', '');
      div.style.cssText = 'background:#fff;padding:10px 14px;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,0.15);font-size:12px;line-height:20px;';
      div.innerHTML = `
        <strong style="font-size:11px;display:block;margin-bottom:4px;">Pollution Risk</strong>
        <div><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:#dc3545;margin-right:6px;vertical-align:middle"></span>High</div>
        <div><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:#ffc107;margin-right:6px;vertical-align:middle"></span>Moderate</div>
        <div><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:#28a745;margin-right:6px;vertical-align:middle"></span>Low</div>
      `;
      return div;
    };
    legend.addTo(map);
    return () => legend.remove();
  }, [map]);
  return null;
};

const HeatmapComponent = () => {
  const [riskData, setRiskData] = useState([]);
  const [mapPoints, setMapPoints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetchDistrictRisk().catch(() => []),
      fetchMapData().catch(() => []),
    ]).then(([risk, points]) => {
      setRiskData(Array.isArray(risk) ? risk : []);
      setMapPoints(Array.isArray(points) ? points : []);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="glass-card" style={{ padding: 24, textAlign: 'center' }}>
        <div style={{ fontSize: 32, marginBottom: 12, animation: 'pulse-ring 1.5s infinite' }}>🗺️</div>
        <p style={{ color: '#6c757d' }}>Loading heatmap data...</p>
      </div>
    );
  }

  return (
    <div className="glass-card" style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <h3 className="card-title" style={{ margin: 0 }}>🗺️ Environmental Heatmap</h3>
          <p style={{ color: '#6c757d', fontSize: '0.8rem', margin: '4px 0 0' }}>District-wise pollution risk zones in Chhattisgarh</p>
        </div>
      </div>

      {/* Risk Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10, marginBottom: 16 }}>
        {riskData.map(d => {
          const color = RISK_COLORS[d.riskLevel] || '#6c757d';
          return (
            <div key={d.district} style={{
              padding: '12px 16px', borderRadius: 8, borderLeft: `4px solid ${color}`,
              background: `${color}11`,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#212529' }}>{d.district}</span>
                <span style={{
                  fontSize: '0.65rem', fontWeight: 700, padding: '2px 8px',
                  borderRadius: 10, background: color, color: '#fff',
                }}>
                  {d.riskLevel}
                </span>
              </div>
              <div style={{ fontSize: '0.72rem', color: '#6c757d', marginTop: 6 }}>
                AQI: {d.airAvg} · pH: {d.waterAvg} · Noise: {d.noiseAvg}dB
              </div>
            </div>
          );
        })}
      </div>

      {/* Map */}
      <div style={{ borderRadius: 10, overflow: 'hidden', border: '1px solid #dee2e6' }}>
        <MapContainer
          center={[21.7, 82.0]}
          zoom={7}
          scrollWheelZoom={true}
          style={{ height: 420, width: '100%' }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; OpenStreetMap'
          />
          <Legend />

          {/* District risk zones */}
          {riskData.map(d => (
            <CircleMarker
              key={`risk_${d.district}`}
              center={[d.latitude, d.longitude]}
              radius={RISK_RADIUS[d.riskLevel] || 20}
              fillColor={RISK_COLORS[d.riskLevel] || '#6c757d'}
              fillOpacity={0.3}
              stroke={true}
              color={RISK_COLORS[d.riskLevel] || '#6c757d'}
              weight={2}
            >
              <Popup>
                <div style={{ minWidth: 180 }}>
                  <strong style={{ fontSize: '0.95rem' }}>{d.district}</strong>
                  <div style={{
                    margin: '6px 0', padding: '3px 10px', borderRadius: 10, display: 'inline-block',
                    background: RISK_COLORS[d.riskLevel], color: '#fff', fontSize: '0.7rem', fontWeight: 700,
                  }}>
                    {d.riskLevel} RISK
                  </div>
                  <div style={{ fontSize: '0.8rem', lineHeight: 1.6 }}>
                    <div>PM2.5 Avg: <strong>{d.airAvg} µg/m³</strong></div>
                    <div>Water pH: <strong>{d.waterAvg}</strong></div>
                    <div>Noise: <strong>{d.noiseAvg} dB</strong></div>
                    <div>Risk Score: <strong>{d.riskScore}/9</strong></div>
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          ))}

          {/* Individual station markers */}
          {mapPoints.slice(0, 50).map((p, i) => (
            <CircleMarker
              key={`point_${i}`}
              center={[p.latitude, p.longitude]}
              radius={5}
              fillColor={p.pollution_type === 'air' ? '#0056b3' : p.pollution_type === 'water' ? '#0ea5e9' : '#f59e0b'}
              fillOpacity={0.7}
              stroke={false}
            >
              <Popup>
                <div>
                  <strong>{p.station_name}</strong>
                  <div style={{ fontSize: '0.8rem' }}>{p.district} · {p.pollution_type}</div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{p.pollution_value} {p.unit || ''}</div>
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
};

export default HeatmapComponent;
