import axios from 'axios';

const defaultApiUrl = import.meta.env.PROD
  ? 'https://sci-backend-1-sd3l.onrender.com/api'
  : '/api';
const apiBaseUrl = (import.meta.env.VITE_API_URL || defaultApiUrl).replace(/\/+$/, '');
export const apiOrigin = apiBaseUrl.replace(/\/api$/, '');
export const assetUrl = (url) => (url?.startsWith('/uploads/') && apiOrigin ? `${apiOrigin}${url}` : url);

const api = axios.create({ baseURL: apiBaseUrl, withCredentials: true });

// Surface the server's message instead of axios' generic one
api.interceptors.response.use(
  (res) => res,
  (err) => {
    err.message = err.response?.data?.message || (err.request ? 'Cannot reach the server. Is the backend running?' : err.message);
    return Promise.reject(err);
  }
);

export default api;

export const CATEGORIES = ['Water Supply', 'Electricity', 'Roads', 'Sanitation', 'Public Health', 'Education',
  'Transport', 'Revenue & Certificates', 'Police', 'Other'];
export const STATUSES = ['Submitted', 'Under Review', 'In Progress', 'Resolved', 'Rejected'];
export const PRIORITIES = ['Low', 'Medium', 'High'];

export const CATEGORY_META = {
  'Water Supply': { icon: '💧', color: '#1C7ED6' },
  Electricity: { icon: '⚡', color: '#F2A516' },
  Roads: { icon: '🛣️', color: '#E8590C' },
  Sanitation: { icon: '🧹', color: '#2B8A3E' },
  'Public Health': { icon: '🏥', color: '#D6336C' },
  Education: { icon: '📚', color: '#5B4BDB' },
  Transport: { icon: '🚌', color: '#0F5E63' },
  'Revenue & Certificates': { icon: '📜', color: '#9C36B5' },
  Police: { icon: '🚓', color: '#364FC7' },
  Other: { icon: '📌', color: '#64748B' },
};

export const fmtDate = (d) =>
  d ? new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '';

export const timeAgo = (d) => {
  const s = Math.floor((Date.now() - new Date(d)) / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60); if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60); if (h < 24) return `${h} hr ago`;
  const days = Math.floor(h / 24); if (days < 30) return `${days} day${days > 1 ? 's' : ''} ago`;
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};
