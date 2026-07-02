import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { StudentLayout } from '../../components/layout/StudentLayout';
import { EmptyState } from '../../components/ui/UIComponents';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { CATEGORIES, LEVELS } from '../../utils/mockData';
import { formatPrice, getLevelColor } from '../../utils/helpers';

export default function BrowseCourses() {
  const { courses } = useData();
  const { currentUser } = useData();
  const { currentUser: user } = useAuth();
  const { getStudentById } = useData();
  const navigate = useNavigate();

  const student = getStudentById(user?.id);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [level, setLevel] = useState('All');
  const [sort, setSort] = useState('popular');

  const filtered = useMemo(() => {
    let list = [...courses].filter(c => c.status === 'published');
    if (search) list = list.filter(c => c.title.toLowerCase().includes(search.toLowerCase()) || c.description.toLowerCase().includes(search.toLowerCase()) || c.instructor?.toLowerCase().includes(search.toLowerCase()) || (c.tags || []).some(t => t.toLowerCase().includes(search.toLowerCase())));
    if (category !== 'All') list = list.filter(c => c.category === category);
    if (level !== 'All') list = list.filter(c => c.level === level);
    if (sort === 'popular') list.sort((a, b) => (b.enrolledCount || 0) - (a.enrolledCount || 0));
    else if (sort === 'newest') list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    else if (sort === 'price-low') list.sort((a, b) => a.price - b.price);
    else if (sort === 'price-high') list.sort((a, b) => b.price - a.price);
    else if (sort === 'rating') list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    return list;
  }, [courses, search, category, level, sort]);

  const isEnrolled = (courseId) => student?.enrolledCourses?.includes(courseId);

  // Updated Level Colors mapping to match Eunoia's logo tone aesthetic
  const LEVEL_COLORS = { 
    Beginner: 'var(--accent-sage, #90B7A7)', 
    Intermediate: '#E2A275', // Custom complementary soft clay
    Advanced: 'var(--accent-coral, #E88D7D)' 
  };

  return (
    <StudentLayout activePage="courses">
      <div className="animate-fade-in" style={{ backgroundColor: 'var(--bg-cream, #FAF7F0)', minHeight: '100%', padding: '10px' }}>
        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontFamily: 'var(--font-primary)', fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary-teal, #3A7D80)', marginBottom: '0.5rem' }}>
            📚 Browse Courses
          </h1>
          <p style={{ color: 'var(--text-dark, #224244)', opacity: 0.8 }}>Explore {courses.filter(c => c.status === 'published').length} courses from industry experts</p>
        </div>

        {/* Search bar */}
        <div style={{ background: 'white', borderRadius: 'var(--radius-xl, 16px)', padding: '1.5rem', boxShadow: '0 4px 12px rgba(58,125,128,0.05)', marginBottom: '1.5rem', border: '1px solid rgba(144, 183, 167, 0.15)' }}>
          <div className="search-box" style={{ marginBottom: '1rem', position: 'relative' }}>
            <span className="search-icon" style={{ fontSize: '1.1rem', position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', zIndex: 2 }}>🔍</span>
            <input
              placeholder="Search courses, topics, instructors…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ fontSize: '1rem', padding: '0.875rem 1rem 0.875rem 2.75rem', border: '2px solid rgba(144, 183, 167, 0.25)', borderRadius: 'var(--radius-md, 8px)', width: '100%', transition: 'border-color 0.2s', outline: 'none', boxSizing: 'border-box' }}
            />
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <select className="filter-select" value={category} onChange={e => setCategory(e.target.value)} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--accent-sage)', color: 'var(--text-dark)' }}>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
            <select className="filter-select" value={level} onChange={e => setLevel(e.target.value)} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--accent-sage)', color: 'var(--text-dark)' }}>
              {LEVELS.map(l => <option key={l}>{l}</option>)}
            </select>
            <select className="filter-select" value={sort} onChange={e => setSort(e.target.value)} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--accent-sage)', color: 'var(--text-dark)' }}>
              <option value="popular">Most Popular</option>
              <option value="newest">Newest</option>
              <option value="rating">Top Rated</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
            {(search || category !== 'All' || level !== 'All') && (
              <button className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); setCategory('All'); setLevel('All'); }} style={{ color: 'var(--accent-coral)', background: 'none', border: 'none', cursor: 'pointer' }}>
                ✕ Clear Filters
              </button>
            )}
          </div>
        </div>

        <div style={{ marginBottom: '1rem', color: 'var(--text-dark)', fontSize: '0.875rem', opacity: 0.8 }}>
          Showing <strong>{filtered.length}</strong> course{filtered.length !== 1 ? 's' : ''}
          {search && <> for "<strong>{search}</strong>"</>}
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon="🔍" title="No courses found" text="Try different keywords or adjust your filters." action={<button className="btn btn-primary" style={{ backgroundColor: 'var(--primary-teal)' }} onClick={() => { setSearch(''); setCategory('All'); setLevel('All'); }}>Clear Filters</button>} />
        ) : (
          <div className="courses-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
            {filtered.map(course => {
              const enrolled = isEnrolled(course.id);
              return (
                <div
                  key={course.id}
                  className="course-card"
                  onClick={() => navigate(`/student/course/${course.id}`)}
                  style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', border: '1px solid rgba(0,0,0,0.02)' }}
                >
                  <div>
                    {/* Thumbnail banner section using logo palette blend */}
                    <div className="course-card-thumb" style={{ background: `linear-gradient(135deg, ${course.color || 'var(--primary-teal, #3A7D80)'}dd, var(--accent-sage, #90B7A7))`, height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                      <span style={{ fontSize: '3.5rem', zIndex: 1 }}>{course.thumbnail}</span>
                      {enrolled && (
                        <div style={{ position: 'absolute', top: 12, right: 12, background: 'var(--primary-teal, #3A7D80)', color: 'white', borderRadius: '12px', padding: '3px 10px', fontSize: '0.72rem', fontWeight: 700, zIndex: 2 }}>
                          ✅ Enrolled
                        </div>
                      )}
                      <div style={{ position: 'absolute', bottom: 10, left: 10, zIndex: 2 }}>
                        <span style={{ background: LEVEL_COLORS[course.level] || 'var(--accent-sage)', color: 'white', borderRadius: '12px', padding: '2px 10px', fontSize: '0.72rem', fontWeight: 700 }}>
                          {course.level}
                        </span>
                      </div>
                    </div>

                    {/* Body text descriptions */}
                    <div className="course-card-body" style={{ padding: '15px' }}>
                      <div className="course-category" style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--accent-sage)', fontWeight: 'bold', letterSpacing: '0.5px' }}>{course.category}</div>
                      <h4 className="course-title" style={{ margin: '6px 0', fontSize: '1.1rem', color: 'var(--text-dark)', fontWeight: 'bold' }}>{course.title}</h4>
                      <p className="course-desc" style={{ fontSize: '0.85rem', color: '#666', margin: '0 0 12px 0', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{course.description}</p>
                      
                      <div className="course-meta" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', fontSize: '0.78rem', color: 'var(--text-dark)', opacity: 0.8, marginBottom: '10px' }}>
                        <span>👩‍🏫 {course.instructor}</span>
                        <span>⏱️ {course.duration}</span>
                        <span>📖 {course.lessons?.length || 0} lessons</span>
                      </div>

                      {/* Unified gold badge matching your star color properties */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginBottom: '0.25rem' }}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span key={i} style={{ color: i < Math.round(course.rating || 0) ? '#E8A94A' : '#EAEAEA', fontSize: '0.85rem' }}>★</span>
                        ))}
                        <span style={{ fontSize: '0.78rem', color: '#888', marginLeft: 4 }}>{(course.rating || 0).toFixed(1)} ({course.enrolledCount || 0})</span>
                      </div>
                    </div>
                  </div>

                  {/* Tags */}
                  {(course.tags || []).length > 0 && (
                    <div style={{ padding: '0 15px', display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                      {course.tags.slice(0, 3).map(tag => (
                        <span key={tag} className="tag" style={{ fontSize: '0.7rem', backgroundColor: 'var(--bg-cream)', color: 'var(--primary-teal)', padding: '2px 6px', borderRadius: '4px', fontWeight: '500' }}>{tag}</span>
                      ))}
                    </div>
                  )} 

                  {/* Dynamic Action Call Footer */}
                  <div className="course-footer" style={{ padding: '15px', borderTop: '1px solid #F5F5F5', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="course-price" style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--text-dark)' }}>{formatPrice(course.price)}</span>
                    <button
                      className={`btn btn-sm ${enrolled ? 'btn-sage' : 'btn-primary'}`}
                      onClick={e => { e.stopPropagation(); navigate(`/student/course/${course.id}`); }}
                      style={{ 
                        padding: '6px 14px', 
                        borderRadius: '6px', 
                        border: 'none', 
                        fontWeight: 'bold', 
                        cursor: 'pointer', 
                        color: '#FFF', 
                        backgroundColor: enrolled ? 'var(--accent-sage, #90B7A7)' : 'var(--primary-teal, #3A7D80)' 
                      }}
                    >
                      {enrolled ? '▶ Continue' : '👁 View Course'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </StudentLayout>
  );
}