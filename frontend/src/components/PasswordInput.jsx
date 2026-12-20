import { useState } from 'react';
import { EyeIcon, EyeOffIcon, LockIcon } from './Icons';

// Password field with a show/hide toggle
export default function PasswordInput({ value, onChange, placeholder = 'Password' }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="input-group">
      <LockIcon className="input-icon" size={18} />
      <input
        type={visible ? 'text' : 'password'}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required
        minLength={6}
        autoComplete="current-password"
      />
      <button
        type="button"
        className="eye-btn"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        title={visible ? 'Hide password' : 'Show password'}
      >
        {visible ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
      </button>
    </div>
  );
}
