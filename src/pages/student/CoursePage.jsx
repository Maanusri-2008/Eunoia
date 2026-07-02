import { useParams } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { StudentLayout } from '../../components/layout/StudentLayout';

export default function CoursePage() {
  const { courseId } = useParams();
  const { courses } = useData();

  // Find the course using the ID from the URL
  const course = courses.find(c => c.id === courseId);

  if (!course) {
    return <StudentLayout><div>Course not found.</div></StudentLayout>;
  }

  return (
    <StudentLayout activePage="courses">
      <div className="page-content">
        <h1>{course.title}</h1>
        <p>{course.description}</p>
        
        {/* Render Lessons */}
        <h3>Course Lessons</h3>
        {course.lessons.map(lesson => (
          <div key={lesson.id} className="card" style={{ marginBottom: '1rem', padding: '1rem' }}>
            <h4>{lesson.title}</h4>
            <p>{lesson.description}</p>
            {/* Embed the Video */}
            <iframe 
              width="560" height="315" 
              src={lesson.videoUrl} 
              title={lesson.title} 
              allowFullScreen
            ></iframe>
          </div>
        ))}
      </div>
    </StudentLayout>
  );
}