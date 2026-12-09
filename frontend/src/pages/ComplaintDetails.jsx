import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { complaintService, departmentService, userService } from '../services/complaintService';
import { assetUrl, CATEGORY_META, PRIORITIES, STATUSES, fmtDate, timeAgo } from '../services/api';
import StatusBadge, { PriorityBadge, PRIORITY_META, STATUS_META, StatusStamp, StatusStepper } from '../components/StatusBadge';
import { toast } from '../components/Notification';
import useSocket from '../hooks/useSocket';

function StaffPanel({ c, user, onChange, onDraft }) {
  const [status, setStatus] = useState(c.status);
  const [note, setNote] = useState('');
  const [deps, setDeps] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [busy, setBusy] = useState(false);
  const admin = user.role === 'admin';

  useEffect(() => setStatus(c.status), [c.status]);
  useEffect(() => {
    if (!admin) return;
    departmentService.list().then(setDeps).catch(() => {});
    userService.list({ role: 'officer' }).then(setOfficers).catch(() => {});
  }, [admin]);

  const changeStatus = async (s, n) => {
    setBusy(true);
    try {
      onChange(await complaintService.updateStatus(c._id, { status: s, note: n }));
      setNote('');
      toast(`Marked “${s}”. The citizen has been notified.`, 'success');
    } catch (err) { toast(err.message, 'error'); } finally { setBusy(false); }
  };
  const patch = async (body) => {
    try { onChange(await complaintService.update(c._id, body)); toast('Saved', 'success'); }
    catch (err) { toast(err.message, 'error'); }
  };

  const statuses = admin ? STATUSES : STATUSES.filter((s) => s !== 'Rejected');

  return (
    <section className="panel staff-panel">
      <h3>Officer actions</h3>
      {admin && c.status === 'Submitted' && (
        <div className="row gap">
          <button className="btn btn-success" disabled={busy} onClick={() => changeStatus('Under Review', 'Complaint accepted for review')}>Accept</button>
          <button className="btn btn-danger" disabled={busy} onClick={() => changeStatus('Rejected', note || 'Complaint could not be taken up')}>Reject</button>
        </div>
      )}
      <label className="label">Status</label>
      <div className="seg wrap">
        {statuses.map((s) => (
          <button key={s} type="button" className={status === s ? 'active' : ''} style={{ '--c': STATUS_META[s].color }} onClick={() => setStatus(s)}>
            {STATUS_META[s].icon} {s}
          </button>
        ))}
      </div>
      <textarea rows={2} placeholder="Note for the citizen (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
      <button className="btn btn-primary full" disabled={busy || (status === c.status && !note.trim())} onClick={() => changeStatus(status, note.trim())}>
        Update status
      </button>

      {admin && (
        <>
          <label className="label">Priority</label>
          <div className="seg">
            {PRIORITIES.map((p) => (
              <button key={p} type="button" className={c.priority === p ? 'active' : ''} style={{ '--c': PRIORITY_META[p].color }} onClick={() => patch({ priority: p })}>
                {PRIORITY_META[p].icon} {p}
              </button>
            ))}
          </div>
          <label className="label">Department
            <select value={c.department?._id || ''} onChange={(e) => patch({ department: e.target.value || null })}>
              <option value="">Not assigned</option>
              {deps.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
            </select>
          </label>
          <label className="label">Officer
            <select value={c.assignedTo?._id || ''} onChange={(e) => patch({ assignedTo: e.target.value || null })}>
              <option value="">Not assigned</option>
              {officers.map((o) => <option key={o._id} value={o._id}>{o.name}{o.department ? `, ${o.department.name}` : ''}</option>)}
            </select>
          </label>
        </>
      )}
      <button className="btn btn-ai full" onClick={onDraft}>✨ Draft a reply</button>
    </section>
  );
}

function Feedback({ c, onDone }) {
  const [rating, setRating] = useState(c.feedback?.rating || 0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState('');
  const given = !!c.feedback?.rating;

  const send = async () => {
    try { onDone(await complaintService.feedback(c._id, { rating, comment })); toast('Thanks for rating the resolution', 'success'); }
    catch (err) { toast(err.message, 'error'); }
  };

  return (
    <section className="panel feedback">
      <h3>{given ? 'Your rating' : 'How was the resolution?'}</h3>
      <div className="stars" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" disabled={given} className={(hover || rating) >= n ? 'on' : ''} onMouseEnter={() => !given && setHover(n)} onClick={() => setRating(n)} aria-label={`${n} star`}>★</button>
        ))}
      </div>
      {given ? (c.feedback.comment && <p className="muted">“{c.feedback.comment}”</p>) : (
        <>
          <textarea rows={2} placeholder="Anything the department should know? (optional)" value={comment} onChange={(e) => setComment(e.target.value)} />
          <button className="btn btn-primary full" disabled={!rating} onClick={send}>Submit rating</button>
        </>
      )}
    </section>
  );
}

