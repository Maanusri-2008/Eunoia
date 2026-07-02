import { useData } from '../../context/DataContext';
import { AdminLayout } from '../../components/layout/AdminLayout'; // Ensure named import matches your export

export default function AdminDashboard() {
  const { students, courses, quizzes, mockStats } = useData();

  // Calculate pending count for the Layout badge
  const pendingStudents = students.filter(s => s.status === 'pending');

  const stats = [
    { label: 'TOTAL STUDENTS', value: students.length, icon: '👥', color: 'var(--teal-600)' },
    { label: 'TOTAL COURSES', value: courses.length, icon: '📚', color: 'var(--sage-600)' },
    { label: 'ACTIVE ENROLLMENTS', value: mockStats.activeEnrollments, icon: '🎓', color: 'var(--teal-800)' },
    { label: 'AVG QUIZ SCORE', value: `${mockStats.averageQuizScore}%`, icon: '💡', color: 'var(--coral-500)' },
  ];

  return (
    <AdminLayout activePage="dashboard" pendingCount={pendingStudents.length}>
      <div className="animate-fade-in" style={{ padding: '2rem' }}>
        
        {/* Stats Grid */}
        <div className="stats-grid" style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
          gap: '1.5rem', 
          marginBottom: '2rem' 
        }}>
          {stats.map((stat) => (
            <div key={stat.label} className="card" style={{ padding: '1.5rem', borderLeft: `5px solid ${stat.color}` }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--gray-400)', marginBottom: '0.5rem' }}>
                {stat.label}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '2rem', fontWeight: 900 }}>{stat.value}</span>
                <span style={{ fontSize: '1.8rem' }}>{stat.icon}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Content Section */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
          {/* Main Chart Area */}
          <div className="card" style={{ padding: '2rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>Student Growth & Course Completions</h3>
            <div style={{ height: '300px', background: 'var(--gray-50)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <p style={{ color: 'var(--gray-400)' }}>Charts Component placeholder</p>
            </div>
          </div>
          
          {/* Side Panel: Pending Approvals */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>Pending Approvals</h3>
            {pendingStudents.length > 0 ? (
              pendingStudents.slice(0, 3).map(s => (
                <div key={s.id} style={{ padding: '0.75rem 0', borderBottom: '1px solid var(--gray-100)' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{s.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>{s.email}</div>
                </div>
              ))
            ) : (
              <p style={{ color: 'var(--gray-400)', fontSize: '0.9rem' }}>No pending approvals.</p>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}