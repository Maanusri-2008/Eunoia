import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';

export default function AdminLogin() {
  const { loginAdmin, isLoggedIn, currentRole } = useAuth();
  const { toast } = useNotification();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '', remember: false });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isLoggedIn && currentRole === 'admin') navigate('/admin/dashboard');
  }, [isLoggedIn, currentRole, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.email) errs.email = 'Email required';
    if (!form.password) errs.password = 'Password required';
    if (Object.keys(errs).length) { setErrors(errs); return; }
    
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    const result = loginAdmin(form.email, form.password, form.remember);
    setLoading(false);
    
    if (result.success) {
      toast.success('Welcome, Admin! 🛡️');
      navigate('/admin/dashboard');
    } else {
      toast.error(result.error);
      setErrors({ general: result.error });
    }
  };

  return (
    <div className="auth-page">
      {/* Left Decoration Section */}
      <div className="auth-left" style={{ background: 'linear-gradient(145deg, #1a2e35, #2D7D8A, #1f5f6b)' }}>
        <div className="auth-left-decorations">
          <div className="auth-blob auth-blob-1" style={{ background: 'var(--gold-300)' }} />
          <div className="auth-blob auth-blob-2" style={{ background: 'var(--teal-300)' }} />
        </div>
        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', width: '100%', maxWidth: 360 }}>
          <div style={{ fontSize: '6rem', marginBottom: '1rem', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))' }}>🛡️</div>
          <h1 style={{ fontFamily: 'var(--font-primary)', fontSize: '2.5rem', fontWeight: 900, color: 'white', marginBottom: '0.75rem' }}>
            Admin Portal
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.6, marginBottom: '2.5rem' }}>
            Manage students, courses, quizzes, and certificates from your central command center.
          </p>
        </div>
      </div>

      {/* Right Form Section */}
      <div className="auth-right">
        <div className="auth-form">
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '2rem' }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--teal-700), var(--teal-500))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.8rem', marginBottom: '1rem',
              boxShadow: '0 4px 16px rgba(45,125,138,0.35)',
            }}>🛡️</div>
            <h2 className="auth-title">Admin Sign In</h2>
            <p className="auth-subtitle">Access the administration portal</p>
          </div>

          {errors.general && (
            <div style={{ background: 'var(--coral-100)', border: '1px solid var(--coral-300)', borderRadius: 'var(--radius-md)', padding: '0.75rem 1rem', color: 'var(--coral-600)', fontSize: '0.875rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              ⚠️ {errors.general}
            </div>
          )}

          <form onSubmit={handleLogin} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="admin-email">Admin Email</label>
              <div className="input-with-icon">
                <span className="input-icon">✉️</span>
                <input id="admin-email" type="email" className={`form-input ${errors.email ? 'error' : ''}`}
                  placeholder="admin@eunoia.edu"
                  value={form.email}
                  onChange={e => { setForm(f => ({ ...f, email: e.target.value })); setErrors({}); }}
                />
              </div>
              {errors.email && <span className="form-error">⚠ {errors.email}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="admin-password">Password</label>
              <div className="input-with-icon">
                <span className="input-icon">🔒</span>
                <input id="admin-password" type={showPw ? 'text' : 'password'}
                  className={`form-input ${errors.password ? 'error' : ''}`}
                  placeholder="Enter admin password"
                  value={form.password}
                  onChange={e => { setForm(f => ({ ...f, password: e.target.value })); setErrors({}); }}
                  style={{ paddingRight: '3rem' }}
                />
                <button type="button" className="input-icon-right" onClick={() => setShowPw(!showPw)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                  {showPw ? '🙈' : '👁️'}
                </button>
              </div>
              {errors.password && <span className="form-error">⚠ {errors.password}</span>}
            </div>

            <button id="admin-login-submit" type="submit" className="btn btn-primary w-full btn-lg" disabled={loading} style={{ justifyContent: 'center' }}>
              {loading ? '⏳ Authenticating...' : '🛡️ Sign In to Admin'}
            </button>
          </form>

          {/* Development-only Demo Credentials */}
          {process.env.NODE_ENV === 'development' && (
            <div style={{ background: 'var(--teal-50)', border: '1px solid var(--teal-200)', borderRadius: 'var(--radius-md)', padding: '0.85rem 1rem', marginTop: '1.25rem' }}>
              <p style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--teal-700)', marginBottom: '0.5rem' }}>🧪 Demo Admin Credentials</p>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {[
                  { label: 'Super Admin', email: 'admin@eunoia.edu', pw: 'admin123' },
                  { label: 'Manager', email: 'manager@eunoia.edu', pw: 'manager123' },
                ].map(d => (
                  <button key={d.email} type="button"
                    onClick={() => setForm(f => ({ ...f, email: d.email, password: d.pw }))}
                    style={{ background: 'white', border: '1px solid var(--teal-200)', borderRadius: 'var(--radius-sm)', padding: '0.3rem 0.7rem', fontSize: '0.75rem', color: 'var(--teal-700)', cursor: 'pointer', fontWeight: 600 }}>
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div style={{ textAlign: 'center', marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--gray-100)' }}>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/login')} style={{ color: 'var(--gray-400)', fontSize: '0.78rem' }}>
              ← Back to Student Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}