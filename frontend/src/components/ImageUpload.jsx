import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from './Notification';

export default function ImageUpload({ file, onChange }) {
  const [drag, setDrag] = useState(false);
  const input = useRef(null);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const pick = (f) => {
    if (!f) return;
    if (!f.type.startsWith('image/')) return toast('Choose an image file (JPG, PNG or WEBP)', 'error');
    if (f.size > 5 * 1024 * 1024) return toast('Image must be under 5 MB', 'error');
    onChange(f);
  };

  return (
    <div
      className={`dropzone ${drag ? 'drag' : ''} ${preview ? 'has-file' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files[0]); }}
      onClick={() => input.current.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && input.current.click()}
    >
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files[0])} />
      {preview ? (
        <div className="preview">
          <img src={preview} alt="Selected proof" />
          <div>
            <strong>{file.name}</strong>
            <p className="muted small">{(file.size / 1024).toFixed(0)} KB</p>
            <button type="button" className="btn btn-ghost sm" onClick={(e) => { e.stopPropagation(); onChange(null); }}>Remove photo</button>
          </div>
        </div>
      ) : (
        <>
          <div className="dz-icon">📷</div>
          <p><strong>Drop a photo here</strong> or click to choose one</p>
          <p className="muted small">JPG, PNG or WEBP, up to 5 MB</p>
        </>
      )}
    </div>
  );
}
