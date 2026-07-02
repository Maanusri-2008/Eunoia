import { useState } from 'react';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { EmptyState } from '../../components/ui/UIComponents';
import { useData } from '../../context/DataContext';
import { useNotification } from '../../context/NotificationContext';
import { formatDate } from '../../utils/helpers';

export default function CertificateManagement() {
  const { issuedCertificates, students, courses } = useData();
  const { toast } = useNotification();
  const { students: allStudents } = useData();
  const pendingCount = allStudents.filter(s => s.status === 'pending').length;

  const [search, setSearch] = useState('');

  const filtered = issuedCertificates.filter(cert =>
    cert.studentName.toLowerCase().includes(search.toLowerCase()) ||
    cert.courseName.toLowerCase().includes(search.toLowerCase()) ||
    cert.id.toLowerCase().includes(search.toLowerCase())
  );

  const handleRegenerate = (cert) => {
    toast.success(`Certificate regenerated for ${cert.studentName} ✅`);
  };

  return (
    <AdminLayout pendingCount={pendingCount}>
      <div className="page-content animate-fade-in">
        <div className="page-header">
          <div>
            <h1 className="page-title">Certificate Management 🏆</h1>
            <p className="page-subtitle">{issuedCertificates.length} certificates issued</p>
          </div>
        </div>

        {/* Stats */}
        <div className="stats-grid" style={{ marginBottom: '2rem' }}>
          {[
            { icon: '🏆', label: 'Total Issued', value: issuedCertificates.length, color: 'gold' },
            { icon: '👩‍🎓', label: 'Certified Students', value: new Set(issuedCertificates.map(c => c.studentId)).size, color: 'teal' },
            { icon: '📚', label: 'Courses with Certs', value: new Set(issuedCertificates.map(c => c.courseId)).size, color: 'sage' },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div className={`stat-icon ${s.color}`}>{s.icon}</div>
              <div>
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Search */}
        <div className="search-filter-bar">
          <div className="search-box">
            <span className="search-icon">🔍</span>
            <input placeholder="Search by student, course, or certificate ID…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        {/* Table */}
        {filtered.length === 0 ? (
          <EmptyState icon="🏆" title="No certificates found" text={search ? 'Try a different search term.' : 'Certificates are issued when students complete a course and pass the quiz.'} />
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Certificate ID</th>
                  <th>Student</th>
                  <th>Course</th>
                  <th>Issued Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(cert => {
                  const student = students.find(s => s.id === cert.studentId);
                  const course = courses.find(c => c.id === cert.courseId);
                  return (
                    <tr key={cert.id}>
                      <td>
                        <code style={{ background: 'var(--teal-50)', color: 'var(--teal-700)', padding: '2px 8px', borderRadius: 4, fontSize: '0.8rem', fontFamily: 'monospace' }}>
                          {cert.id.slice(0, 24)}…
                        </code>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <div className="user-avatar" style={{ background: 'linear-gradient(135deg, var(--teal-500), var(--teal-700))', width: 32, height: 32, fontSize: '0.75rem' }}>
                            {student?.avatar || cert.studentName.slice(0,2).toUpperCase()}
                          </div>
                          <span style={{ fontWeight: 600 }}>{cert.studentName}</span>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          {course && <span style={{ fontSize: '1.1rem' }}>{course.thumbnail}</span>}
                          <span style={{ fontSize: '0.875rem' }}>{cert.courseName}</span>
                        </div>
                      </td>
                      <td style={{ color: 'var(--gray-500)', fontSize: '0.85rem' }}>{formatDate(cert.issuedAt)}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => handleRegenerate(cert)}>
                            🔄 Regenerate
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Certificate Preview Card */}
        {issuedCertificates.length > 0 && (
          <div style={{ marginTop: '2rem' }}>
            <h3 style={{ marginBottom: '1rem', color: 'var(--teal-800)' }}>🎨 Certificate Preview</h3>
            <div className="certificate-wrapper" style={{ maxWidth: 600 }}>
              <div className="certificate-corner tl">⭐</div>
              <div className="certificate-corner tr">⭐</div>
              <div className="certificate-corner bl">⭐</div>
              <div className="certificate-corner br">⭐</div>
              <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>⭐</div>
              <div className="certificate-title">EUNOIA Online Learning Management System</div>
              <p style={{ fontSize: '0.9rem', color: 'var(--gray-500)', marginBottom: '1rem' }}>This is to certify that</p>
              <div className="certificate-name">{issuedCertificates[0]?.studentName || 'Student Name'}</div>
              <p style={{ color: 'var(--gray-600)', marginBottom: '0.5rem' }}>has successfully completed the course</p>
              <div className="certificate-course">{issuedCertificates[0]?.courseName || 'Course Name'}</div>
              <div className="certificate-seal">🏆</div>
              <div className="certificate-date">Issued on {formatDate(new Date().toISOString())}</div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
