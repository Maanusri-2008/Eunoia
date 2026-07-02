import { useState } from 'react';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { Modal, ConfirmModal, EmptyState } from '../../components/ui/UIComponents';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { formatDate } from '../../utils/helpers';

const emptyForm = { name: '', email: '', password: '', role: 'admin' };

export default function AdminManagement() {
  const { admins, addAdmin, removeAdmin } = useData();
  const { currentUser } = useAuth();
  const { toast } = useNotification();
  const { students: allStudents } = useData();
  const pendingCount = allStudents.filter(s => s.status === 'pending').length;

  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [confirmDel, setConfirmDel] = useState(null);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const handleAdd = async () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name required';
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Valid email required';
    if (!form.password || form.password.length < 6) e.password = 'At least 6 characters';
    if (Object.keys(e).length) { setErrors(e); return; }
    setSaving(true);
    await new Promise(r => setTimeout(r, 600));
    const result = addAdmin(form);
    setSaving(false);
    if (result.success) {
      toast.success('Admin added! 🛡️');
      setModal(false);
      setForm(emptyForm);
      setErrors({});
    } else {
      toast.error(result.error);
      setErrors({ email: result.error });
    }
  };

  const handleRemove = (id) => {
    removeAdmin(id);
    setConfirmDel(null);
    toast.info('Admin removed');
  };

  const ff = v => { setForm(f => ({ ...f, ...v })); setErrors({}); };

  return (
    <AdminLayout pendingCount={pendingCount}>
      <div className="page-content animate-fade-in">
        <div className="page-header">
          <div>
            <h1 className="page-title">Admin Management 🛡️</h1>
            <p className="page-subtitle">{admins.length} administrators</p>
          </div>
          <button className="btn btn-primary" onClick={() => { setForm(emptyForm); setErrors({}); setModal(true); }}>
            ➕ Add Admin
          </button>
        </div>

        {/* Info Banner */}
        <div style={{ background: 'var(--teal-50)', border: '1px solid var(--teal-200)', borderRadius: 'var(--radius-lg)', padding: '1rem 1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '1.3rem' }}>ℹ️</span>
          <p style={{ color: 'var(--teal-700)', fontSize: '0.875rem', margin: 0 }}>
            Admins have full access to the EUNOIA admin portal. Be careful when adding or removing administrators.
          </p>
        </div>

        {admins.length === 0 ? (
          <EmptyState icon="🛡️" title="No admins found" />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
            {admins.map(admin => {
              const isMe = admin.id === currentUser?.id || admin.email === currentUser?.email;
              return (
                <div key={admin.id} className="card">
                  <div className="card-body">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                      <div className="user-avatar" style={{
                        width: 56, height: 56, fontSize: '1.2rem',
                        background: admin.role === 'superadmin'
                          ? 'linear-gradient(135deg, var(--gold-600), var(--gold-400))'
                          : 'linear-gradient(135deg, var(--teal-700), var(--teal-500))',
                      }}>
                        {admin.avatar}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span style={{ fontWeight: 700, fontSize: '1rem' }}>{admin.name}</span>
                          {isMe && <span className="badge badge-info">You</span>}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>{admin.email}</div>
                        <span className={`badge ${admin.role === 'superadmin' ? 'badge-warning' : 'badge-info'}`} style={{ marginTop: 4 }}>
                          {admin.role === 'superadmin' ? '⭐ Super Admin' : '🛡️ Admin'}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--gray-500)' }}>
                      <span>📅 Joined {formatDate(admin.createdAt)}</span>
                      {!isMe && (
                        <button
                          className="btn btn-ghost btn-sm"
                          style={{ color: 'var(--coral-500)' }}
                          onClick={() => setConfirmDel(admin)}
                        >
                          🗑️ Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Admin Modal */}
      <Modal isOpen={modal} onClose={() => setModal(false)} title="Add New Admin"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleAdd} disabled={saving}>{saving ? '⏳ Adding…' : '🛡️ Add Admin'}</button>
          </>
        }
      >
        <div style={{ background: 'var(--gold-100)', border: '1px solid var(--gold-300)', borderRadius: 'var(--radius-md)', padding: '0.75rem 1rem', marginBottom: '1.25rem' }}>
          <p style={{ fontSize: '0.82rem', color: 'var(--gold-600)', fontWeight: 600, margin: 0 }}>
            ⚠️ Admins will have full access to manage students, courses, quizzes, and certificates.
          </p>
        </div>
        <div className="form-group">
          <label className="form-label">Full Name *</label>
          <input className={`form-input ${errors.name ? 'error' : ''}`} placeholder="e.g. Jane Smith" value={form.name} onChange={e => ff({ name: e.target.value })} />
          {errors.name && <span className="form-error">⚠ {errors.name}</span>}
        </div>
        <div className="form-group">
          <label className="form-label">Email Address *</label>
          <input className={`form-input ${errors.email ? 'error' : ''}`} type="email" placeholder="admin@eunoia.edu" value={form.email} onChange={e => ff({ email: e.target.value })} />
          {errors.email && <span className="form-error">⚠ {errors.email}</span>}
        </div>
        <div className="form-group">
          <label className="form-label">Password *</label>
          <input className={`form-input ${errors.password ? 'error' : ''}`} type="password" placeholder="Min 6 characters" value={form.password} onChange={e => ff({ password: e.target.value })} />
          {errors.password && <span className="form-error">⚠ {errors.password}</span>}
        </div>
        <div className="form-group">
          <label className="form-label">Role</label>
          <select className="form-input" value={form.role} onChange={e => ff({ role: e.target.value })}>
            <option value="admin">🛡️ Admin</option>
            <option value="superadmin">⭐ Super Admin</option>
          </select>
        </div>
      </Modal>

      <ConfirmModal
        isOpen={!!confirmDel}
        onClose={() => setConfirmDel(null)}
        onConfirm={() => handleRemove(confirmDel?.id)}
        title="Remove Admin"
        message={`Remove ${confirmDel?.name} from administrators? They will lose all admin access.`}
        confirmLabel="Remove Admin"
        danger
      />
    </AdminLayout>
  );
}
