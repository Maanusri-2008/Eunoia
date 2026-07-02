import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

// Helper component for demo logins
const DemoLogins = ({ onDemoLogin }) => (
  <div style={{ marginTop: '2rem', padding: '1rem', border: '1px dashed #ccc', borderRadius: '8px' }}>
    <p style={{ fontSize: '0.8rem', textAlign: 'center', marginBottom: '0.5rem' }}>Demo Accounts</p>
    <div style={{ display: 'flex', gap: '10px' }}>
      <button type="button" onClick={() => onDemoLogin('admin@eunoia.edu', 'admin123')} style={{ flex: 1 }}>Admin Demo</button>
      <button type="button" onClick={() => onDemoLogin('alice@student.com', 'alice123')} style={{ flex: 1 }}>Student Demo</button>
    </div>
  </div>
);

export default function Login() {
  const { loginStudent, loginAdmin, isLoggedIn, currentRole } = useAuth();
  const { toast } = useNotification();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '', remember: false });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [mode, setMode] = useState('login');

  useEffect(() => {
    if (isLoggedIn) {
      navigate(currentRole === 'admin' ? '/admin/dashboard' : '/student/dashboard');
    }
  }, [isLoggedIn, currentRole, navigate]);

  const validate = () => {
    const e = {};
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 4) e.password = 'At least 4 characters';
    setErrors(e);
    return !Object.keys(e).length;
  };

  // Function to handle the Demo Login click
  const handleDemoLogin = async (email, password) => {
    setLoading(true);
    const isEmailAdmin = email.toLowerCase().includes('admin');
    const result = isEmailAdmin 
      ? await loginAdmin(email, password, true)
      : await loginStudent(email, password, true);

    setLoading(false);
    
    if (result.success) {
      toast.success('Demo login successful! 🌟');
      navigate(isEmailAdmin ? '/admin/dashboard' : '/student/dashboard');
    } else {
      toast.error(result.error);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));

    const isEmailAdmin = form.email.toLowerCase().includes('admin');
    const result = isEmailAdmin 
      ? await loginAdmin(form.email, form.password, form.remember)
      : await loginStudent(form.email, form.password, form.remember);

    setLoading(false);
    
    if (result.success) {
      toast.success('Welcome back! 🌟');
      navigate(isEmailAdmin ? '/admin/dashboard' : '/student/dashboard');
    } else {
      toast.error(result.error);
      setErrors({ general: result.error });
    }
  };

  if (mode === 'forgot') {
    return <ForgotPasswordView onBack={() => setMode('login')} />;
  }

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-left-decorations">
          <div className="auth-blob auth-blob-1" />
          <div className="auth-blob auth-blob-2" />
        </div>
        <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 400 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <span style={{ fontSize: '5rem' }}>✨</span>
            <h1 style={{ fontFamily: 'var(--font-primary)', fontSize: '3rem', fontWeight: 900, color: 'white', margin: 0 }}>EUNOIA</h1>
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form">
          <h2 className="auth-title">Welcome Back! 👋</h2>
          
          <form onSubmit={handleLogin} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">Email Address</label>
              <input id="login-email" type="email" className="form-input" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">Password</label>
              <input id="login-password" type={showPw ? 'text' : 'password'} className="form-input" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
            </div>

            <button type="submit" className="btn btn-primary w-full" disabled={loading}>
              {loading ? '⏳ Signing in...' : '🚀 Sign In'}
            </button>
          </form>

          {/* Updated Demo Logins Section */}
          <DemoLogins onDemoLogin={handleDemoLogin} />

          <div className="auth-switch" style={{ marginTop: '1rem' }}>
            Don't have an account?{' '}
            <button 
              type="button" 
              className="auth-switch-link" 
              onClick={() => navigate('/register')} 
              style={{ color: 'var(--accent-coral)', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              Register here
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}