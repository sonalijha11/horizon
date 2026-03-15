import React from 'react';

const PollutionCard = ({ title, value, unit, statusLabel, statusColor, trend, icon }) => {
  return (
    <div className="glass-card" style={{ padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '1.5rem' }}>{icon}</span>
          <h4 style={{ 
            fontFamily: 'Roboto, sans-serif', 
            fontSize: '1rem', 
            color: 'var(--text-secondary)',
            fontWeight: 500,
            margin: 0
          }}>{title}</h4>
        </div>
        {statusLabel && (
          <span className="badge" style={{ 
            backgroundColor: `${statusColor}15`, 
            color: statusColor, 
            border: `1px solid ${statusColor}30` 
          }}>
            {statusLabel}
          </span>
        )}
      </div>
      
      <div style={{ marginBottom: '8px' }}>
        <span style={{ 
          fontSize: '2.2rem', 
          fontWeight: 700, 
          color: 'var(--text-primary)',
          lineHeight: 1 
        }}>
          {value}
        </span>
        {unit && (
          <span style={{ 
            fontSize: '0.9rem', 
            color: 'var(--text-muted)', 
            marginLeft: '4px',
            fontWeight: 500
          }}>
            {unit}
          </span>
        )}
      </div>
      
      {trend !== undefined && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span style={{ 
            color: trend > 0 ? 'var(--danger)' : 'var(--success)', 
            fontSize: '0.85rem',
            fontWeight: 600
          }}>
            {trend > 0 ? '↗' : '↘'} {Math.abs(trend)}%
          </span>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>vs last month</span>
        </div>
      )}
    </div>
  );
};

export default PollutionCard;
