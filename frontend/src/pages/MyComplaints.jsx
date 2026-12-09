import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { complaintService } from '../services/complaintService';
import { STATUSES } from '../services/api';
import { STATUS_META } from '../components/StatusBadge';
import ComplaintCard from '../components/ComplaintCard';
import useSocket from '../hooks/useSocket';

export default function MyComplaints() {
  const [list, setList] = useState([]);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(
    () => complaintService.mine({ q, status }).then(setList).catch(() => {}).finally(() => setLoading(false)),
    [q, status]
  );
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);
  useSocket('complaint:updated', load);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>My complaints</h1>
          <p className="muted">{list.length} {list.length === 1 ? 'complaint' : 'complaints'} {status && `marked “${status}”`}</p>
        </div>
        <Link to="/submit" className="btn btn-primary">✍️ Raise a complaint</Link>
      </div>
      <div className="filters">
        <input className="search" placeholder="🔍 Search by title, ID or place" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="chips">
          <button className={!status ? 'active' : ''} onClick={() => setStatus('')}>All</button>
          {STATUSES.map((s) => (
            <button key={s} className={status === s ? 'active' : ''} style={{ '--c': STATUS_META[s].color }} onClick={() => setStatus(s)}>
              {STATUS_META[s].icon} {s}
            </button>
          ))}
        </div>
      </div>
      {loading ? <div className="loader" /> : list.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">🔎</div>
          <h3>Nothing matches</h3>
          <p className="muted">Clear the search or pick another status.</p>
        </div>
      ) : (
        <div className="card-grid">{list.map((c) => <ComplaintCard key={c._id} c={c} />)}</div>
      )}
    </div>
  );
}
