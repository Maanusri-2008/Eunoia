import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { StudentLayout } from '../../components/layout/StudentLayout';
import { useNavigate } from 'react-router-dom';

export default function MyCourses() {
  const { courses, getStudentById } = useData();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const student = getStudentById(currentUser?.id);

  // Filter courses based on student's enrolledCourses list
  const myCourses = courses.filter(c => student?.enrolledCourses?.includes(c.id));

  return (
    <StudentLayout activePage="courses">
      <div className="page-content animate-fade-in">
        <h1 className="page-title">My Courses 🎒</h1>
        
        {myCourses.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray-500)' }}>
            <p>You haven't enrolled in any courses yet.</p>
            <button className="btn btn-primary" onClick={() => navigate('/student/courses')}>Browse Courses</button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {myCourses.map(c => (
              <div 
                key={c.id} 
                className="card" 
                onClick={() => navigate(`/student/course/${c.id}`)} 
                style={{ cursor: 'pointer', padding: '1rem', transition: 'transform 0.2s' }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
              >
                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{c.thumbnail}</div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>{c.title}</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--gray-500)' }}>{c.instructor}</p>
                <div style={{ marginTop: '1rem' }} className="btn btn-secondary btn-sm">Continue Learning</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </StudentLayout>
  );
}