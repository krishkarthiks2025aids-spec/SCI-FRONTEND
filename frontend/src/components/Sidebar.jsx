import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LINKS = {
  citizen: [
    ['/dashboard', '🏠', 'Dashboard'],
    ['/submit', '✍️', 'Raise a complaint'],
    ['/my-complaints', '📂', 'My complaints'],
    ['/track', '🔎', 'Track by ID'],
  ],
  officer: [
    ['/officer', '🧰', 'My work queue'],
    ['/track', '🔎', 'Track by ID'],
  ],
  admin: [
    ['/admin', '📊', 'Control room'],
    ['/track', '🔎', 'Track by ID'],
  ],
};

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <>
      <div className={`scrim ${open ? 'show' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="side-user">
          <span className="avatar" style={{ background: user.avatarColor }}>{user.name[0]?.toUpperCase()}</span>
          <div>
            <strong>{user.name}</strong>
            <span className={`role-tag role-${user.role}`}>{user.role}</span>
          </div>
        </div>
        <nav>
          {LINKS[user.role].map(([to, icon, label]) => (
            <NavLink key={to} to={to} onClick={onClose} end>
              <span className="side-icon">{icon}</span>{label}
            </NavLink>
          ))}
          <NavLink to="/profile" onClick={onClose}><span className="side-icon">👤</span>Profile</NavLink>
        </nav>
        <button className="btn btn-ghost full" onClick={async () => { await logout(); navigate('/'); }}>Log out</button>
      </aside>
    </>
  );
}
