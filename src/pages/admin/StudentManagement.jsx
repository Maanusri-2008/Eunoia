import { useState } from 'react';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { Modal, ConfirmModal, EmptyState, ProgressBar } from '../../components/ui/UIComponents';
import { useData } from '../../context/DataContext';
import { useNotification } from '../../context/NotificationContext';
import { formatDate, calcAvgScore, getLevelColor } from '../../utils/helpers';

export default function StudentManagement() {
  const { students, courses, updateStudentStatus, deleteStudent, getStudentById } = useData();
  const { toast } = useNotification();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);
  const [viewStudent, setViewStudent] = useState(null);
  const [activeTab, setActiveTab] = useState('info');

  const pendingCount = students.filter(s => s.status === 'pending').length;

  const filtered = students.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || s.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleApprove = (id) => {
    updateStudentStatus(id, 'approved');
    toast.success('Student approved! ✅');
  };

  const handleReject = (id) => {
    updateStudentStatus(id, 'rejected');
    toast.warning('Student rejected');
  };

  const handleDelete = (id) => {
    deleteStudent(id);
    setConfirmDel(null);
    toast.success('Student removed');
  };

  const getStatusBadge = (status) => {
    const map = { approved: 'badge-success', pending: 'badge-warning', rejected: 'badge-danger' };
    return map[status] || 'badge-neutral';
  };

  const openView = (student) => {
    setViewStudent(student);
    setActiveTab('info');
  };

  return (
    <AdminLayout pendingCount={pendingCount}>
      <div className="page-content animate-fade-in">
        <div className="page-header">
          <div>
            <h1 className="page-title">Student Management 👩‍🎓</h1>
            <p className="page-subtitle">{students.length} total students • {pendingCount} pending approval</p>
          </div>
        </div>

        {/* Pending Banner */}
        {pendingCount > 0 && (
          <div style={{ background: 'var(--gold-100)', border: '1px solid var(--gold-300)', borderRadius: 'var(--radius-lg)', padding: '0.875rem 1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <span style={{ fontSize: '1.3rem' }}>⏳</span>
            <span style={{ fontWeight: 600, color: 'var(--gold-600)' }}>{pendingCount} student registration{pendingCount > 1 ? 's' : ''} awaiting your review</span>
            <button className="btn btn-gold btn-sm" style={{ marginLeft: 'auto' }} onClick={() => setStatusFilter('pending')}>
              Review Now
            </button>
          </div>
        )}

        {/* Search & Filters */}
        <div className="search-filter-bar">
          <div className="search-box">
            <span className="search-icon">🔍</span>
            <input placeholder="Search by name or email…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="filter-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="all">All Status</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {/* Table */}
        {filtered.length === 0 ? (
          <EmptyState icon="👩‍🎓" title="No students found" text="Try adjusting your search or filter." />
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Enrolled</th>
                  <th>Avg Score</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(s => (
                  <tr key={s.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div className="user-avatar" style={{ background: 'linear-gradient(135deg, var(--teal-500), var(--teal-700))', width: 34, height: 34, fontSize: '0.8rem' }}>{s.avatar}</div>
                        <span style={{ fontWeight: 600 }}>{s.name}</span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--gray-500)', fontSize: '0.85rem' }}>{s.email}</td>
                    <td>
                      <span className={`badge ${getStatusBadge(s.status)}`}>{s.status}</span>
                    </td>
                    <td>
                      <span style={{ fontWeight: 600 }}>{s.enrolledCourses?.length || 0}</span>
                      <span style={{ color: 'var(--gray-400)', fontSize: '0.8rem' }}> course{s.enrolledCourses?.length !== 1 ? 's' : ''}</span>
                    </td>
                    <td>
                      {Object.keys(s.quizScores || {}).length > 0
                        ? <span style={{ fontWeight: 700, color: calcAvgScore(s.quizScores) >= 70 ? 'var(--sage-600)' : 'var(--coral-500)' }}>{calcAvgScore(s.quizScores)}%</span>
                        : <span style={{ color: 'var(--gray-400)' }}>—</span>}
                    </td>
                    <td style={{ fontSize: '0.82rem', color: 'var(--gray-500)' }}>{formatDate(s.joinedAt)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                        <button className="btn btn-ghost btn-icon" title="View Details" onClick={() => openView(s)}>👁️</button>
                        {s.status === 'pending' && (
                          <>
                            <button className="btn btn-sage btn-sm" onClick={() => handleApprove(s.id)}>✅ Approve</button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleReject(s.id)}>✕ Reject</button>
                          </>
                        )}
                        {s.status === 'rejected' && (
                          <button className="btn btn-sage btn-sm" onClick={() => handleApprove(s.id)}>↩️ Re-approve</button>
                        )}
                        <button className="btn btn-ghost btn-icon" title="Delete" onClick={() => setConfirmDel(s)} style={{ color: 'var(--coral-500)' }}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* View Student Modal */}
      {viewStudent && (
        <Modal isOpen={!!viewStudent} onClose={() => setViewStudent(null)} title={`Student: ${viewStudent.name}`} size="modal-lg">
          {/* Tabs */}
          <div className="tab-bar">
            {[['info', '👤 Info'], ['performance', '📊 Performance'], ['courses', '📚 Courses']].map(([key, label]) => (
              <button key={key} className={`tab-btn ${activeTab === key ? 'active' : ''}`} onClick={() => setActiveTab(key)}>{label}</button>
            ))}
          </div>

          {activeTab === 'info' && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '1.5rem', padding: '1.25rem', background: 'var(--teal-50)', borderRadius: 'var(--radius-lg)' }}>
                <div className="user-avatar" style={{ width: 64, height: 64, fontSize: '1.5rem', background: 'linear-gradient(135deg, var(--teal-500), var(--teal-700))' }}>{viewStudent.avatar}</div>
                <div>
                  <h3 style={{ margin: '0 0 0.25rem' }}>{viewStudent.name}</h3>
                  <p style={{ color: 'var(--gray-500)', margin: '0 0 0.5rem', fontSize: '0.9rem' }}>{viewStudent.email}</p>
                  <span className={`badge ${getStatusBadge(viewStudent.status)}`}>{viewStudent.status}</span>
                </div>
              </div>
              <div className="form-row">
                {[
                  ['📱 Phone', viewStudent.phone || 'Not provided'],
                  ['📅 Joined', formatDate(viewStudent.joinedAt)],
                  ['🎒 Enrolled Courses', viewStudent.enrolledCourses?.length || 0],
                  ['🏆 Certificates', viewStudent.certificates?.length || 0],
                ].map(([label, value]) => (
                  <div key={label} style={{ background: 'white', border: '1px solid var(--gray-100)', borderRadius: 'var(--radius-md)', padding: '0.875rem 1rem' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)', marginBottom: 4 }}>{label}</div>
                    <div style={{ fontWeight: 700, color: 'var(--gray-800)' }}>{value}</div>
                  </div>
                ))}
              </div>
              {viewStudent.status === 'pending' && (
                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
                  <button className="btn btn-sage flex-1" style={{ justifyContent: 'center' }} onClick={() => { handleApprove(viewStudent.id); setViewStudent(null); }}>✅ Approve Student</button>
                  <button className="btn btn-danger flex-1" style={{ justifyContent: 'center' }} onClick={() => { handleReject(viewStudent.id); setViewStudent(null); }}>✕ Reject Student</button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'performance' && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                {[
                  { label: 'Avg Quiz Score', value: `${calcAvgScore(viewStudent.quizScores)}%`, icon: '🎯' },
                  { label: 'Quizzes Taken', value: Object.keys(viewStudent.quizScores || {}).length, icon: '📝' },
                  { label: 'Certificates', value: viewStudent.certificates?.length || 0, icon: '🏆' },
                ].map(s => (
                  <div key={s.label} style={{ background: 'var(--teal-50)', borderRadius: 'var(--radius-lg)', padding: '1rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '1.5rem' }}>{s.icon}</div>
                    <div style={{ fontWeight: 800, fontSize: '1.4rem', color: 'var(--teal-700)' }}>{s.value}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--gray-500)' }}>{s.label}</div>
                  </div>
                ))}
              </div>
              <h4 style={{ marginBottom: '0.75rem' }}>Quiz Scores</h4>
              {Object.entries(viewStudent.quizScores || {}).length === 0 ? (
                <p style={{ color: 'var(--gray-400)', fontSize: '0.875rem' }}>No quiz attempts yet</p>
              ) : (
                Object.entries(viewStudent.quizScores).map(([qId, score]) => (
                  <div key={qId} style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.75rem' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 4 }}>Quiz: {qId}</div>
                      <ProgressBar value={score} color={score >= 70 ? 'var(--sage-500)' : 'var(--coral-500)'} />
                    </div>
                    <span style={{ fontWeight: 700, color: score >= 70 ? 'var(--sage-600)' : 'var(--coral-500)', minWidth: 40 }}>{score}%</span>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'courses' && (
            <div>
              {viewStudent.enrolledCourses?.length === 0 ? (
                <EmptyState icon="📚" title="Not enrolled in any course" />
              ) : (
                viewStudent.enrolledCourses?.map(cId => {
                  const course = courses.find(c => c.id === cId);
                  if (!course) return null;
                  const progress = viewStudent.progress?.[cId] || 0;
                  return (
                    <div key={cId} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.875rem', border: '1px solid var(--gray-100)', borderRadius: 'var(--radius-lg)', marginBottom: '0.75rem' }}>
                      <div style={{ width: 44, height: 44, background: `${course.color}20`, borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', flexShrink: 0 }}>{course.thumbnail}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 4 }}>{course.title}</div>
                        <ProgressBar value={progress} showLabel />
                      </div>
                      {viewStudent.certificates?.includes(cId) && (
                        <span className="badge badge-success">🏆 Certified</span>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </Modal>
      )}

      {/* Delete Confirm */}
      <ConfirmModal
        isOpen={!!confirmDel}
        onClose={() => setConfirmDel(null)}
        onConfirm={() => handleDelete(confirmDel?.id)}
        title="Delete Student"
        message={`Are you sure you want to permanently delete ${confirmDel?.name}? This action cannot be undone.`}
        confirmLabel="Delete"
        danger
      />
    </AdminLayout>
  );
}
