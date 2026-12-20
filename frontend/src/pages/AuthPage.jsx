import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api';
import PasswordInput from '../components/PasswordInput';
import { MailIcon, UserIcon } from '../components/Icons';

export default function AuthPage({ mode }) {
  const { authenticate } = useAuth();
  const signup = mode === 'signup';
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authenticate(mode, form);
    } catch (err) {
      setError(errMsg(err));
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-hero">
        <div className="logo-badge">S</div>
        <h1>SocialPlanet</h1>
        <p>Share moments, like and comment with everyone.</p>
      </div>

      <form className="auth-card" onSubmit={submit}>
        <h2>{signup ? 'Create account' : 'Welcome back 👋'}</h2>
        <p className="muted">{signup ? 'Sign up to start posting' : 'Log in to continue to your feed'}</p>

        {signup && (
          <div className="input-group">
            <UserIcon className="input-icon" size={18} />
            <input placeholder="Username" value={form.username} onChange={set('username')} required minLength={3} maxLength={30} autoComplete="username" />
          </div>
        )}
        <div className="input-group">
          <MailIcon className="input-icon" size={18} />
          <input type="email" placeholder="Email address" value={form.email} onChange={set('email')} required autoComplete="email" />
        </div>
        <PasswordInput value={form.password} onChange={set('password')} placeholder={signup ? 'Password (min 6 characters)' : 'Password'} />

        {error && <div className="error">{error}</div>}
        <button className="btn btn-block" disabled={loading}>
          {loading ? 'Please wait…' : signup ? 'Sign up' : 'Log in'}
        </button>
        <p className="muted center">
          {signup ? 'Already have an account? ' : "Don't have an account? "}
          <Link to={signup ? '/login' : '/signup'}>{signup ? 'Log in' : 'Sign up'}</Link>
        </p>
      </form>
    </div>
  );
}
