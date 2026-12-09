import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { complaintService } from '../services/complaintService';
import { CATEGORY_META, timeAgo } from '../services/api';
import StatusBadge, { PriorityBadge } from '../components/StatusBadge';
import { StatGrid } from './Dashboard';
import { toast } from '../components/Notification';
import useSocket from '../hooks/useSocket';

const TABS = [['open', 'Open'], ['In Progress', 'In progress'], ['Resolved', 'Resolved'], ['', 'Everything']];
const rank = { High: 0, Medium: 1, Low: 2 };

export default function OfficerDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [list, setList] = useState([]);
  const [tab, setTab] = useState('open');
  const [q, setQ] = useState('');

  const load = useCallback(() => {
    complaintService.stats().then(setStats).catch(() => {});
    const status = tab === 'open' ? '' : tab;
    complaintService.all({ status, q }).then((rows) => {
      const shown = tab === 'open' ? rows.filter((c) => !['Resolved', 'Rejected'].includes(c.status)) : rows;
      setList(shown.sort((a, b) => rank[a.priority] - rank[b.priority]));
    }).catch(() => {});
  }, [tab, q]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);
  useSocket('complaint:updated', load);
  useSocket('notification', load);

  const quick = async (c, status) => {
    try {
      await complaintService.updateStatus(c._id, { status, note: status === 'In Progress' ? 'Work has started' : 'Issue fixed' });
      toast(`${c.complaintId} marked “${status}”`, 'success');
      load();
    } catch (err) { toast(err.message, 'error'); }
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>My work queue</h1>
          <p className="muted">{user.department ? `${user.department.name}. ` : ''}Complaints assigned to you or your department, most urgent first.</p>
        </div>
      </div>
      <StatGrid stats={stats} labels={{ total: 'In your queue' }} />
      <div className="filters">
        <input className="search" placeholder="🔍 Search title, ID or place" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="chips">
          {TABS.map(([v, l]) => <button key={l} className={tab === v ? 'active' : ''} onClick={() => setTab(v)}>{l}</button>)}
        </div>
      </div>
      {list.length === 0 ? (
        <div className="empty"><div className="empty-icon">🎯</div><h3>Queue is clear</h3><p className="muted">New assignments will appear here and ping your bell.</p></div>
      ) : (
        <div className="queue">
          {list.map((c) => (
            <div key={c._id} className="queue-row" style={{ '--accent': CATEGORY_META[c.category]?.color }}>
              <span className="cc-icon">{CATEGORY_META[c.category]?.icon}</span>
              <Link to={`/complaints/${c._id}`} className="grow">
                <code className="cid">{c.complaintId}</code>
                <strong>{c.title}</strong>
                <span className="muted small">{c.location || c.category}, {timeAgo(c.createdAt)}</span>
              </Link>
              <PriorityBadge priority={c.priority} />
              <StatusBadge status={c.status} />
              <div className="row gap">
                {['Submitted', 'Under Review'].includes(c.status) && <button className="btn btn-primary sm" onClick={() => quick(c, 'In Progress')}>Start work</button>}
                {c.status === 'In Progress' && <button className="btn btn-success sm" onClick={() => quick(c, 'Resolved')}>Mark resolved</button>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
