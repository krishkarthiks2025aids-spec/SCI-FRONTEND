import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { toast } from '../components/Notification';
import { fmtDate } from '../services/api';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, phone: user.phone || '', address: user.address || '' });
  const [pw, setPw] = useState({ password: '', confirm: '' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { setUser(await authService.updateProfile(form)); toast('Profile saved', 'success'); }
    catch (err) { toast(err.message, 'error'); } finally { setBusy(false); }
  };
  const changePw = async (e) => {
    e.preventDefault();
    if (pw.password.length < 6) return toast('Password must be at least 6 characters', 'error');
    if (pw.password !== pw.confirm) return toast('The two passwords don’t match', 'error');
    try { await authService.updateProfile({ password: pw.password }); setPw({ password: '', confirm: '' }); toast('Password changed', 'success'); }
    catch (err) { toast(err.message, 'error'); }
  };

  return (
    <div className="page narrow">
      <div className="profile-head" style={{ '--c': user.avatarColor }}>
        <span className="avatar xl" style={{ background: user.avatarColor }}>{user.name[0]?.toUpperCase()}</span>
        <div>
          <h1>{user.name}</h1>
          <p className="muted">{user.email}</p>
          <div className="row gap"><span className={`role-tag role-${user.role}`}>{user.role}</span>{user.department && <span className="chip" style={{ '--c': user.department.color }}>🏢 {user.department.name}</span>}</div>
          <p className="muted small">Member since {fmtDate(user.createdAt)}</p>
        </div>
      </div>
      <form className="panel form" onSubmit={save}>
        <h3>Your details</h3>
        <label>Full name<input required value={form.name} onChange={set('name')} /></label>
        <label>Mobile<input type="tel" value={form.phone} onChange={set('phone')} /></label>
        <label>Address<textarea rows={2} value={form.address} onChange={set('address')} /></label>
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save details'}</button>
      </form>
      <form className="panel form" onSubmit={changePw}>
        <h3>Change password</h3>
        <div className="grid-2">
          <label>New password<input type="password" value={pw.password} onChange={(e) => setPw({ ...pw, password: e.target.value })} autoComplete="new-password" /></label>
          <label>Confirm<input type="password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} autoComplete="new-password" /></label>
        </div>
        <button className="btn btn-ghost">Change password</button>
      </form>
    </div>
  );
}
