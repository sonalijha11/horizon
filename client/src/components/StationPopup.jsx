import React from 'react';
import { Popup } from 'react-leaflet';

const typeLabels = {
  air: '💨 Air Pollution',
  water: '💧 Water Pollution',
  noise: '🔊 Noise Pollution'
};

const StationPopup = ({ station, severity }) => {
  const type = station.pollution_type || station.type || 'air';
  const val  = station.pollution_value ?? station.value ?? 0;

  return (
    <Popup className="station-popup">
      <div style={{ padding: '8px 4px', minWidth: '200px' }}>
        <h3 style={{ 
          margin: '0 0 8px', 
          fontSize: '1.1rem', 
          color: 'var(--text-primary)',
          fontFamily: 'Roboto, sans-serif',
          borderBottom: '1px solid #e0e0e0',
          paddingBottom: '6px'
        }}>
          {station.station_name}
        </h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: '4px', marginBottom: '8px' }}>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>District:</span>
          <span style={{ color: 'var(--text-primary)', fontSize: '0.85rem', fontWeight: 500 }}>{station.district}</span>
          
          <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Type:</span>
          <span style={{ color: 'var(--text-primary)', fontSize: '0.85rem', fontWeight: 500 }}>{typeLabels[type] || type}</span>
          
          <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Value:</span>
          <span style={{ color: severity.color, fontSize: '0.95rem', fontWeight: 700 }}>
            {val} {station.unit || ''}
          </span>
          
          <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Status:</span>
          <span style={{ 
            color: '#fff', 
            backgroundColor: severity.color,
            padding: '2px 6px',
            borderRadius: '4px',
            fontSize: '0.75rem',
            fontWeight: 600,
            display: 'inline-block',
            textAlign: 'center'
          }}>
            {severity.label}
          </span>
        </div>

        {station.demoSignal && (
          <div style={{ margin: '8px 0 0', padding: '6px', backgroundColor: '#fff3cd', borderLeft: '3px solid #ffecb5', fontSize: '0.8rem', color: '#856404' }}>
            ⚡ {station.demoSignal}
          </div>
        )}
        
        <div style={{ 
          marginTop: '12px', 
          paddingTop: '8px', 
          borderTop: '1px dashed #e0e0e0',
          fontSize: '0.75rem', 
          color: 'var(--text-muted)',
          display: 'flex',
          justifyContent: 'space-between'
        }}>
          {station.observations > 1 ? (
            <span>{station.observations} observations</span>
          ) : (
            <span>1 observation</span>
          )}
          <span>{new Date(station.timestamp).toLocaleDateString()}</span>
        </div>
      </div>
    </Popup>
  );
};

export default StationPopup;
