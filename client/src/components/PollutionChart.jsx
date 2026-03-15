import {
  LineChart, BarChart, Bar, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend, Area, AreaChart,
} from 'recharts';

const COLORS = {
  air:   '#00a86b',
  water: '#0ea5e9',
  noise: '#f59e0b',
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'rgba(15,23,42,0.95)', border: '1px solid rgba(255,255,255,0.12)',
      borderRadius: 10, padding: '10px 14px', fontSize: '0.85rem',
    }}>
      <p style={{ color: '#e2e8f0', marginBottom: 4, fontWeight: 600 }}>{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color, fontWeight: 600 }}>
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  );
};

const PollutionChart = ({ type = 'line', data = [], dataKeys = [], title }) => {
  const typeKey = dataKeys[0]?.split('_')[0] || 'air';

  return (
    <div className="glass-card" style={{ padding: 24 }}>
      {title && <h3 style={{ fontFamily: 'Poppins,sans-serif', fontWeight: 600, marginBottom: 20, color: '#1e293b' }}>{title}</h3>}
      <div className="chart-container" style={{ height: 260 }}>
        <ResponsiveContainer width="100%" height="100%">
          {type === 'bar' ? (
            <BarChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
              <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 11, fontWeight: 500 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#475569', fontSize: 11, fontWeight: 500 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ color: '#334155', fontSize: 12, fontWeight: 500 }} />
              {dataKeys.map((key, i) => (
                <Bar key={key} dataKey={key} fill={Object.values(COLORS)[i % 3]} radius={[4, 4, 0, 0]} />
              ))}
            </BarChart>
          ) : (
            <AreaChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <defs>
                {dataKeys.map((key, i) => (
                  <linearGradient key={key} id={`grad_${key}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={Object.values(COLORS)[i % 3]} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={Object.values(COLORS)[i % 3]} stopOpacity={0} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
              <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 11, fontWeight: 500 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#475569', fontSize: 11, fontWeight: 500 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ color: '#334155', fontSize: 12, fontWeight: 500 }} />
              {dataKeys.map((key, i) => (
                <Area
                  key={key} type="monotone" dataKey={key}
                  stroke={Object.values(COLORS)[i % 3]} strokeWidth={3}
                  fill={`url(#grad_${key})`}
                  dot={{ fill: Object.values(COLORS)[i % 3], r: 4 }}
                />
              ))}
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default PollutionChart;
