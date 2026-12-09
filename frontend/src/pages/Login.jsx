import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth, homeFor } from '../context/AuthContext';
import { toast } from '../components/Notification';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const u = await login(form);
      toast(`Welcome back, ${u.name.split(' ')[0]}`, 'success');
      navigate(location.state?.from || homeFor(u), { replace: true });
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <div className="auth-emoji">🔐</div>
        <h2>Log in</h2>
        <p className="muted">Pick up where you left off.</p>
        <label>Email<input type="email" required autoComplete="email" value={form.email} onChange={set('email')} /></label>
        <label>Password
          <div className="pw">
            <input type={show ? 'text' : 'password'} required autoComplete="current-password" value={form.password} onChange={set('password')} />
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? '🙈' : '👁️'}</button>
          </div>
        </label>
        <button className="btn btn-primary full" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
        <p className="muted center">New here? <Link to="/register">Create an account</Link></p>
        <div className="demo-box">
          <strong>Demo accounts</strong> (after <code>npm run seed</code>)
          {[['admin@gov.in', 'Admin@123'], ['officer@gov.in', 'Officer@123'], ['citizen@demo.in', 'Citizen@123']].map(([e, p]) => (
            <button type="button" key={e} className="demo-fill" onClick={() => setForm({ email: e, password: p })}>{e}</button>
          ))}
        </div>
      </form>
    </div>
  );
}
