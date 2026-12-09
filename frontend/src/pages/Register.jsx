import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from '../components/Notification';

const strength = (p) => [/.{8,}/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter((r) => r.test(p)).length;
const LEVELS = [['Too short', '#E03131'], ['Weak', '#E03131'], ['Fair', '#E67700'], ['Good', '#1C7ED6'], ['Strong', '#1E8E5A']];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const score = form.password.length < 6 ? 0 : strength(form.password);

  const submit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast('Password must be at least 6 characters', 'error');
    if (form.password !== form.confirm) return toast('The two passwords don’t match', 'error');
    setBusy(true);
    try {
      const { confirm, ...data } = form;
      await register(data);
      toast('Account created. You can raise your first complaint now.', 'success');
      navigate('/submit');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <div className="auth-emoji">🪪</div>
        <h2>Create your account</h2>
        <p className="muted">Citizens sign up here. Officer accounts are created by the admin.</p>
        <label>Full name<input required value={form.name} onChange={set('name')} autoComplete="name" /></label>
        <div className="grid-2">
          <label>Email<input type="email" required value={form.email} onChange={set('email')} autoComplete="email" /></label>
          <label>Mobile<input type="tel" pattern="[0-9+ ]{10,15}" value={form.phone} onChange={set('phone')} autoComplete="tel" /></label>
        </div>
        <label>Password<input type="password" required value={form.password} onChange={set('password')} autoComplete="new-password" /></label>
        {form.password && (
          <div className="meter" style={{ '--c': LEVELS[score][1] }}>
            <div style={{ width: `${(score / 4) * 100}%` }} /><span>{LEVELS[score][0]}</span>
          </div>
        )}
        <label>Confirm password<input type="password" required value={form.confirm} onChange={set('confirm')} autoComplete="new-password" /></label>
        <button className="btn btn-primary full" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
        <p className="muted center">Already registered? <Link to="/login">Log in</Link></p>
      </form>
    </div>
  );
}