export default function ComplaintDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [c, setC] = useState(null);
  const [comments, setComments] = useState([]);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [zoom, setZoom] = useState(false);
  const endRef = useRef(null);

  const load = useCallback(() => {
    Promise.all([complaintService.get(id), complaintService.comments(id)])
      .then(([complaint, list]) => { setC(complaint); setComments(list); })
      .catch((err) => setError(err.message));
  }, [id]);
  useEffect(load, [load]);
  useEffect(() => endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), [comments.length]);

  useSocket('complaint:updated', (p) => p._id === id && complaintService.get(id).then(setC).catch(() => {}));
  useSocket('comment:new', (p) => p.complaint === id && setComments((s) => (s.some((x) => x._id === p.comment._id) ? s : [...s, p.comment])));

  if (error) return <div className="page"><div className="empty"><div className="empty-icon">🚫</div><h3>{error}</h3><Link to="/" className="btn btn-ghost">Go home</Link></div></div>;
  if (!c) return <div className="loader" />;

  const staff = user.role !== 'citizen';
  const owner = c.user?._id === user._id;
  const meta = CATEGORY_META[c.category] || CATEGORY_META.Other;
  const imageUrl = assetUrl(c.image);

  const send = async (e) => {
    e.preventDefault();
    if (!msg.trim()) return;
    try {
      const cm = await complaintService.addComment(c._id, msg.trim());
      setComments((s) => (s.some((x) => x._id === cm._id) ? s : [...s, cm]));
      setMsg('');
    } catch (err) { toast(err.message, 'error'); }
  };

  const draft = async () => {
    try { const r = await complaintService.draftReply(c._id); setMsg(r.reply); toast('Draft added to the message box. Edit before sending.', 'info'); }
    catch (err) { toast(err.message, 'error'); }
  };

  const withdraw = async () => {
    if (!window.confirm('Withdraw this complaint? This cannot be undone.')) return;
    try { await complaintService.remove(c._id); toast('Complaint withdrawn', 'success'); navigate(staff ? -1 : '/my-complaints'); }
    catch (err) { toast(err.message, 'error'); }
  };

  return (
    <div className="page">
      <Link to={staff ? (user.role === 'admin' ? '/admin' : '/officer') : '/my-complaints'} className="back">← Back</Link>
      <div className="detail-head" style={{ '--accent': meta.color }}>
        <span className="cc-icon big">{meta.icon}</span>
        <div className="grow">
          <code className="cid" onClick={() => { navigator.clipboard?.writeText(c.complaintId); toast('Complaint ID copied', 'success'); }} title="Copy ID">{c.complaintId}</code>
          <h1>{c.title}</h1>
          <div className="row gap wrap">
            <PriorityBadge priority={c.priority} />
            <span className="chip" style={{ '--c': meta.color }}>{c.category}</span>
            {c.department && <span className="chip" style={{ '--c': c.department.color }}>🏢 {c.department.name}</span>}
            {c.assignedTo && <span className="chip" style={{ '--c': '#0F5E63' }}>👷 {c.assignedTo.name}</span>}
          </div>
        </div>
        <StatusStamp status={c.status} />
      </div>

      <StatusStepper status={c.status} history={c.history} />

      <div className="detail-grid">
        <div className="stack">
          <section className="panel">
            <h3>Details</h3>
            <p className="pre">{c.description}</p>
            <dl className="facts">
              {c.location && <><dt>📍 Location</dt><dd>{c.location}</dd></>}
              <dt>🗓️ Raised</dt><dd>{fmtDate(c.createdAt)}</dd>
              {staff && c.user && <><dt>👤 Citizen</dt><dd>{c.user.name} ({c.user.email}{c.user.phone ? `, ${c.user.phone}` : ''})</dd></>}
            </dl>
            {c.image && <img src={imageUrl} alt="Proof attached by the citizen" className="proof" onClick={() => setZoom(true)} />}
          </section>

          <section className="panel">
            <h3>History</h3>
            <ol className="timeline">
              {[...c.history].reverse().map((h, i) => (
                <li key={i} style={{ '--c': STATUS_META[h.status]?.color }}>
                  <StatusBadge status={h.status} />
                  {h.note && <p>{h.note}</p>}
                  <small className="muted">{fmtDate(h.at)}{h.by ? `, by ${h.by.name}` : ''}</small>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="stack">
          {staff && <StaffPanel c={c} user={user} onChange={setC} onDraft={draft} />}
          {owner && c.status === 'Resolved' && <Feedback c={c} onDone={setC} />}
          {staff && c.feedback?.rating && <section className="panel"><h3>Citizen rating</h3><p className="stars static">{'★'.repeat(c.feedback.rating)}{'☆'.repeat(5 - c.feedback.rating)}</p>{c.feedback.comment && <p className="muted">“{c.feedback.comment}”</p>}</section>}

          <section className="panel chat">
            <h3>Conversation</h3>
            <div className="messages">
              {comments.length === 0 && <p className="muted center small">No messages yet. {staff ? 'Reply to update the citizen.' : 'Ask a question or add information here.'}</p>}
              {comments.map((m) => (
                <div key={m._id} className={`bubble ${m.author?._id === user._id ? 'mine' : ''} ${m.author?.role !== 'citizen' ? 'staff' : ''}`}>
                  <span className="who">{m.author?.name}{m.author?.role !== 'citizen' ? ` (${m.author?.role})` : ''}</span>
                  <p>{m.message}</p>
                  <small>{timeAgo(m.createdAt)}</small>
                </div>
              ))}
              <div ref={endRef} />
            </div>
            <form className="composer" onSubmit={send}>
              <textarea rows={2} placeholder="Write a message" value={msg} onChange={(e) => setMsg(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) send(e); }} />
              <button className="btn btn-primary" disabled={!msg.trim()}>Send</button>
            </form>
          </section>

          {((owner && c.status === 'Submitted') || user.role === 'admin') && (
            <button className="btn btn-danger-ghost" onClick={withdraw}>{owner ? 'Withdraw complaint' : 'Delete complaint'}</button>
          )}
        </div>
      </div>

      {zoom && <div className="lightbox" onClick={() => setZoom(false)}><img src={imageUrl} alt="Proof, enlarged" /></div>}
    </div>
  );
}
