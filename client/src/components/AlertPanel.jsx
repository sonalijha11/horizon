const levelConfig = {
  critical: { color: '#ef4444', icon: '🔴', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.3)' },
  high:     { color: '#f97316', icon: '🟠', bg: 'rgba(249,115,22,0.1)', border: 'rgba(249,115,22,0.3)' },
  medium:   { color: '#f59e0b', icon: '🟡', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.3)' },
  low:      { color: '#22c55e', icon: '🟢', bg: 'rgba(34,197,94,0.1)',  border: 'rgba(34,197,94,0.3)' },
};

const typeIcon = { air: '💨', water: '💧', noise: '🔊' };

const AlertPanel = ({ alerts = [] }) => {
  if (!alerts.length) {
    return (
      <div className="glass-card" style={{ padding: 40, textAlign: 'center' }}>
        <p style={{ fontSize: 32, marginBottom: 8 }}>✅</p>
        <p style={{ color: 'var(--text-secondary)' }}>No active alerts</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {alerts.map((alert) => {
        const cfg = levelConfig[alert.level] || levelConfig.medium;
        return (
          <div key={alert._id} style={{
            background: cfg.bg,
            border: `1px solid ${cfg.border}`,
            borderLeft: `4px solid ${cfg.color}`,
            borderRadius: 12, padding: '14px 18px',
            display: 'flex', alignItems: 'flex-start', gap: 12,
            transition: 'all 0.2s',
          }}>
            <span style={{ fontSize: 20, flexShrink: 0 }}>{typeIcon[alert.type] || '⚠️'}</span>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <span className="badge" style={{
                  background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}`,
                  padding: '2px 8px', borderRadius: 12, fontSize: '0.7rem', fontWeight: 700,
                }}>
                  {alert.level?.toUpperCase()}
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {alert.type?.toUpperCase()} •{' '}
                  {alert.district || 'General'} •{' '}
                  {new Date(alert.timestamp).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}
                </span>
              </div>
              <p style={{ color: 'var(--text-primary)', fontSize: '0.9rem' }}>{alert.message}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default AlertPanel;
