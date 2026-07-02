import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useNotification } from '../context/NotificationContext';

export default function Register() {
  const { registerStudent } = useData();
  const { toast } = useNotification();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Full name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'At least 6 characters';
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    const result = registerStudent({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      password: form.password,
    });
    setLoading(false);
    if (result.success) {
      setDone(true);
      toast.success('Registration successful! Awaiting approval.');
    } else {
      toast.error(result.error);
      setErrors({ email: result.error });
    }
  };

  if (done) {
    return (
      <div className="auth-page">
        <div className="auth-left">
          <div className="auth-left-decorations">
            <div className="auth-blob auth-blob-1" />
            <div className="auth-blob auth-blob-2" />
          </div>
          <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
            <span style={{ fontSize: '5rem' }}>⭐</span>
            <h1 style={{ color: 'white', fontFamily: 'var(--font-primary)', fontSize: '3rem', fontWeight: 900, margin: '1rem 0 0' }}>EUNOIA</h1>
          </div>
        </div>
        <div className="auth-right">
          <div className="auth-form" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '5rem', marginBottom: '1rem' }}>🎉</div>
            <h2 className="auth-title">Registration Successful!</h2>
            <p style={{ color: 'var(--gray-500)', marginBottom: '1.5rem', lineHeight: 1.7 }}>
              Welcome to EUNOIA! Your account is <strong>pending admin approval</strong>.
              You&apos;ll be able to login once an admin verifies your account.
            </p>
            <div style={{ background: 'var(--gold-100)', border: '1px solid var(--gold-300)', borderRadius: 'var(--radius-lg)', padding: '1rem', marginBottom: '2rem', textAlign: 'left' }}>
              <p style={{ fontWeight: 700, color: 'var(--gold-600)', marginBottom: '0.5rem' }}>⏳ What happens next?</p>
              <ul style={{ paddingLeft: '1.2rem', color: 'var(--gray-700)', fontSize: '0.875rem', lineHeight: 2 }}>
                <li>Admin reviews your registration</li>
                <li>Your account gets approved</li>
                <li>You can log in and start learning!</li>
              </ul>
            </div>
            <button className="btn btn-primary btn-lg w-full" style={{ justifyContent: 'center' }} onClick={() => navigate('/login')}>
              🚀 Go to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-left-decorations">
          <div className="auth-blob auth-blob-1" />
          <div className="auth-blob auth-blob-2" />
        </div>
        <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 400 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '5rem' }}>⭐</span>
            <h1 style={{ fontFamily: 'var(--font-primary)', fontSize: '3rem', fontWeight: 900, color: 'white', margin: 0 }}>EUNOIA</h1>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
              Online Learning Management System
            </p>
          </div>
          <p className="auth-tagline" style={{ marginTop: '2rem' }}>
            Start Your <span>Learning</span> Journey
          </p>
          <div className="auth-features" style={{ marginTop: '2rem' }}>
            {[
              { icon: '📚', text: 'Access premium courses' },
              { icon: '🎓', text: 'Get certified upon completion' },
              { icon: '📊', text: 'Track your progress' },
              { icon: '💬', text: 'Join a vibrant community' },
            ].map(f => (
              <div key={f.text} className="auth-feature">
                <div className="auth-feature-icon">{f.icon}</div>
                <span>{f.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="auth-right" style={{ overflowY: 'auto' }}>
        <div className="auth-form">
          <h2 className="auth-title">Create Account ✨</h2>
          <p className="auth-subtitle">Join thousands of learners today</p>

          <form onSubmit={handleSubmit} noValidate>
            {/* Full Name */}
            <div className="form-group">
              <label className="form-label" htmlFor="reg-name">Full Name</label>
              <div className="input-with-icon">
                <span className="input-icon">👤</span>
                <input id="reg-name" type="text" className={`form-input ${errors.name ? 'error' : ''}`}
                  placeholder="John Doe"
                  value={form.name}
                  onChange={e => { setForm(f => ({ ...f, name: e.target.value })); setErrors(x => ({ ...x, name: '' })); }}
                />
              </div>
              {errors.name && <span className="form-error">⚠ {errors.name}</span>}
            </div>

            {/* Email */}
            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">Email Address</label>
              <div className="input-with-icon">
                <span className="input-icon">✉️</span>
                <input id="reg-email" type="email" className={`form-input ${errors.email ? 'error' : ''}`}
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={e => { setForm(f => ({ ...f, email: e.target.value })); setErrors(x => ({ ...x, email: '' })); }}
                />
              </div>
              {errors.email && <span className="form-error">⚠ {errors.email}</span>}
            </div>

            {/* Phone */}
            <div className="form-group">
              <label className="form-label" htmlFor="reg-phone">Phone Number <span style={{ color: 'var(--gray-400)', fontWeight: 400 }}>(optional)</span></label>
              <div className="input-with-icon">
                <span className="input-icon">📱</span>
                <input id="reg-phone" type="tel" className="form-input"
                  placeholder="+1 555-0000"
                  value={form.phone}
                  onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                />
              </div>
            </div>

            <div className="form-row">
              {/* Password */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="reg-pw">Password</label>
                <div className="input-with-icon">
                  <span className="input-icon">🔒</span>
                  <input id="reg-pw" type={showPw ? 'text' : 'password'}
                    className={`form-input ${errors.password ? 'error' : ''}`}
                    placeholder="Min 6 chars"
                    value={form.password}
                    onChange={e => { setForm(f => ({ ...f, password: e.target.value })); setErrors(x => ({ ...x, password: '' })); }}
                    style={{ paddingRight: '3rem' }}
                  />
                  <button type="button" className="input-icon-right" onClick={() => setShowPw(!showPw)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                    {showPw ? '🙈' : '👁️'}
                  </button>
                </div>
                {errors.password && <span className="form-error">⚠ {errors.password}</span>}
              </div>

              {/* Confirm Password */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="reg-confirm">Confirm Password</label>
                <div className="input-with-icon">
                  <span className="input-icon">🔒</span>
                  <input id="reg-confirm" type={showPw ? 'text' : 'password'}
                    className={`form-input ${errors.confirm ? 'error' : ''}`}
                    placeholder="Repeat password"
                    value={form.confirm}
                    onChange={e => { setForm(f => ({ ...f, confirm: e.target.value })); setErrors(x => ({ ...x, confirm: '' })); }}
                  />
                </div>
                {errors.confirm && <span className="form-error">⚠ {errors.confirm}</span>}
              </div>
            </div>

            <div style={{ marginBottom: '1.25rem' }} />

            <button id="register-submit" type="submit" className="btn btn-primary w-full btn-lg" disabled={loading} style={{ justifyContent: 'center' }}>
              {loading ? '⏳ Creating account...' : '✨ Create Account'}
            </button>
          </form>

          <div className="auth-switch" style={{ marginTop: '1.5rem' }}>
            Already have an account?{' '}
            <button className="auth-switch-link" onClick={() => navigate('/login')}>Sign in here</button>
          </div>
        </div>
      </div>
    </div>
  );
}
