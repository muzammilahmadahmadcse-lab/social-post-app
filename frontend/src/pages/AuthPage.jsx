import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api';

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
      <form className="card auth-card" onSubmit={submit}>
        <h1 className="brand">Social<span>Planet</span></h1>
        <p className="muted">{signup ? 'Create your account' : 'Welcome back'}</p>
        {signup && <input placeholder="Username" value={form.username} onChange={set('username')} required minLength={3} />}
        <input type="email" placeholder="Email" value={form.email} onChange={set('email')} required />
        <input type="password" placeholder="Password (min 6)" value={form.password} onChange={set('password')} required minLength={6} />
        {error && <div className="error">{error}</div>}
        <button className="btn" disabled={loading}>{loading ? 'Please wait…' : signup ? 'Sign up' : 'Log in'}</button>
        <p className="muted center">
          {signup ? 'Already have an account? ' : "Don't have an account? "}
          <Link to={signup ? '/login' : '/signup'}>{signup ? 'Log in' : 'Sign up'}</Link>
        </p>
      </form>
    </div>
  );
}
