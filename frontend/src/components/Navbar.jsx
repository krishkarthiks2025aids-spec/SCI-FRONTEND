import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth, homeFor } from '../context/AuthContext';
import { notificationService } from '../services/complaintService';
import { timeAgo } from '../services/api';
import useSocket from '../hooks/useSocket';

export default function Navbar({ onMenu }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [notes, setNotes] = useState([]);
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark');
  const box = useRef(null);

  useEffect(() => {
    if (user) notificationService.list().then(setNotes).catch(() => {});
    else setNotes([]);
  }, [user]);

  useSocket('notification', (n) => setNotes((s) => [n, ...s].slice(0, 50)));

  useEffect(() => {
    const close = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const unread = notes.filter((n) => !n.read).length;

  const toggleTheme = () => {
    const next = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('theme', next);
    setDark(!dark);
  };

  const openNote = async (n) => {
    setOpen(false);
    if (!n.read) {
      notificationService.read(n._id).catch(() => {});
      setNotes((s) => s.map((x) => (x._id === n._id ? { ...x, read: true } : x)));
    }
    if (n.complaint) navigate(`/complaints/${n.complaint}`);
  };

  const readAll = async () => {
    await notificationService.readAll().catch(() => {});
    setNotes((s) => s.map((x) => ({ ...x, read: true })));
  };

  return (
    <header className="navbar">
      {user && <button className="icon-btn menu-btn" onClick={onMenu} aria-label="Open menu">☰</button>}
      <Link to={user ? homeFor(user) : '/'} className="brand">
        <span className="brand-mark">🏛️</span>
        <span>JanSeva <em>Desk</em></span>
      </Link>
      <nav className="nav-links">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/track">Track a complaint</NavLink>
      </nav>
      <div className="nav-actions">
        <button className="icon-btn" onClick={toggleTheme} aria-label="Switch colour theme">{dark ? '🌞' : '🌙'}</button>
        {user ? (
          <>
            <div className="bell-wrap" ref={box}>
              <button className="icon-btn" onClick={() => setOpen((o) => !o)} aria-label={`${unread} unread notifications`}>
                🔔{unread > 0 && <span key={unread} className="bell-count">{unread > 9 ? '9+' : unread}</span>}
              </button>
              {open && (
                <div className="dropdown">
                  <div className="dropdown-head">
                    <strong>Notifications</strong>
                    {unread > 0 && <button className="link-btn" onClick={readAll}>Mark all read</button>}
                  </div>
                  {notes.length === 0 && <p className="muted pad">Updates on your complaints will appear here.</p>}
                  {notes.slice(0, 12).map((n) => (
                    <button key={n._id} className={`note ${n.read ? '' : 'unread'}`} onClick={() => openNote(n)}>
                      <strong>{n.title}</strong>
                      <span>{n.message}</span>
                      <small>{timeAgo(n.createdAt)}</small>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <Link to="/profile" className="avatar sm" style={{ background: user.avatarColor }} title={user.name}>
              {user.name[0]?.toUpperCase()}
            </Link>
            <button className="btn btn-ghost sm hide-sm" onClick={async () => { await logout(); navigate('/'); }}>Log out</button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-ghost sm">Log in</Link>
            <Link to="/register" className="btn btn-primary sm">Sign up</Link>
          </>
        )}
      </div>
    </header>
  );
}
