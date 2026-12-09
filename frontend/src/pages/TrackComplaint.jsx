import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { complaintService } from '../services/complaintService';
import { CATEGORY_META, fmtDate } from '../services/api';
import StatusBadge, { PriorityBadge, StatusStamp, StatusStepper, STATUS_META } from '../components/StatusBadge';

export default function TrackComplaint() {
  const [params, setParams] = useSearchParams();
  const [cid, setCid] = useState(params.get('id') || '');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const lookup = useCallback(async (id) => {
    setLoading(true); setError(''); setData(null);
    try { setData(await complaintService.track(id)); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    const id = params.get('id');
    if (id) { setCid(id); lookup(id); }
  }, [params, lookup]);

  const meta = data && (CATEGORY_META[data.category] || CATEGORY_META.Other);

  return (
    <div className="page narrow">
      <div className="track-hero">
        <h1>Track a complaint</h1>
        <p className="muted">Enter the ID you received after submitting. No login needed.</p>
        <form className="track-inline big" onSubmit={(e) => { e.preventDefault(); if (cid.trim()) setParams({ id: cid.trim() }); }}>
          <input aria-label="Complaint ID" placeholder="CMP-20261208-K4Q2Z" value={cid} onChange={(e) => setCid(e.target.value.toUpperCase())} />
          <button className="btn btn-primary" disabled={loading}>{loading ? 'Searching…' : 'Track'}</button>
        </form>
      </div>

      {error && <div className="empty"><div className="empty-icon">🧐</div><h3>{error}</h3><p className="muted">Check the ID for typos. It starts with CMP-.</p></div>}

      {data && (
        <div className="panel track-result" style={{ '--accent': meta.color }}>
          <div className="detail-head flat">
            <span className="cc-icon big">{meta.icon}</span>
            <div className="grow">
              <code className="cid">{data.complaintId}</code>
              <h2>{data.title}</h2>
              <div className="row gap wrap">
                <PriorityBadge priority={data.priority} />
                <span className="chip" style={{ '--c': meta.color }}>{data.category}</span>
                {data.department && <span className="chip" style={{ '--c': data.department.color }}>🏢 {data.department.name}</span>}
              </div>
            </div>
            <StatusStamp status={data.status} />
          </div>
          <StatusStepper status={data.status} history={data.history} />
          <ol className="timeline">
            {[...data.history].reverse().map((h, i) => (
              <li key={i} style={{ '--c': STATUS_META[h.status]?.color }}>
                <StatusBadge status={h.status} />
                {h.note && <p>{h.note}</p>}
                <small className="muted">{fmtDate(h.at)}</small>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
