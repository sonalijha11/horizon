const StatCard = ({ icon, label, value, color = '#00a86b', trend }) => (
  <div className="glass-card" style={{ padding: 24, position: 'relative', overflow: 'hidden' }}>
    {/* Background glow */}
    <div style={{
      position: 'absolute', top: -20, right: -20,
      width: 80, height: 80, borderRadius: '50%',
      background: color, opacity: 0.08,
      filter: 'blur(20px)',
    }} />
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
      <div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500, marginBottom: 8 }}>{label}</p>
        <h3 style={{ fontSize: '2rem', fontWeight: 800, color: '#1e293b', lineHeight: 1 }}>{value}</h3>
        {trend && (
          <p style={{ fontSize: '0.75rem', color: trend > 0 ? '#22c55e' : '#ef4444', marginTop: 6 }}>
            {trend > 0 ? '▲' : '▼'} {Math.abs(trend)}% vs last month
          </p>
        )}
      </div>
      <div style={{
        width: 48, height: 48, borderRadius: 12,
        background: `${color}22`,
        border: `1px solid ${color}44`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 22, flexShrink: 0,
      }}>
        {icon}
      </div>
    </div>
  </div>
);

export default StatCard;
