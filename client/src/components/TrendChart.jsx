import React from 'react';
import {
  LineChart, Line, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const COLORS = {
  air:   '#008751', // primary
  water: '#0056b3', // secondary
  noise: '#f59e0b', // accent
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: '#ffffff',
      border: '1px solid #e0e0e0',
      boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
      borderRadius: '4px',
      padding: '10px',
      fontSize: '0.85rem',
    }}>
      <p style={{ color: '#212529', marginBottom: '4px', fontWeight: 600, borderBottom: '1px solid #f0f0f0', paddingBottom: '4px' }}>{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color, fontWeight: 500, margin: '2px 0' }}>
          {p.name}: <strong>{p.value}</strong>
        </p>
      ))}
    </div>
  );
};

const TrendChart = ({ title, data, dataKeys, type = 'area' }) => {
  const safeData = Array.isArray(data) ? data : [];
  const safeKeys = Array.isArray(dataKeys) && dataKeys.length ? dataKeys : ['value'];
  return (
    <div className="glass-card" style={{ padding: '20px' }}>
      {title && (
        <div className="card-header">
          <h3 className="card-title">{title}</h3>
        </div>
      )}
      <div className="chart-container" style={{ height: '280px' }}>
        <ResponsiveContainer width="100%" height="100%">
          {type === 'area' ? (
            <AreaChart data={safeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                {safeKeys.map((key, i) => {
                  const color = COLORS[key] || Object.values(COLORS)[i % 3];
                  return (
                    <linearGradient key={`grad_${key}`} id={`grad_${key}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={color} stopOpacity={0.2} />
                      <stop offset="95%" stopColor={color} stopOpacity={0} />
                    </linearGradient>
                  );
                })}
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e9ecef" />
              <XAxis dataKey="name" tick={{ fill: '#6c757d', fontSize: 11 }} axisLine={{ stroke: '#dee2e6' }} tickLine={false} />
              <YAxis tick={{ fill: '#6c757d', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} iconType="circle" />
              {safeKeys.map((key, i) => {
                const color = COLORS[key] || Object.values(COLORS)[i % 3];
                return (
                  <Area
                    key={key} type="monotone" dataKey={key}
                    stroke={color} strokeWidth={2}
                    fill={`url(#grad_${key})`}
                    activeDot={{ r: 6, strokeWidth: 0 }}
                  />
                );
              })}
            </AreaChart>
          ) : (
            <LineChart data={safeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e9ecef" />
              <XAxis dataKey="name" tick={{ fill: '#6c757d', fontSize: 11 }} axisLine={{ stroke: '#dee2e6' }} tickLine={false} />
              <YAxis tick={{ fill: '#6c757d', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} iconType="circle" />
              {safeKeys.map((key, i) => {
                const color = COLORS[key] || Object.values(COLORS)[i % 3];
                return (
                  <Line
                    key={key} type="monotone" dataKey={key}
                    stroke={color} strokeWidth={2.5}
                    dot={{ r: 3, fill: color, strokeWidth: 0 }}
                    activeDot={{ r: 6, strokeWidth: 0 }}
                  />
                );
              })}
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default TrendChart;
