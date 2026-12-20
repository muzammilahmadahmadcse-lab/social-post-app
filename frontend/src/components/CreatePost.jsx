import { useRef, useState } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';
import { CloseIcon, ImageIcon } from './Icons';

const MAX_CHARS = 2000;

// Resize and compress the image client-side so the data URL stays small
function compress(file, maxW = 1000) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, maxW / img.width);
      const c = document.createElement('canvas');
      c.width = img.width * scale;
      c.height = img.height * scale;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.78));
    };
    img.onerror = reject;
    img.src = url;
  });
}

export default function CreatePost({ onCreated, inputRef }) {
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [image, setImage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();

  const clearImage = () => {
    setImage('');
    if (fileRef.current) fileRef.current.value = '';
  };

  const pick = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    if (!f.type.startsWith('image/')) return setError('Please choose an image file');
    try {
      setError('');
      setImage(await compress(f));
    } catch {
      setError('Could not read that image');
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim() && !image) return setError('Write something or add a photo');
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/posts', { text, image });
      onCreated(data);
      setText('');
      clearImage();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  const canPost = (text.trim() || image) && !loading;

  return (
    <form className="card composer" onSubmit={submit}>
      <div className="row top">
        <Avatar name={user.username} />
        <textarea
          ref={inputRef}
          placeholder={`What's on your mind, ${user.username}?`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={2}
          maxLength={MAX_CHARS}
        />
      </div>

      {image && (
        <div className="preview">
          <img src={image} alt="Selected" />
          <button type="button" className="preview-x" onClick={clearImage} aria-label="Remove photo"><CloseIcon size={16} /></button>
        </div>
      )}
      {error && <div className="error">{error}</div>}

      <div className="composer-bar">
        <label className="chip">
          <ImageIcon size={18} /> Photo
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={pick} />
        </label>
        <div className="row">
          {text.length > MAX_CHARS * 0.8 && <span className="muted small-text">{MAX_CHARS - text.length}</span>}
          <button className="btn btn-pill" disabled={!canPost}>{loading ? 'Posting…' : 'Post'}</button>
        </div>
      </div>
    </form>
  );
}
