import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect } from 'react';

// ── Colored marker icons ────────────────────────────────────
const createIcon = (color) => new L.Icon({
  iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
});

const icons = {
  green: createIcon('green'),
  yellow: createIcon('yellow'),
  red: createIcon('red'),
  blue: createIcon('blue'),
  orange: createIcon('orange'),
  grey: createIcon('grey'),
};

// ── Severity logic ──────────────────────────────────────────
const getSeverity = (type, value) => {
  if (type === 'air') {
    if (value > 150) return { icon: icons.red,    label: 'Dangerous',       color: '#ef4444' };
    if (value > 50)  return { icon: icons.yellow,  label: 'Moderate',        color: '#f59e0b' };
    return                   { icon: icons.green,   label: 'Safe',            color: '#22c55e' };
  }
  if (type === 'water') {
    if (value < 6.5 || value > 8.5) return { icon: icons.red,    label: 'Unsafe pH',     color: '#ef4444' };
    return                           { icon: icons.blue,   label: 'Safe pH',       color: '#3b82f6' };
  }
  if (type === 'noise') {
    if (value > 85)  return { icon: icons.red,    label: 'Hazardous',       color: '#ef4444' };
    if (value > 70)  return { icon: icons.yellow,  label: 'Elevated',        color: '#f59e0b' };
    return                   { icon: icons.green,   label: 'Normal',          color: '#22c55e' };
  }
  return { icon: icons.grey, label: 'Unknown', color: '#94a3b8' };
};

// ── Legend data ─────────────────────────────────────────────
const legendItems = {
  air:   [{ color: '#22c55e', label: 'Safe (≤50)' },          { color: '#f59e0b', label: 'Moderate (50–150)' },    { color: '#ef4444', label: 'Dangerous (>150)' }],
  water: [{ color: '#3b82f6', label: 'Safe pH (6.5–8.5)' },   { color: '#ef4444', label: 'Unsafe pH (<6.5 or >8.5)' }],
  noise: [{ color: '#22c55e', label: 'Normal (≤70 dB)' },     { color: '#f59e0b', label: 'Elevated (70–85 dB)' },  { color: '#ef4444', label: 'Hazardous (>85 dB)' }],
};

const typeLabels = { air: '💨 Air Pollution', water: '💧 Water Pollution', noise: '🔊 Noise Pollution' };

// ── Map view updater ────────────────────────────────────────
const MapUpdater = ({ center }) => {
  const map = useMap();
  useEffect(() => { map.setView(center, map.getZoom()); }, [center, map]);
  return null;
};

// ── Legend Box component ────────────────────────────────────
const LegendBox = ({ filter }) => {
  const types = filter === 'all' ? ['air', 'water', 'noise'] : [filter];
  return (
    <div style={{
      position: 'absolute', bottom: 16, left: 16, zIndex: 1000,
      background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(8px)',
      borderRadius: 12, padding: '14px 18px', fontSize: '0.78rem',
      boxShadow: '0 2px 12px rgba(0,0,0,0.12)', minWidth: 180,
      border: '1px solid #e2e8f0',
    }}>
      <p style={{ fontWeight: 700, marginBottom: 8, fontSize: '0.82rem', color: '#1e293b' }}>Map Legend</p>
      {types.map(t => (
        <div key={t} style={{ marginBottom: 8 }}>
          <p style={{ fontWeight: 600, color: '#475569', marginBottom: 4 }}>{typeLabels[t]}</p>
          {legendItems[t].map(item => (
            <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: item.color, display: 'inline-block', flexShrink: 0 }} />
              <span style={{ color: '#334155' }}>{item.label}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};

// ── Main MapComponent ───────────────────────────────────────
const MapComponent = ({ data = [], filter = 'all' }) => {
  const center = [21.2787, 81.8661]; // Chhattisgarh, India
  const filteredData = data.filter(d => filter === 'all' || d.pollution_type === filter || d.type === filter);

  return (
    <div style={{ position: 'relative', height: 500, width: '100%', borderRadius: 16, overflow: 'hidden' }}>
      <MapContainer center={center} zoom={6} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        <MapUpdater center={center} />

        {filteredData.map((station, i) => {
          const type = station.pollution_type || station.type || 'air';
          const val  = station.pollution_value ?? station.value ?? 0;
          const sev  = getSeverity(type, val);

          return (
            <Marker
              key={`${station.station_name}-${type}-${i}`}
              position={[station.latitude, station.longitude]}
              icon={sev.icon}
            >
              <Popup>
                <div style={{ padding: '4px 0', minWidth: 180 }}>
                  <h3 style={{ margin: '0 0 6px', fontSize: '1rem', color: '#1e293b' }}>{station.station_name}</h3>
                  <p style={{ margin: '0 0 3px', fontSize: '0.85rem' }}><strong>District:</strong> {station.district}</p>
                  <p style={{ margin: '0 0 3px', fontSize: '0.85rem' }}><strong>Type:</strong> {typeLabels[type] || type}</p>
                  <p style={{ margin: '0 0 3px', fontSize: '0.85rem' }}>
                    <strong>Value:</strong>{' '}
                    <span style={{ fontWeight: 700, color: sev.color }}>{val} {station.unit || ''}</span>
                  </p>
                  {type === 'water' && station.do !== undefined && (
                    <p style={{ margin: '0 0 3px', fontSize: '0.85rem' }}>
                      <strong>DO:</strong> <span style={{ fontWeight: 700, color: station.do < 6 ? '#ef4444' : '#3b82f6' }}>{station.do} mg/L</span>
                    </p>
                  )}
                  <p style={{ margin: '0 0 3px', fontSize: '0.82rem' }}>
                    <strong>Status:</strong> <span style={{ color: sev.color, fontWeight: 600 }}>{sev.label}</span>
                  </p>
                  {station.demoSignal && (
                    <p style={{ margin: '4px 0 0', fontSize: '0.75rem', color: '#f97316', fontStyle: 'italic' }}>⚡ {station.demoSignal}</p>
                  )}
                  {station.observations > 1 && (
                    <p style={{ margin: '2px 0 0', fontSize: '0.72rem', color: '#64748b' }}>Aggregated from {station.observations} records</p>
                  )}
                  <p style={{ margin: '4px 0 0', fontSize: '0.72rem', color: '#94a3b8' }}>{new Date(station.timestamp).toLocaleString()}</p>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Legend overlay */}
      <LegendBox filter={filter} />
    </div>
  );
};

export default MapComponent;
