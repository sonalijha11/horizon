import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default marker icon for Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const USER_ICON = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const TYPE_COLORS = { air: '#0056b3', water: '#0ea5e9', noise: '#f59e0b' };

function getSeverity(type, value) {
  if (type === 'air') {
    if (value > 100) return { level: 'Hazardous', color: '#dc3545', bg: '#f8d7da' };
    if (value > 50) return { level: 'Moderate', color: '#ffc107', bg: '#fff3cd' };
    return { level: 'Good', color: '#28a745', bg: '#d4edda' };
  }
  if (type === 'water') {
    if (value < 6.5 || value > 8.5) return { level: 'Unsafe', color: '#dc3545', bg: '#f8d7da' };
    if (value < 6.8 || value > 8.2) return { level: 'Moderate', color: '#ffc107', bg: '#fff3cd' };
    return { level: 'Normal', color: '#28a745', bg: '#d4edda' };
  }
  if (type === 'noise') {
    if (value > 75) return { level: 'Hazardous', color: '#dc3545', bg: '#f8d7da' };
    if (value > 55) return { level: 'Elevated', color: '#ffc107', bg: '#fff3cd' };
    return { level: 'Normal', color: '#28a745', bg: '#d4edda' };
  }
  return { level: 'Unknown', color: '#6c757d', bg: '#e9ecef' };
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Auto-fly to user location
const FlyToUser = ({ position }) => {
  const map = useMap();
  useEffect(() => {
    if (position) map.flyTo(position, 11, { duration: 1.5 });
  }, [position, map]);
  return null;
};

// Legend
const MapLegend = () => {
  const map = useMap();
  useEffect(() => {
    const legend = L.control({ position: 'bottomright' });
    legend.onAdd = () => {
      const div = L.DomUtil.create('div', '');
      div.style.cssText = 'background:#fff;padding:10px 14px;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,0.15);font-size:11px;line-height:18px;';
      div.innerHTML = `
        <strong style="display:block;margin-bottom:4px;">Pollution Index</strong>
        <div><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:#dc3545;margin-right:5px;vertical-align:middle"></span>High Risk</div>
        <div><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:#ffc107;margin-right:5px;vertical-align:middle"></span>Moderate</div>
        <div><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:#28a745;margin-right:5px;vertical-align:middle"></span>Safe</div>
        <div style="margin-top:4px;border-top:1px solid #eee;padding-top:4px"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:#2563eb;margin-right:5px;vertical-align:middle"></span>Your Location</div>
      `;
      return div;
    };
    legend.addTo(map);
    return () => legend.remove();
  }, [map]);
  return null;
};

const NearMeMap = ({ mapData = [] }) => {
  const [userPos, setUserPos] = useState(null);
  const [accuracy, setAccuracy] = useState(null);
  const [geoError, setGeoError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [radius, setRadius] = useState(50); // km
  const [watchId, setWatchId] = useState(null);

  // Start watching location
  const startWatching = () => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setGeoError(null);

    // First, try a quick low-accuracy fix to get something on screen fast
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserPos([pos.coords.latitude, pos.coords.longitude]);
        setAccuracy(Math.round(pos.coords.accuracy));
        setLoading(false);
      },
      () => {}, // ignore errors from the quick check
      { enableHighAccuracy: false, timeout: 3000, maximumAge: 30000 }
    );

    // Then start a high-accuracy watch that continuously refines the position
    const id = navigator.geolocation.watchPosition(
      (pos) => {
        setUserPos([pos.coords.latitude, pos.coords.longitude]);
        setAccuracy(Math.round(pos.coords.accuracy));
        setGeoError(null);
        setLoading(false);
      },
      (err) => {
        console.warn('[NearMeMap] Geolocation error:', err.message);
        if (!userPos) {
          // Only fallback if we have no position at all
          setUserPos([21.2514, 81.6296]);
          setGeoError('Location access denied. Showing Raipur as default. Please allow location access in your browser settings.');
        }
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
    setWatchId(id);
  };

  // Cleanup watcher on unmount
  useEffect(() => {
    startWatching();
    return () => { if (watchId) navigator.geolocation.clearWatch(watchId); };
  }, []);

  // Manual refresh handler
  const handleRefresh = () => {
    if (watchId) navigator.geolocation.clearWatch(watchId);
    startWatching();
  };

  const nearbyStations = userPos
    ? mapData
        .filter(p => p.latitude && p.longitude)
        .map(p => ({ ...p, distance: haversineKm(userPos[0], userPos[1], p.latitude, p.longitude) }))
        .filter(p => p.distance <= radius)
        .sort((a, b) => a.distance - b.distance)
    : [];

  const airNear = nearbyStations.filter(s => s.pollution_type === 'air');
  const waterNear = nearbyStations.filter(s => s.pollution_type === 'water');
  const noiseNear = nearbyStations.filter(s => s.pollution_type === 'noise');

  const avgAir = airNear.length ? (airNear.reduce((s, r) => s + r.pollution_value, 0) / airNear.length).toFixed(1) : null;
  const avgWater = waterNear.length ? (waterNear.reduce((s, r) => s + r.pollution_value, 0) / waterNear.length).toFixed(1) : null;
  const avgNoise = noiseNear.length ? (noiseNear.reduce((s, r) => s + r.pollution_value, 0) / noiseNear.length).toFixed(1) : null;

  if (loading) {
    return (
      <div className="glass-card" style={{ padding: 24, textAlign: 'center' }}>
        <div style={{ fontSize: 32, marginBottom: 12, animation: 'pulse-ring 1.5s infinite' }}>📍</div>
        <p style={{ color: '#6c757d' }}>Detecting your precise location...</p>
        <p style={{ color: '#adb5bd', fontSize: '0.75rem' }}>Please allow location access when prompted by your browser</p>
      </div>
    );
  }

  return (
    <div className="glass-card" style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h3 className="card-title" style={{ margin: 0 }}>📍 Pollution Near Me</h3>
          <p style={{ color: '#6c757d', fontSize: '0.8rem', margin: '4px 0 0' }}>
            Live location-based pollution monitoring
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            onClick={handleRefresh}
            className="btn btn-outline"
            style={{ padding: '6px 14px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: 4 }}
          >
            🔄 Refresh Location
          </button>
          <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#495057' }}>Radius:</label>
          <select
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
            className="input-field"
            style={{ width: 'auto', padding: '6px 12px', fontSize: '0.82rem' }}
          >
            <option value={10}>10 km</option>
            <option value={25}>25 km</option>
            <option value={50}>50 km</option>
            <option value={100}>100 km</option>
            <option value={200}>200 km</option>
          </select>
        </div>
      </div>

      {/* Location Info Bar */}
      {userPos && (
        <div style={{
          padding: '8px 14px', background: '#e8f4fd', borderRadius: 6,
          marginBottom: 12, display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', border: '1px solid #bee5eb', fontSize: '0.78rem',
        }}>
          <span style={{ color: '#0c5460' }}>
            📌 <strong>Your coordinates:</strong> {userPos[0].toFixed(5)}, {userPos[1].toFixed(5)}
          </span>
          {accuracy && (
            <span style={{
              color: accuracy < 100 ? '#155724' : accuracy < 1000 ? '#856404' : '#721c24',
              fontWeight: 600,
            }}>
              Accuracy: ±{accuracy < 1000 ? `${accuracy}m` : `${(accuracy / 1000).toFixed(1)}km`}
              {accuracy < 100 ? ' 🟢' : accuracy < 1000 ? ' 🟡' : ' 🔴'}
            </span>
          )}
        </div>
      )}

      {geoError && (
        <div style={{ padding: 10, background: '#fff3cd', borderRadius: 6, color: '#856404', fontSize: '0.8rem', marginBottom: 12, border: '1px solid #ffc107' }}>
          ⚠️ {geoError}
        </div>
      )}

      {/* Pollution Index Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 16 }}>
        {[
          { label: 'Air Quality (PM2.5)', value: avgAir, unit: 'µg/m³', type: 'air', icon: '💨', count: airNear.length },
          { label: 'Water Quality (pH)', value: avgWater, unit: 'pH', type: 'water', icon: '💧', count: waterNear.length },
          { label: 'Noise Level', value: avgNoise, unit: 'dB', type: 'noise', icon: '🔊', count: noiseNear.length },
        ].map(item => {
          const sev = item.value ? getSeverity(item.type, parseFloat(item.value)) : { level: 'No Data', color: '#6c757d', bg: '#e9ecef' };
          return (
            <div key={item.type} style={{
              padding: '14px 16px', borderRadius: 10, background: sev.bg,
              border: `2px solid ${sev.color}`, textAlign: 'center', position: 'relative',
            }}>
              <div style={{
                position: 'absolute', top: 6, right: 8, fontSize: '0.6rem', fontWeight: 700,
                background: sev.color, color: '#fff', padding: '1px 8px', borderRadius: 10,
              }}>
                {sev.level}
              </div>
              <span style={{ fontSize: 20 }}>{item.icon}</span>
              <p style={{ fontSize: '0.7rem', fontWeight: 600, color: sev.color, margin: '4px 0 2px', textTransform: 'uppercase' }}>{item.label}</p>
              <p style={{ fontSize: '1.6rem', fontWeight: 800, color: sev.color, margin: 0 }}>
                {item.value ?? '—'}
              </p>
              <p style={{ fontSize: '0.65rem', color: sev.color, opacity: 0.7 }}>
                {item.unit} · {item.count} station{item.count !== 1 ? 's' : ''}
              </p>
            </div>
          );
        })}
      </div>

      {/* Map */}
      <div style={{ borderRadius: 10, overflow: 'hidden', border: '1px solid #dee2e6' }}>
        <MapContainer
          center={userPos || [21.2514, 81.6296]}
          zoom={9}
          scrollWheelZoom={true}
          style={{ height: 380, width: '100%' }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; OpenStreetMap'
          />
          <MapLegend />
          {userPos && <FlyToUser position={userPos} />}

          {/* User location marker */}
          {userPos && (
            <Marker position={userPos} icon={USER_ICON}>
              <Popup>
                <div style={{ textAlign: 'center' }}>
                  <strong style={{ fontSize: '0.95rem' }}>📍 Your Location</strong>
                  <p style={{ fontSize: '0.8rem', color: '#495057', margin: '4px 0 0' }}>
                    {userPos[0].toFixed(4)}, {userPos[1].toFixed(4)}
                  </p>
                </div>
              </Popup>
            </Marker>
          )}

          {/* Nearby pollution stations */}
          {nearbyStations.map((p, i) => {
            const sev = getSeverity(p.pollution_type, p.pollution_value);
            return (
              <CircleMarker
                key={`near_${i}`}
                center={[p.latitude, p.longitude]}
                radius={10}
                fillColor={sev.color}
                fillOpacity={0.7}
                stroke={true}
                color={sev.color}
                weight={2}
              >
                <Popup>
                  <div style={{ minWidth: 160 }}>
                    <strong style={{ fontSize: '0.9rem' }}>{p.station_name || p.district}</strong>
                    <div style={{
                      margin: '4px 0', padding: '2px 8px', borderRadius: 8, display: 'inline-block',
                      background: sev.color, color: '#fff', fontSize: '0.65rem', fontWeight: 700,
                    }}>
                      {sev.level}
                    </div>
                    <div style={{ fontSize: '0.8rem', lineHeight: 1.5, color: '#495057' }}>
                      <div>{p.pollution_type === 'air' ? 'PM2.5' : p.pollution_type === 'water' ? 'pH' : 'Noise'}: <strong>{p.pollution_value}</strong> {p.pollution_type === 'air' ? 'µg/m³' : p.pollution_type === 'water' ? 'pH' : 'dB'}</div>
                      <div>District: {p.district}</div>
                      <div>Distance: <strong>{p.distance.toFixed(1)} km</strong></div>
                    </div>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}

          {/* User radius circle */}
          {userPos && (
            <CircleMarker
              center={userPos}
              radius={0}
              fillOpacity={0}
              stroke={false}
            />
          )}
        </MapContainer>
      </div>

      <p style={{ textAlign: 'center', color: '#999', fontSize: '0.7rem', marginTop: 8 }}>
        Showing {nearbyStations.length} monitoring station{nearbyStations.length !== 1 ? 's' : ''} within {radius} km of your location
      </p>
    </div>
  );
};

export default NearMeMap;
