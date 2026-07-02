import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';

export function StudentLayout({ children, activePage, onNavigate }) {
  const { currentUser, logout } = useAuth();
  const { toast } = useNotification();
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);
  const [showNotif, setShowNotif] = useState(false);

  const handleLogout = () => {
    logout();
    toast.info('Logged out successfully');
    navigate('/login');
  };

  const navItems = [
    { key: 'home', label: '🏠 Home', path: '/student/dashboard' },
    { key: 'courses', label: '📚 Browse Courses', path: '/student/courses' },
    { key: 'my-courses', label: '🎒 My Courses', path: '/student/my-courses' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream-50)' }}>
      {/* Navbar */}
      <nav className="student-navbar">
        <div className="student-navbar-inner">
          {/* Logo */}
          <div className="nav-logo" onClick={() => navigate('/student/dashboard')} style={{ cursor: 'pointer' }}>
            <span style={{ fontSize: '1.5rem' }}>⭐</span>
            <span>EUNOIA</span>
          </div>

          {/* Nav Links */}
          <div className="nav-links">
            {navItems.map(item => (
              <button
                key={item.key}
                className={`nav-link ${activePage === item.key ? 'active' : ''}`}
                onClick={() => navigate(item.path)}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Actions */}
          <div className="nav-actions">
            {/* Notification */}
            <div style={{ position: 'relative' }}>
              <button
                className="notification-btn"
                onClick={() => setShowNotif(!showNotif)}
                title="Notifications"
              >
                🔔
                <span className="notification-dot" />
              </button>
              {showNotif && (
                <div style={{
                  position: 'absolute', right: 0, top: '110%', background: 'white',
                  borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)',
                  border: '1px solid var(--gray-100)', width: 300, zIndex: 200,
                  animation: 'slideUp 0.2s ease',
                }}>
                  <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--gray-100)', fontWeight: 700, color: 'var(--gray-800)' }}>
                    Notifications
                  </div>
                  <div style={{ padding: '0.75rem 1.25rem' }}>
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', padding: '0.5rem 0' }}>
                      <span style={{ fontSize: '1.2rem' }}>🎉</span>
                      <div>
                        <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--gray-800)' }}>Welcome to EUNOIA!</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--gray-500)' }}>Start your learning journey today</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', padding: '0.5rem 0' }}>
                      <span style={{ fontSize: '1.2rem' }}>📚</span>
                      <div>
                        <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--gray-800)' }}>New courses available</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--gray-500)' }}>Check out our latest courses</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* User menu */}
            <div style={{ position: 'relative' }}>
              <div
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.5rem',
                  cursor: 'pointer', padding: '0.35rem 0.75rem',
                  borderRadius: 'var(--radius-md)', transition: 'background 0.2s',
                  userSelect: 'none',
                }}
                onClick={() => setShowMenu(!showMenu)}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--teal-50)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <div className="user-avatar">{currentUser?.avatar || 'S'}</div>
                <div style={{ display: 'none', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--gray-800)' }}>
                    {currentUser?.name?.split(' ')[0]}
                  </span>
                </div>
                <span style={{ color: 'var(--gray-400)', fontSize: '0.8rem' }}>▾</span>
              </div>

              {showMenu && (
                <div style={{
                  position: 'absolute', right: 0, top: '110%', background: 'white',
                  borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)',
                  border: '1px solid var(--gray-100)', width: 220, zIndex: 200,
                  animation: 'slideUp 0.2s ease',
                }}>
                  <div style={{ padding: '1rem', borderBottom: '1px solid var(--gray-100)' }}>
                    <div style={{ fontWeight: 700, color: 'var(--gray-800)', fontSize: '0.95rem' }}>{currentUser?.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--gray-500)' }}>{currentUser?.email}</div>
                  </div>
                  <div style={{ padding: '0.5rem' }}>
                    <button className="btn btn-ghost w-full" style={{ justifyContent: 'flex-start', fontSize: '0.875rem' }}
                      onClick={() => { navigate('/student/profile'); setShowMenu(false); }}>
                      👤 My Profile
                    </button>
                    <button className="btn btn-ghost w-full" style={{ justifyContent: 'flex-start', fontSize: '0.875rem' }}
                      onClick={() => { navigate('/student/my-courses'); setShowMenu(false); }}>
                      🎒 My Courses
                    </button>
                    <div style={{ height: 1, background: 'var(--gray-100)', margin: '0.5rem 0' }} />
                    <button className="btn btn-ghost w-full" style={{ justifyContent: 'flex-start', fontSize: '0.875rem', color: 'var(--coral-500)' }}
                      onClick={handleLogout}>
                      🚪 Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Page Content */}
      <main style={{ maxWidth: 1280, margin: '0 auto', padding: '2rem 2rem' }}>
        {children}
      </main>
    </div>
  );
}
