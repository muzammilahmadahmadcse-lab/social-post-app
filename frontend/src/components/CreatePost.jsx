import { useRef, useState } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';

// Resize and compress the image client-side so the data URL stays small
function compress(file, maxW = 900) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxW / img.width);
      const c = document.createElement('canvas');
      c.width = img.width * scale;
      c.height = img.height * scale;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL('image/jpeg', 0.75));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export default function CreatePost({ onCreated }) {
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [image, setImage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();

  const pick = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      setImage(await compress(f));
    } catch {
      setError('Could not read that image');
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim() && !image) return setError('Write something or add an image');
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/posts', { text, image });
      onCreated(data);
      setText('');
      setImage('');
      if (fileRef.current) fileRef.current.value = '';
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="card" onSubmit={submit}>
      <div className="row top">
        <Avatar name={user.username} />
        <textarea placeholder="What's on your mind?" value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={2000} />
      </div>
      {image && (
        <div className="preview">
          <img src={image} alt="preview" />
          <button type="button" className="x" onClick={() => { setImage(''); fileRef.current.value = ''; }}>✕</button>
        </div>
      )}
      {error && <div className="error">{error}</div>}
      <div className="row between">
        <label className="link-btn">
          🖼️ Photo
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={pick} />
        </label>
        <button className="btn small" disabled={loading}>{loading ? 'Posting…' : 'Post'}</button>
      </div>
    </form>
  );
}
