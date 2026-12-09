import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, homeFor } from '../context/AuthContext';
import { StatusStamp, STATUS_META } from '../components/StatusBadge';
import { CATEGORY_META } from '../services/api';

const DEMO_STEPS = ['Submitted', 'Under Review', 'In Progress', 'Resolved'];
const DEMO_NOTES = [
  'Received at the ward office.',
  'Checked by the Electricity Board.',
  'Lineman sent with a new lamp.',
  'Light replaced. Rate the work.',
];

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cid, setCid] = useState('');
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(true);

  // The demo ticket walks through the workflow until someone clicks a stage
  useEffect(() => {
    if (!auto || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setStep((s) => (s + 1) % DEMO_STEPS.length), 2200);
    return () => clearInterval(t);
  }, [auto]);

  const cta = user ? (user.role === 'citizen' ? '/submit' : homeFor(user)) : '/register';

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-text">
          <h1>Report a civic problem once. Watch it move until it’s fixed.</h1>
          <p className="lead">
            Broken street light, no water, a certificate stuck for weeks: raise it from your phone with a photo,
            get a complaint ID, and follow every hand-off between offices.
          </p>
          <div className="row gap wrap">
            <Link to={cta} className="btn btn-primary lg">{user ? 'Open my desk' : 'Raise a complaint'}</Link>
            <Link to="/track" className="btn btn-ghost lg">Track an ID</Link>
          </div>
          <form className="track-inline" onSubmit={(e) => { e.preventDefault(); if (cid.trim()) navigate(`/track?id=${encodeURIComponent(cid.trim())}`); }}>
            <input aria-label="Complaint ID" placeholder="Paste a complaint ID, like CMP-20261208-K4Q2Z" value={cid} onChange={(e) => setCid(e.target.value)} />
            <button className="btn btn-dark">Track</button>
          </form>
        </div>

        <div className="ticket" aria-label="Example complaint moving through each stage">
          <div className="ticket-head">
            <span className="cc-icon" style={{ '--accent': CATEGORY_META.Electricity.color }}>⚡</span>
            <div>
              <code className="cid">CMP-20261208-K4Q2Z</code>
              <h3>Street light out near the bus stand</h3>
            </div>
          </div>
          <div className="ticket-body">
            <StatusStamp status={DEMO_STEPS[step]} />
            <p className="ticket-note">{DEMO_NOTES[step]}</p>
          </div>
          <div className="ticket-steps" role="tablist">
            {DEMO_STEPS.map((s, i) => (
              <button
                key={s}
                role="tab"
                aria-selected={i === step}
                className={i <= step ? 'on' : ''}
                style={{ '--c': STATUS_META[s].color }}
                onClick={() => { setAuto(false); setStep(i); }}
              >
                <span>{STATUS_META[s].icon}</span>{s}
              </button>
            ))}
          </div>
          <div className="ticket-perf" aria-hidden />
        </div>
      </section>

      <section className="cat-strip" aria-label="What you can report">
        {Object.entries(CATEGORY_META).map(([name, m]) => (
          <span key={name} className="cat-pill" style={{ '--c': m.color }}>{m.icon} {name}</span>
        ))}
      </section>

      <section className="split">
        <div>
          <h2>Why people use it</h2>
          <ul className="reasons">
            <li><b style={{ '--c': '#1C7ED6' }}>📷</b><div><strong>Proof travels with the complaint</strong><p className="muted">Attach a photo and location so the officer sees what you saw.</p></div></li>
            <li><b style={{ '--c': '#D6336C' }}>🔔</b><div><strong>Updates arrive by themselves</strong><p className="muted">Each status change and officer reply is pushed to you live.</p></div></li>
            <li><b style={{ '--c': '#F2A516' }}>✨</b><div><strong>The right desk, first time</strong><p className="muted">The assistant suggests a category so the complaint reaches the right department.</p></div></li>
            <li><b style={{ '--c': '#1E8E5A' }}>⭐</b><div><strong>Your rating counts</strong><p className="muted">Rate each resolution. Departments see their average.</p></div></li>
          </ul>
        </div>
        <div className="how">
          <h2>What happens after you submit</h2>
          <ol className="flow">
            {DEMO_STEPS.map((s, i) => (
              <li key={s} style={{ '--c': STATUS_META[s].color }}>
                <span className="flow-dot">{STATUS_META[s].icon}</span>
                <div><strong>{s}</strong><p className="muted">{[
                  'You get a complaint ID straight away.',
                  'An admin checks it and sets the priority.',
                  'The department’s officer works on it and replies.',
                  'You confirm the fix and rate it.',
                ][i]}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
