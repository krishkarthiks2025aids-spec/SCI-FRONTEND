import { useState } from 'react';
import { Link } from 'react-router-dom';
import { complaintService } from '../services/complaintService';
import { CATEGORIES, CATEGORY_META, PRIORITIES } from '../services/api';
import { PRIORITY_META } from '../components/StatusBadge';
import ImageUpload from '../components/ImageUpload';
import { toast } from '../components/Notification';

const EMPTY = { title: '', description: '', category: '', location: '', priority: 'Medium' };

export default function SubmitComplaint() {
  const [form, setForm] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [ai, setAi] = useState(null);
  const [thinking, setThinking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const suggest = async () => {
    setThinking(true);
    try {
      const r = await complaintService.analyze({ title: form.title, description: form.description });
      setAi(r);
      setForm((f) => ({ ...f, category: r.category, priority: r.priority }));
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setThinking(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.category) return toast('Choose a category so the complaint reaches the right department', 'error');
    setBusy(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (file) fd.append('image', file);
    try {
      setDone(await complaintService.create(fd));
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="page narrow">
        <div className="success-card">
          <div className="confetti" aria-hidden>{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ '--i': i }} />)}</div>
          <div className="success-icon">🎉</div>
          <h1>Complaint submitted</h1>
          <p className="muted">Keep this ID. Anyone can use it to check progress.</p>
          <button className="big-id" onClick={() => { navigator.clipboard?.writeText(done.complaintId); toast('Complaint ID copied', 'success'); }}>
            {done.complaintId} <small>Copy</small>
          </button>
          <div className="row gap center-row">
            <Link to={`/complaints/${done._id}`} className="btn btn-primary">View complaint</Link>
            <button className="btn btn-ghost" onClick={() => { setDone(null); setForm(EMPTY); setFile(null); setAi(null); }}>Raise another</button>
          </div>
        </div>
      </div>
    );
  }

  const canSuggest = `${form.title} ${form.description}`.trim().length >= 12;

  return (
    <div className="page narrow">
      <div className="page-head">
        <div>
          <h1>Raise a complaint</h1>
          <p className="muted">Describe what’s wrong and where. A photo helps the officer act faster.</p>
        </div>
      </div>
      <form className="panel form" onSubmit={submit}>
        <label>What’s the problem?
          <input required maxLength={120} placeholder="e.g. No water supply in Ward 12 for 3 days" value={form.title} onChange={(e) => set('title', e.target.value)} />
        </label>
        <label>Details
          <textarea required rows={5} maxLength={3000} placeholder="When did it start, who is affected, anything you’ve already tried…" value={form.description} onChange={(e) => set('description', e.target.value)} />
          <span className="counter">{form.description.length}/3000</span>
        </label>

        <div className="ai-row">
          <button type="button" className="btn btn-ai" onClick={suggest} disabled={!canSuggest || thinking}>
            {thinking ? <span className="spinner" /> : '✨'} {thinking ? 'Reading your complaint…' : 'Suggest category and urgency'}
          </button>
          {ai && (
            <div className="ai-card">
              <strong>Suggested: {CATEGORY_META[ai.category]?.icon} {ai.category}, {ai.priority} urgency</strong>
              {ai.tips && <p className="muted small">{ai.tips}</p>}
            </div>
          )}
        </div>

        <fieldset>
          <legend>Category</legend>
          <div className="cat-grid">
            {CATEGORIES.map((c) => (
              <button type="button" key={c} className={`cat-tile ${form.category === c ? 'active' : ''}`} style={{ '--c': CATEGORY_META[c].color }} onClick={() => set('category', c)} aria-pressed={form.category === c}>
                <span>{CATEGORY_META[c].icon}</span>{c}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid-2">
          <label>Location or landmark
            <input maxLength={200} placeholder="Street, ward, nearest landmark" value={form.location} onChange={(e) => set('location', e.target.value)} />
          </label>
          <fieldset>
            <legend>How urgent is it?</legend>
            <div className="seg">
              {PRIORITIES.map((p) => (
                <button type="button" key={p} className={form.priority === p ? 'active' : ''} style={{ '--c': PRIORITY_META[p].color }} onClick={() => set('priority', p)}>
                  {PRIORITY_META[p].icon} {p}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <fieldset>
          <legend>Photo proof (optional)</legend>
          <ImageUpload file={file} onChange={setFile} />
        </fieldset>

        <button className="btn btn-primary lg full" disabled={busy}>{busy ? 'Submitting…' : 'Submit complaint'}</button>
      </form>
    </div>
  );
}
