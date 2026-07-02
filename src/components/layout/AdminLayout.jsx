import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';

const NAV_SECTIONS = [
  {
    label: 'Overview',
    items: [
      { to: '/admin/dashboard', icon: '📊', label: 'Dashboard' },
    ],
  },
  {
    label: 'Management',
    items: [
      { to: '/admin/students', icon: '👩‍🎓', label: 'Students', badgeKey: 'pending' },
      { to: '/admin/courses', icon: '📚', label: 'Courses' },
      { to: '/admin/quizzes', icon: '📝', label: 'Quizzes' },
    ],
  },
  {
    label: 'Certification',
    items: [
      { to: '/admin/certificates', icon: '🏆', label: 'Certificates' },
    ],
  },
  {
    label: 'System',
    items: [
      { to: '/admin/admins', icon: '🛡️', label: 'Admins' },
    ],
  },
];

export function AdminLayout({ children, pendingCount = 0 }) {
  const { currentUser, logout } = useAuth();
  const { toast } = useNotification();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleLogout = () => {
    logout();
    toast.info('Logged out successfully');
    navigate('/admin/login');
  };

  return (
    <div className="admin-layout">
      {/* ── Sidebar ── */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <span style={{ fontSize: '1.6rem' }}>⭐</span>
          <div>
            <div className="sidebar-logo-text">EUNOIA</div>
            <div className="sidebar-logo-sub">Admin Portal</div>
          </div>
        </div>

        {NAV_SECTIONS.map(section => (
          <div key={section.label} className="sidebar-section">
            <div className="sidebar-section-label">{section.label}</div>
            {section.items.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
              >
                <span className="sidebar-icon">{item.icon}</span>
                <span>{item.label}</span>
                {item.badgeKey === 'pending' && pendingCount > 0 && (
                  <span className="sidebar-badge">{pendingCount}</span>
                )}
              </NavLink>
            ))}
          </div>
        ))}

        <div className="sidebar-bottom">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem' }}>
            <div className="user-avatar" style={{ width: 36, height: 36, fontSize: '0.8rem' }}>
              {currentUser?.avatar || 'A'}
            </div>
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'white', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {currentUser?.name}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)' }}>Administrator</div>
            </div>
            <button
              className="btn btn-ghost btn-icon"
              style={{ color: 'rgba(255,255,255,0.6)', flexShrink: 0 }}
              onClick={handleLogout}
              title="Logout"
            >
              🚪
            </button>
          </div>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="admin-content">
        {/* Topbar */}
        <div className="topbar">
          <div className="topbar-left">
            <div>
              <div className="topbar-title">EUNOIA Admin</div>
              <div className="breadcrumb">Online Learning Management System</div>
            </div>
          </div>
          <div className="topbar-right">
            {pendingCount > 0 && (
              <div className="notification-btn" onClick={() => navigate('/admin/students')} title="Pending approvals">
                🔔
                <span className="notification-dot" />
              </div>
            )}
            <div style={{ position: 'relative' }}>
              <div
                className="user-avatar"
                onClick={() => setShowUserMenu(!showUserMenu)}
                title={currentUser?.name}
              >
                {currentUser?.avatar || 'A'}
              </div>
              {showUserMenu && (
                <div style={{
                  position: 'absolute', right: 0, top: '110%', background: 'white',
                  borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)',
                  border: '1px solid var(--gray-100)', minWidth: 200, zIndex: 200,
                  animation: 'slideUp 0.2s ease',
                }}>
                  <div style={{ padding: '1rem', borderBottom: '1px solid var(--gray-100)' }}>
                    <div style={{ fontWeight: 700, color: 'var(--gray-800)' }}>{currentUser?.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>{currentUser?.email}</div>
                    <span className="badge badge-info" style={{ marginTop: 6 }}>{currentUser?.role}</span>
                  </div>
                  <div style={{ padding: '0.5rem' }}>
                    <button className="btn btn-ghost w-full" style={{ justifyContent: 'flex-start' }} onClick={handleLogout}>
                      🚪 Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Page content */}
        <div style={{ flex: 1 }}>{children}</div>
      </main>
    </div>
  );
}
