import { Link } from 'react-router-dom';
import StatusBadge, { PriorityBadge } from './StatusBadge';
import { assetUrl, CATEGORY_META, timeAgo } from '../services/api';

export default function ComplaintCard({ c }) {
  const meta = CATEGORY_META[c.category] || CATEGORY_META.Other;
  return (
    <Link to={`/complaints/${c._id}`} className="complaint-card" style={{ '--accent': meta.color }}>
      <div className="cc-top">
        <span className="cc-icon" aria-hidden>{meta.icon}</span>
        <code className="cid">{c.complaintId}</code>
        <StatusBadge status={c.status} />
      </div>
      {c.image && <img src={assetUrl(c.image)} alt="" className="cc-img" loading="lazy" />}
      <h3>{c.title}</h3>
      <p className="muted">{c.description.length > 110 ? `${c.description.slice(0, 110)}…` : c.description}</p>
      <div className="cc-foot">
        <PriorityBadge priority={c.priority} />
        <span className="muted small">{c.category}</span>
        <span className="muted small push">{timeAgo(c.createdAt)}</span>
      </div>
    </Link>
  );
}
