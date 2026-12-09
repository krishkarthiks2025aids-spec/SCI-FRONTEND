import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { complaintService } from '../services/complaintService';
import ComplaintCard from '../components/ComplaintCard';
import useSocket from '../hooks/useSocket';

function CountUp({ value }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let frame;
    const start = performance.now();
    const tick = (t) => {
      const p = Math.min((t - start) / 700, 1);
      setN(Math.round(value * (1 - (1 - p) ** 3)));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <span className="stat-num">{n}</span>;
}

export function StatGrid({ stats, labels = {} }) {
  const s = stats?.byStatus || {};
  const cards = [
    [labels.total || 'All complaints', '📋', stats?.total ?? 0, '#5B4BDB'],
    ['Waiting for review', '⏳', (s.Submitted || 0) + (s['Under Review'] || 0), '#E67700'],
    ['Being worked on', '🛠️', s['In Progress'] || 0, '#1C7ED6'],
    ['Resolved', '✅', s.Resolved || 0, '#1E8E5A'],
  ];
  return (
    <div className="stat-grid">
      {cards.map(([label, icon, value, color]) => (
        <div className="stat-card" key={label} style={{ '--c': color }}>
          <span className="stat-icon">{icon}</span>
          <CountUp value={value} />
          <span className="stat-label">{label}</span>
        </div>
      ))}
    </div>
  );
}

export function TrendChart({ trend = [] }) {
  const max = Math.max(1, ...trend.map((t) => t.count));
  return (
    <div className="trend">
      {trend.map((t) => (
        <div key={t.date} className="trend-col" title={`${t.count} on ${t.date}`}>
          <div className="trend-track">
            <div className="trend-bar" style={{ height: `${Math.max(4, (t.count / max) * 100)}%` }}>
              {t.count > 0 && <span>{t.count}</span>}
            </div>
          </div>
          <small>{new Date(`${t.date}T00:00`).toLocaleDateString('en-IN', { weekday: 'short' })}</small>
        </div>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);

  const load = useCallback(() => {
    complaintService.stats().then(setStats).catch(() => {});
    complaintService.mine().then((c) => setRecent(c.slice(0, 6))).catch(() => {});
  }, []);
  useEffect(load, [load]);
  useSocket('complaint:updated', load);

  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>{greet}, {user.name.split(' ')[0]}</h1>
          <p className="muted">Here’s where your complaints stand today.</p>
        </div>
        <Link to="/submit" className="btn btn-primary">✍️ Raise a complaint</Link>
      </div>

      <StatGrid stats={stats} labels={{ total: 'Complaints raised' }} />

      <div className="page-head sub">
        <h2>Recent complaints</h2>
        {recent.length > 0 && <Link to="/my-complaints">See all</Link>}
      </div>
      {recent.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">🗂️</div>
          <h3>No complaints yet</h3>
          <p className="muted">Spotted a problem in your area? Raise it in under a minute.</p>
          <Link to="/submit" className="btn btn-primary">Raise your first complaint</Link>
        </div>
      ) : (
        <div className="card-grid">{recent.map((c) => <ComplaintCard key={c._id} c={c} />)}</div>
      )}
    </div>
  );
}
