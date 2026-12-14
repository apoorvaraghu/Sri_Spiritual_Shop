import React, { useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';
import '../styles/AuthModal.css';

const AuthModal = ({ initialMode = 'login', onClose }) => {
  const { signup, login, loginWithGoogle } = useAuth();
  const [isSignup, setIsSignup] = useState(initialMode === 'signup');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError('');

    if (!form.email || !form.password) {
      setError('Email and password are required');
      return;
    }

    setLoading(true);
    try {
      if (isSignup) {
        await signup({ name: form.name, email: form.email, password: form.password });
      } else {
        await login({ email: form.email, password: form.password });
      }
      onClose && onClose();
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-overlay" onClick={onClose}>
      <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
        <button className="auth-close" onClick={onClose} aria-label="Close">×</button>

        <h2 className="auth-title">{isSignup ? 'Create your account' : 'Welcome back'}</h2>
        <p className="auth-subtitle">
          {isSignup
            ? 'Sign up to track orders and check out faster'
            : 'Sign in to continue to Sri Spiritual Shop'}
        </p>

        <form className="auth-form" onSubmit={submit}>
          {isSignup && (
            <div className="auth-field">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Your name"
              />
            </div>
          )}

          <div className="auth-field">
            <label>Email *</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="auth-field">
            <label>Password *</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder={isSignup ? 'At least 6 characters' : 'Your password'}
              required
            />
          </div>

          {error && <div className="auth-error">{error}</div>}

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? 'Please wait…' : isSignup ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <div className="auth-divider"><span>or</span></div>

        <div className="auth-google">
          <GoogleLogin
            onSuccess={async (credentialResponse) => {
              setError('');
              try {
                await loginWithGoogle(credentialResponse.credential);
                onClose && onClose();
              } catch (err) {
                setError(err.message || 'Google sign-in failed');
              }
            }}
            onError={() => setError('Google sign-in failed. Please try again.')}
            width="320"
          />
        </div>

        <p className="auth-switch">
          {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button type="button" onClick={() => { setError(''); setIsSignup(!isSignup); }}>
            {isSignup ? 'Sign in' : 'Sign up'}
          </button>
        </p>
      </div>
    </div>
  );
};

export default AuthModal;
