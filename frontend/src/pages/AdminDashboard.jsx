import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { complaintService, departmentService, userService } from '../services/complaintService';
import { CATEGORIES, CATEGORY_META, PRIORITIES, STATUSES, timeAgo } from '../services/api';
import StatusBadge, { PRIORITY_META, STATUS_META } from '../components/StatusBadge';
import { StatGrid, TrendChart } from './Dashboard';
import { toast } from '../components/Notification';
import useSocket from '../hooks/useSocket';

function Overview({ stats }) {
  if (!stats) return <div className="loader" />;
  const max = Math.max(1, ...stats.byCategory.map((c) => c.count));
  let acc = 0;
  const segments = STATUSES.map((s) => {
    const v = stats.byStatus[s] || 0;
    const from = acc; acc += stats.total ? (v / stats.total) * 100 : 0;
    return `${STATUS_META[s].color} ${from}% ${acc}%`;
  });
  return (
    <>
      <StatGrid stats={stats} />
      <div className="overview-grid">
        <section className="panel">
          <h3>New complaints, last 7 days</h3>
          <TrendChart trend={stats.trend} />
        </section>
        <section className="panel">
          <h3>By status</h3>
          <div className="donut-wrap">
            <div className="donut" style={{ background: stats.total ? `conic-gradient(${segments.join(',')})` : 'var(--line)' }}>
              <span>{stats.total}<small>total</small></span>
            </div>
            <ul className="legend">
              {STATUSES.map((s) => <li key={s} style={{ '--c': STATUS_META[s].color }}>{s}<b>{stats.byStatus[s] || 0}</b></li>)}
            </ul>
          </div>
        </section>
        <section className="panel">
          <h3>By category</h3>
          {stats.byCategory.length === 0 && <p className="muted">No complaints yet.</p>}
          {stats.byCategory.map(({ category, count }) => (
            <div key={category} className="hbar" style={{ '--c': CATEGORY_META[category]?.color }}>
              <span>{CATEGORY_META[category]?.icon} {category}</span>
              <div><i style={{ width: `${(count / max) * 100}%` }} /></div>
              <b>{count}</b>
            </div>
          ))}
        </section>
        <section className="panel">
          <h3>Priority and satisfaction</h3>
          <div className="prio-row">
            {PRIORITIES.map((p) => (
              <div key={p} className="prio" style={{ '--c': PRIORITY_META[p].color }}>
                <span>{PRIORITY_META[p].icon}</span><b>{stats.byPriority[p] || 0}</b><small>{p}</small>
              </div>
            ))}
          </div>
          <div className="rating-big">
            <span className="stars static">{'★'.repeat(Math.round(stats.avgRating || 0))}{'☆'.repeat(5 - Math.round(stats.avgRating || 0))}</span>
            <p>{stats.avgRating ? `${stats.avgRating} average from ${stats.ratingCount} ratings` : 'No ratings yet'}</p>
          </div>
        </section>
      </div>
    </>
  );
}

