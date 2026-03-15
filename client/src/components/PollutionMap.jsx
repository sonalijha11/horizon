import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, Tooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const getLevelColor = (type, value) => {
  if (type === 'air') {
    if (value > 200) return '#ef4444';
    if (value > 150) return '#f97316';
    if (value > 100) return '#f59e0b';
    return '#22c55e';
  }
  if (type === 'water') {
    if (value < 5 || value > 9) return '#ef4444';
    if (value < 6 || value > 8.5) return '#f97316';
    return '#22c55e';
  }
  if (type === 'noise') {
    if (value > 85) return '#ef4444';
    if (value > 70) return '#f97316';
    return '#22c55e';
  }
  return '#00a86b';
};

const getLevelLabel = (type, value) => {
  if (type === 'air') {
    if (value > 200) return 'Hazardous';
    if (value > 150) return 'Very Unhealthy';
    if (value > 100) return 'Unhealthy';
    if (value > 50)  return 'Moderate';
    return 'Good';
  }
  if (type === 'noise') {
    if (value > 85) return 'Dangerous';
    if (value > 70) return 'High';
    return 'Normal';
  }
  return value < 6 || value > 8.5 ? 'Poor' : 'Good';
};

const PollutionMap = ({ stations = [], readings = [], filter = 'all' }) => {
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => { setIsMounted(true); }, []);

  const filteredStations = filter === 'all' ? stations : stations.filter(s => s.type === filter);

  // Get latest reading per station
  const latestReadings = {};
  readings.forEach(r => {
    const id = r.stationId?._id || r.stationId;
    if (!latestReadings[id]) latestReadings[id] = r;
  });

  if (!isMounted) return null;

  return (
    <div className="map-container" style={{ position: 'relative' }}>
      {/* Legend */}
      <div style={{
        position: 'absolute', top: 16, right: 16, zIndex: 1000,
        background: 'rgba(10,15,30,0.9)', borderRadius: 10,
        border: '1px solid rgba(255,255,255,0.1)', padding: '12px 16px',
        fontSize: '0.75rem', color: '#94a3b8',
      }}>
        <p style={{ fontWeight: 600, color: '#1e293b', marginBottom: 8 }}>Pollution Level</p>
        {[['#22c55e', 'Good'], ['#f59e0b', 'Moderate'], ['#f97316', 'High'], ['#ef4444', 'Critical']].map(([c, l]) => (
          <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />
            <span>{l}</span>
          </div>
        ))}
      </div>

      <MapContainer
        center={[22.5, 80.0]}
        zoom={5}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
        />
        {filteredStations.map((station) => {
          const reading = latestReadings[station._id];
          const value = reading?.value ?? 0;
          const color = getLevelColor(station.type, value);
          const label = getLevelLabel(station.type, value);

          return (
            <CircleMarker
              key={station._id}
              center={[station.location.lat, station.location.lng]}
              radius={10}
              pathOptions={{
                fillColor: color, fillOpacity: 0.85,
                color: '#fff', weight: 1.5,
              }}
            >
              <Tooltip>
                <div style={{ fontFamily: 'Inter,sans-serif', fontSize: 13 }}>
                  <strong>{station.name}</strong><br />
                  {station.district} | {station.type.toUpperCase()}<br />
                  {reading ? `${reading.parameter}: ${reading.value} ${reading.unit}` : 'No reading'}<br />
                  Status: {label}
                </div>
              </Tooltip>
              <Popup>
                <div style={{ fontFamily: 'Inter,sans-serif' }}>
                  <strong>{station.name}</strong>
                  <p>District: {station.district}</p>
                  <p>Type: {station.type.toUpperCase()}</p>
                  {reading && <p>{reading.parameter}: <strong>{reading.value} {reading.unit}</strong></p>}
                  <p style={{ color }}>● {label}</p>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default PollutionMap;
