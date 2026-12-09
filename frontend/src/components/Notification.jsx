import { useCallback, useEffect, useState } from 'react';
import useSocket from '../hooks/useSocket';

// Fire a toast from anywhere: toast('Saved', 'success')
export const toast = (message, type = 'info', title) =>
  window.dispatchEvent(new CustomEvent('app:toast', { detail: { message, type, title } }));

const ICONS = { success: '✅', error: '⚠️', info: '💬', live: '🔔' };

export default function Notification() {
  const [items, setItems] = useState([]);

  const push = useCallback((t) => {
    const id = `${Date.now()}-${Math.random()}`;
    setItems((s) => [...s.slice(-3), { id, ...t }]);
    setTimeout(() => setItems((s) => s.filter((x) => x.id !== id)), 4800);
  }, []);

  useEffect(() => {
    const h = (e) => push(e.detail);
    window.addEventListener('app:toast', h);
    return () => window.removeEventListener('app:toast', h);
  }, [push]);

  useSocket('notification', (n) => push({ type: 'live', title: n.title, message: n.message }));

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {items.map((t) => (
        <button key={t.id} className={`toast toast-${t.type}`} onClick={() => setItems((s) => s.filter((x) => x.id !== t.id))}>
          <span className="toast-icon">{ICONS[t.type] || '💬'}</span>
          <span>
            {t.title && <strong>{t.title}</strong>}
            <span className="toast-msg">{t.message}</span>
          </span>
        </button>
      ))}
    </div>
  );
}