function ComplaintsTab({ deps }) {
  const [rows, setRows] = useState([]);
  const [f, setF] = useState({ q: '', status: '', priority: '', category: '' });
  const load = useCallback(() => complaintService.all(f).then(setRows).catch(() => {}), [f]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);
  useSocket('complaint:new', load);
  useSocket('complaint:updated', load);

  const patch = async (id, body) => {
    try { await complaintService.update(id, body); toast('Saved', 'success'); load(); }
    catch (err) { toast(err.message, 'error'); }
  };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  return (
    <>
      <div className="filters row-filters">
        <input className="search" placeholder="🔍 Search" value={f.q} onChange={set('q')} />
        <select value={f.status} onChange={set('status')}><option value="">Any status</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        <select value={f.priority} onChange={set('priority')}><option value="">Any priority</option>{PRIORITIES.map((s) => <option key={s}>{s}</option>)}</select>
        <select value={f.category} onChange={set('category')}><option value="">Any category</option>{CATEGORIES.map((s) => <option key={s}>{s}</option>)}</select>
      </div>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Complaint</th><th>Citizen</th><th>Priority</th><th>Department</th><th>Status</th><th>Raised</th></tr></thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c._id}>
                <td><Link to={`/complaints/${c._id}`} className="t-title">{CATEGORY_META[c.category]?.icon} {c.title}<code className="cid">{c.complaintId}</code></Link></td>
                <td>{c.user?.name}</td>
                <td>
                  <select className="mini" style={{ '--c': PRIORITY_META[c.priority].color }} value={c.priority} onChange={(e) => patch(c._id, { priority: e.target.value })}>
                    {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
                  </select>
                </td>
                <td>
                  <select className="mini" value={c.department?._id || ''} onChange={(e) => patch(c._id, { department: e.target.value || null })}>
                    <option value="">Unassigned</option>{deps.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
                  </select>
                </td>
                <td><StatusBadge status={c.status} /></td>
                <td className="muted small">{timeAgo(c.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="muted center pad">No complaints match these filters.</p>}
      </div>
    </>
  );
}

function DepartmentsTab({ deps, reload }) {
  const [form, setForm] = useState({ name: '', description: '', color: '#0F5E63', categories: [] });
  const toggle = (c) => setForm((f) => ({ ...f, categories: f.categories.includes(c) ? f.categories.filter((x) => x !== c) : [...f.categories, c] }));
  const create = async (e) => {
    e.preventDefault();
    try { await departmentService.create(form); toast('Department added', 'success'); setForm({ name: '', description: '', color: '#0F5E63', categories: [] }); reload(); }
    catch (err) { toast(err.message, 'error'); }
  };
  const remove = async (d) => {
    if (!window.confirm(`Delete ${d.name}? Its complaints become unassigned.`)) return;
    try { await departmentService.remove(d._id); toast('Department deleted', 'success'); reload(); }
    catch (err) { toast(err.message, 'error'); }
  };
  return (
    <div className="two-col">
      <form className="panel form" onSubmit={create}>
        <h3>Add a department</h3>
        <label>Name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label>Description<input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
        <label className="color-pick">Colour<input type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} /></label>
        <fieldset><legend>Route these categories here</legend>
          <div className="chips">
            {CATEGORIES.map((c) => <button type="button" key={c} className={form.categories.includes(c) ? 'active' : ''} style={{ '--c': CATEGORY_META[c].color }} onClick={() => toggle(c)}>{CATEGORY_META[c].icon} {c}</button>)}
          </div>
        </fieldset>
        <button className="btn btn-primary">Add department</button>
      </form>
      <div className="dep-list">
        {deps.map((d) => (
          <div key={d._id} className="dep-card" style={{ '--c': d.color }}>
            <div className="grow">
              <strong>{d.name}</strong>
              <p className="muted small">{d.description}</p>
              <div className="row gap wrap">{d.categories?.map((c) => <span key={c} className="mini-tag">{CATEGORY_META[c]?.icon} {c}</span>)}</div>
            </div>
            <div className="dep-nums"><b>{d.open}</b><small>open</small><b>{d.total}</b><small>total</small></div>
            <button className="icon-btn" onClick={() => remove(d)} aria-label={`Delete ${d.name}`}>🗑️</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function StaffTab({ deps }) {
  const [users, setUsers] = useState([]);
  const [role, setRole] = useState('officer');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'officer', department: '' });
  const load = useCallback(() => userService.list({ role }).then(setUsers).catch(() => {}), [role]);
  useEffect(() => { load(); }, [load]);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const create = async (e) => {
    e.preventDefault();
    try { await userService.createStaff(form); toast(`${form.name} can now log in`, 'success'); setForm({ name: '', email: '', password: '', role: 'officer', department: '' }); load(); }
    catch (err) { toast(err.message, 'error'); }
  };
  const remove = async (u) => {
    if (!window.confirm(`Remove ${u.name}?`)) return;
    try { await userService.remove(u._id); load(); } catch (err) { toast(err.message, 'error'); }
  };

  return (
    <div className="two-col">
      <form className="panel form" onSubmit={create}>
        <h3>Add an officer or admin</h3>
        <label>Name<input required value={form.name} onChange={set('name')} /></label>
        <label>Email<input type="email" required value={form.email} onChange={set('email')} /></label>
        <label>Temporary password<input required minLength={6} value={form.password} onChange={set('password')} /></label>
        <div className="grid-2">
          <label>Role<select value={form.role} onChange={set('role')}><option value="officer">Officer</option><option value="admin">Admin</option></select></label>
          <label>Department<select value={form.department} onChange={set('department')}><option value="">None</option>{deps.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}</select></label>
        </div>
        <button className="btn btn-primary">Add account</button>
      </form>
      <div>
        <div className="chips">
          {['officer', 'admin', 'citizen'].map((r) => <button key={r} className={role === r ? 'active' : ''} onClick={() => setRole(r)}>{r[0].toUpperCase() + r.slice(1)}s</button>)}
        </div>
        <div className="user-list">
          {users.map((u) => (
            <div key={u._id} className="user-row">
              <span className="avatar sm" style={{ background: u.avatarColor }}>{u.name[0]?.toUpperCase()}</span>
              <div className="grow"><strong>{u.name}</strong><span className="muted small">{u.email}{u.department ? `, ${u.department.name}` : ''}</span></div>
              <span className={`role-tag role-${u.role}`}>{u.role}</span>
              <button className="icon-btn" onClick={() => remove(u)} aria-label={`Remove ${u.name}`}>🗑️</button>
            </div>
          ))}
          {users.length === 0 && <p className="muted pad">No {role}s yet.</p>}
        </div>
      </div>
    </div>
  );
}

const TABS = [['overview', '📊 Overview'], ['complaints', '📂 Complaints'], ['departments', '🏢 Departments'], ['staff', '👥 People']];

export default function AdminDashboard() {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [deps, setDeps] = useState([]);

  const loadStats = useCallback(() => complaintService.stats().then(setStats).catch(() => {}), []);
  const loadDeps = useCallback(() => departmentService.list().then(setDeps).catch(() => {}), []);
  useEffect(() => { loadStats(); loadDeps(); }, [loadStats, loadDeps]);
  useSocket('complaint:new', loadStats);
  useSocket('complaint:updated', loadStats);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Control room</h1>
          <p className="muted">Every complaint across departments, updated live.</p>
        </div>
      </div>
      <div className="tabs" role="tablist">
        {TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>{l}</button>)}
      </div>
      {tab === 'overview' && <Overview stats={stats} />}
      {tab === 'complaints' && <ComplaintsTab deps={deps} />}
      {tab === 'departments' && <DepartmentsTab deps={deps} reload={loadDeps} />}
      {tab === 'staff' && <StaffTab deps={deps} />}
    </div>
  );
}
