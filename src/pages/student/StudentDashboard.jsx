import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { StudentLayout } from '../../components/layout/StudentLayout';
import { ProgressBar } from '../../components/ui/UIComponents';
import { calcAvgScore, formatDate } from '../../utils/helpers';

export default function StudentDashboard() {
  const { currentUser } = useAuth();
  const { courses, quizzes, getStudentById } = useData();
  const navigate = useNavigate();

  const student = getStudentById(currentUser?.id);
  if (!student) return null;

  const enrolledCourses = courses.filter(c => student.enrolledCourses?.includes(c.id));
  const avgScore = calcAvgScore(student.quizScores);
  const totalProgress = enrolledCourses.length
    ? Math.round(enrolledCourses.reduce((a, c) => a + (student.progress?.[c.id] || 0), 0) / enrolledCourses.length)
    : 0;

  const stats = [
    { icon: '📚', label: 'Enrolled Courses', value: enrolledCourses.length, color: 'teal' },
    { icon: '✅', label: 'Courses Completed', value: enrolledCourses.filter(c => (student.progress?.[c.id] || 0) >= 100).length, color: 'sage' },
    { icon: '🎯', label: 'Avg Quiz Score', value: `${avgScore}%`, color: 'coral' },
    { icon: '🏆', label: 'Certificates', value: student.certificates?.length || 0, color: 'gold' },
  ];

  const inProgressCourses = enrolledCourses.filter(c => {
    const p = student.progress?.[c.id] || 0;
    return p > 0 && p < 100;
  }).slice(0, 3);

  return (
    <StudentLayout activePage="home">
      <div className="animate-fade-in">
        {/* Hero Section */}
        <div style={{
          background: 'linear-gradient(135deg, var(--teal-800), var(--teal-600), var(--sage-600))',
          borderRadius: 'var(--radius-xl)', padding: '2.5rem', color: 'white',
          marginBottom: '2rem', position: 'relative', overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', top: -40, right: -40, width: 200, height: 200, background: 'rgba(255,255,255,0.05)', borderRadius: '50%' }} />
          <div style={{ position: 'absolute', bottom: -60, left: -20, width: 160, height: 160, background: 'rgba(255,255,255,0.04)', borderRadius: '50%' }} />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.7)', marginBottom: '0.5rem' }}>
              Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, 👋
            </p>
            <h1 style={{ fontFamily: 'var(--font-primary)', fontSize: '1.8rem', fontWeight: 800, marginBottom: '1rem', color: 'white' }}>
              {student.name}!
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: '1.5rem' }}>
              {enrolledCourses.length === 0
                ? 'Start your learning journey — browse courses and enroll today!'
                : `You have ${enrolledCourses.length} active course${enrolledCourses.length > 1 ? 's' : ''}. Keep it up! 🚀`}
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button className="btn btn-gold" onClick={() => navigate('/student/courses')}>
                📚 Browse Courses
              </button>
              {enrolledCourses.length > 0 && (
                <button
                  style={{ background: 'rgba(255,255,255,0.15)', color: 'white', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 'var(--radius-md)', padding: '0.75rem 1.5rem', fontWeight: 600, cursor: 'pointer', backdropFilter: 'blur(8px)' }}
                  onClick={() => navigate('/student/my-courses')}
                >
                  🎒 My Courses
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="stats-grid" style={{ marginBottom: '2rem' }}>
          {stats.map(s => (
            <div key={s.label} className="stat-card">
              <div className={`stat-icon ${s.color}`}>{s.icon}</div>
              <div>
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '1.5rem' }}>
          <div className="card">
            <div className="card-header">
              <h3 style={{ margin: 0, fontSize: '1rem' }}>📖 Continue Learning</h3>
              {enrolledCourses.length > 0 && (
                <button className="btn btn-ghost btn-sm" onClick={() => navigate('/student/my-courses')}>View All</button>
              )}
            </div>
            <div className="card-body">
              {inProgressCourses.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--gray-400)' }}>
                  <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>📚</div>
                  <p style={{ fontSize: '0.875rem' }}>No courses in progress.<br />Start learning today!</p>
                  <button className="btn btn-primary btn-sm" style={{ marginTop: '1rem' }} onClick={() => navigate('/student/courses')}>
                    Browse Courses
                  </button>
                </div>
              ) : (
                inProgressCourses.map(c => {
                  const progress = student.progress?.[c.id] || 0;
                  return (
                    <div key={c.id}
                      style={{ display: 'flex', gap: '1rem', padding: '0.875rem', border: '1px solid var(--gray-100)', borderRadius: 'var(--radius-lg)', marginBottom: '0.75rem', cursor: 'pointer', transition: 'all 0.2s' }}
                      onClick={() => navigate(`/student/course/${c.id}`)}
                      onMouseEnter={e => { e.currentTarget.style.background = 'var(--teal-50)'; e.currentTarget.style.borderColor = 'var(--teal-200)'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = ''; e.currentTarget.style.borderColor = 'var(--gray-100)'; }}
                    >
                      <div style={{ width: 52, height: 52, background: `${c.color}20`, borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', flexShrink: 0 }}>
                        {c.thumbnail}
                      </div>
                      <div style={{ flex: 1, overflow: 'hidden' }}>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 4, color: 'var(--gray-800)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</div>
                        <ProgressBar value={progress} height={6} />
                        <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginTop: 4 }}>{progress}% complete</div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="card">
              <div className="card-header">
                <h3 style={{ margin: 0, fontSize: '1rem' }}>⚡ Quick Actions</h3>
              </div>
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {[
                  { icon: '🔍', label: 'Search Courses', path: '/student/courses', color: 'var(--teal-600)' },
                  { icon: '🎒', label: 'My Courses', path: '/student/my-courses', color: 'var(--sage-600)' },
                  { icon: '📝', label: 'Take Quizzes', path: '/student/quizzes', color: 'var(--coral-500)' },
                  { icon: '🏆', label: 'My Certificates', path: '/student/certificates', color: 'var(--gold-600)' },
                ].map(a => (
                  <button key={a.label}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.65rem 0.875rem', borderRadius: 'var(--radius-md)', background: 'none', border: '1px solid var(--gray-100)', cursor: 'pointer', transition: 'all 0.2s', textAlign: 'left', width: '100%' }}
                    onClick={() => navigate(a.path)}
                    onMouseEnter={e => { e.currentTarget.style.background = 'var(--teal-50)'; e.currentTarget.style.borderColor = 'var(--teal-200)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = ''; e.currentTarget.style.borderColor = 'var(--gray-100)'; }}
                  >
                    <span style={{ fontSize: '1.1rem' }}>{a.icon}</span>
                    <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--gray-700)' }}>{a.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {student.certificates?.length > 0 && (
              <div className="card">
                <div className="card-header">
                  <h3 style={{ margin: 0, fontSize: '1rem' }}>🏆 Certificates</h3>
                </div>
                <div className="card-body">
                  {student.certificates.map(cId => {
                    const course = courses.find(c => c.id === cId);
                    return course ? (
                      <div key={cId} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem', borderRadius: 'var(--radius-md)', marginBottom: '0.5rem', background: 'var(--gold-50)', border: '1px solid var(--gold-200)' }}>
                        <span style={{ fontSize: '1.3rem' }}>🏆</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, fontSize: '0.8rem', color: 'var(--gray-800)' }}>{course.title}</div>
                        </div>
                        <button className="btn btn-gold btn-sm" onClick={() => navigate(`/student/certificates`)}>View</button>
                      </div>
                    ) : null;
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </StudentLayout>
  );
}