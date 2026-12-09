import { fmtDate } from '../services/api';

export const STATUS_META = {
  Submitted: { color: '#5B4BDB', icon: '📨' },
  'Under Review': { color: '#E67700', icon: '🔍' },
  'In Progress': { color: '#1C7ED6', icon: '🛠️' },
  Resolved: { color: '#1E8E5A', icon: '✅' },
  Rejected: { color: '#E03131', icon: '⛔' },
};
export const PRIORITY_META = {
  Low: { color: '#2B8A3E', icon: '🌿' },
  Medium: { color: '#E67700', icon: '⚡' },
  High: { color: '#E03131', icon: '🔥' },
};

export default function StatusBadge({ status }) {
  const m = STATUS_META[status] || { color: '#64748B', icon: '•' };
  return <span className="badge" style={{ '--c': m.color }}>{m.icon} {status}</span>;
}

export function PriorityBadge({ priority }) {
  const m = PRIORITY_META[priority] || PRIORITY_META.Medium;
  return <span className="chip" style={{ '--c': m.color }}>{m.icon} {priority}</span>;
}

// Rubber-stamp style status, used where the status is the headline
export function StatusStamp({ status }) {
  const m = STATUS_META[status] || { color: '#64748B' };
  return <span key={status} className="stamp" style={{ '--c': m.color }}>{status}</span>;
}

export function StatusStepper({ status, history = [] }) {
  const steps = status === 'Rejected'
    ? ['Submitted', 'Under Review', 'Rejected']
    : ['Submitted', 'Under Review', 'In Progress', 'Resolved'];
  const current = steps.indexOf(status);
  return (
    <ol className="stepper">
      {steps.map((s, i) => {
        const done = i <= current;
        const at = [...history].reverse().find((h) => h.status === s)?.at;
        return (
          <li key={s} className={`step ${done ? 'done' : ''} ${i === current ? 'current' : ''}`} style={{ '--c': STATUS_META[s].color }}>
            <span className="dot">{done ? STATUS_META[s].icon : i + 1}</span>
            <span className="step-label">{s}</span>
            {at && <small>{fmtDate(at)}</small>}
          </li>
        );
      })}
    </ol>
  );
}
