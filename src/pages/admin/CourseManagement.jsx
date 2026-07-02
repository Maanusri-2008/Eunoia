import { useState } from 'react';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { Modal, ConfirmModal, EmptyState } from '../../components/ui/UIComponents';
import { useData } from '../../context/DataContext';
import { useNotification } from '../../context/NotificationContext';
import { formatDate, generateId, formatPrice } from '../../utils/helpers'; 
import { CATEGORIES, LEVELS } from '../../utils/mockData';

const THUMBS = { Technology: '💻', 'Data Science': '📊', Design: '🎨', Marketing: '📱', Business: '💼', Other: '📖' };
const THUMB_COLORS = { Technology: '#2D7D8A', 'Data Science': '#6BAA8E', Design: '#E8826A', Marketing: '#E8A94A', Business: '#4AABB8', Other: '#96D3DB' };

const emptyForm = { title: '', description: '', category: 'Technology', level: 'Beginner', price: 99, instructor: '', duration: '', tags: '' };
const emptyLesson = { title: '', description: '', duration: '', videoUrl: '' };

export default function CourseManagement() {
  const { courses, students, addCourse, updateCourse, deleteCourse, addLesson, deleteLesson, getQuizByCourseId } = useData();
  const { toast } = useNotification();
  const { students: allStudents } = useData();
  const pendingCount = allStudents.filter(s => s.status === 'pending').length;

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [modal, setModal] = useState(null); // 'add' | 'edit' | 'lessons' | null
  const [editCourse, setEditCourse] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [lessonForm, setLessonForm] = useState(emptyLesson);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);
  const [saving, setSaving] = useState(false);

  const filtered = courses.filter(c => {
    const ms = c.title.toLowerCase().includes(search.toLowerCase()) || c.instructor?.toLowerCase().includes(search.toLowerCase());
    const mc = catFilter === 'All' || c.category === catFilter;
    return ms && mc;
  });

  const openAdd = () => { setForm(emptyForm); setEditCourse(null); setModal('add'); };
  const openEdit = (c) => { setEditCourse(c); setForm({ ...c, tags: (c.tags || []).join(', ') }); setModal('edit'); };
  const openLessons = (c) => { setSelectedCourse(c); setLessonForm(emptyLesson); setModal('lessons'); };

  const handleSave = async () => {
    if (!form.title.trim() || !form.instructor.trim()) { toast.error('Title and instructor are required'); return; }
    setSaving(true);
    await new Promise(r => setTimeout(r, 600));
    const data = { ...form, price: Number(form.price), tags: form.tags.split(',').map(t => t.trim()).filter(Boolean), thumbnail: THUMBS[form.category] || '📖', color: THUMB_COLORS[form.category] || '#2D7D8A' };
    if (modal === 'add') { addCourse(data); toast.success('Course created! 📚'); }
    else { updateCourse(editCourse.id, data); toast.success('Course updated! ✅'); }
    setSaving(false);
    setModal(null);
  };

  const handleDelete = (id) => {
    deleteCourse(id);
    setConfirmDel(null);
    toast.success('Course deleted');
  };

  const handleAddLesson = async () => {
    if (!lessonForm.title.trim()) { toast.error('Lesson title required'); return; }
    setSaving(true);
    await new Promise(r => setTimeout(r, 400));
    addLesson(selectedCourse.id, { ...lessonForm });
    setSelectedCourse(prev => ({ ...prev, lessons: [...(prev.lessons || []), { id: generateId('l'), ...lessonForm }], totalLessons: (prev.totalLessons || 0) + 1 }));
    setLessonForm(emptyLesson);
    setSaving(false);
    toast.success('Lesson added! ✅');
  };

  const handleDeleteLesson = (lessonId) => {
    deleteLesson(selectedCourse.id, lessonId);
    setSelectedCourse(prev => ({ ...prev, lessons: prev.lessons.filter(l => l.id !== lessonId) }));
    toast.info('Lesson removed');
  };

  const ff = v => setForm(f => ({ ...f, ...v }));
  const lf = v => setLessonForm(f => ({ ...f, ...v }));

  return (
    <AdminLayout pendingCount={pendingCount}>
      <div className="page-content animate-fade-in">
        <div className="page-header">
          <div>
            <h1 className="page-title">Course Management 📚</h1>
            <p className="page-subtitle">{courses.length} courses • {courses.filter(c => c.status === 'published').length} published</p>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>➕ Add Course</button>
        </div>

        <div className="search-filter-bar">
          <div className="search-box">
            <span className="search-icon">🔍</span>
            <input placeholder="Search courses or instructor…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="filter-select" value={catFilter} onChange={e => setCatFilter(e.target.value)}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon="📚" title="No courses found" text="Try a different search or create a new course." action={<button className="btn btn-primary" onClick={openAdd}>➕ Add Course</button>} />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.25rem' }}>
            {filtered.map(c => {
              const enrolledCount = students.filter(s => s.enrolledCourses?.includes(c.id)).length;
              const quiz = getQuizByCourseId(c.id);
              return (
                <div key={c.id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ height: 120, background: `linear-gradient(135deg, ${c.color || 'var(--teal-600)'}cc, ${c.color || 'var(--teal-400)'}99)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem', borderRadius: '14px 14px 0 0' }}>
                    {c.thumbnail}
                  </div>
                  <div style={{ padding: '1rem', flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <h4 style={{ margin: 0, fontSize: '0.95rem', lineHeight: 1.3, color: 'var(--gray-800)' }}>{c.title}</h4>
                      <span className="badge badge-info" style={{ flexShrink: 0 }}>{c.category}</span>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--gray-500)', marginBottom: '0.75rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{c.description}</p>
                    <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.78rem', color: 'var(--gray-500)', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                      <span>👩‍🏫 {c.instructor}</span>
                      <span>📖 {c.lessons?.length || 0} lessons</span>
                      <span>👥 {enrolledCount} enrolled</span>
                      <span style={{ fontWeight: 700, color: 'var(--teal-700)' }}>{formatPrice(c.price)}</span>
                    </div>
                    {quiz && <div style={{ fontSize: '0.75rem', color: 'var(--sage-600)', marginBottom: '0.5rem' }}>✅ Quiz: {quiz.title}</div>}
                  </div>
                  <div style={{ padding: '0.75rem 1rem', borderTop: '1px solid var(--gray-100)', display: 'flex', gap: '0.4rem', background: 'var(--gray-50)', borderRadius: '0 0 14px 14px' }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => openLessons(c)} style={{ flex: 1, justifyContent: 'center' }}>📖 Lessons</button>
                    <button className="btn btn-secondary btn-sm" onClick={() => openEdit(c)} style={{ flex: 1, justifyContent: 'center' }}>✏️ Edit</button>
                    <button className="btn btn-ghost btn-icon btn-sm" style={{ color: 'var(--coral-500)' }} onClick={() => setConfirmDel(c)}>🗑️</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Modal isOpen={modal === 'add' || modal === 'edit'} onClose={() => setModal(null)} title={modal === 'add' ? 'Add New Course' : 'Edit Course'} size="modal-lg" footer={<><button className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button><button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? '⏳ Saving…' : modal === 'add' ? '➕ Create Course' : '✅ Save Changes'}</button></>}>
        <div className="form-row"><div className="form-group"><label className="form-label">Course Title *</label><input className="form-input" placeholder="e.g. Complete Web Development Bootcamp" value={form.title} onChange={e => ff({ title: e.target.value })} /></div><div className="form-group"><label className="form-label">Instructor Name *</label><input className="form-input" placeholder="e.g. Prof. Jane Smith" value={form.instructor} onChange={e => ff({ instructor: e.target.value })} /></div></div>
        <div className="form-group"><label className="form-label">Description</label><textarea className="form-input" rows={3} placeholder="Describe what students will learn…" value={form.description} onChange={e => ff({ description: e.target.value })} style={{ resize: 'vertical' }} /></div>
        <div className="form-row"><div className="form-group"><label className="form-label">Category</label><select className="form-input" value={form.category} onChange={e => ff({ category: e.target.value })}>{CATEGORIES.filter(c => c !== 'All').map(c => <option key={c}>{c}</option>)}</select></div><div className="form-group"><label className="form-label">Level</label><select className="form-input" value={form.level} onChange={e => ff({ level: e.target.value })}>{LEVELS.filter(l => l !== 'All').map(l => <option key={l}>{l}</option>)}</select></div></div>
        <div className="form-row"><div className="form-group"><label className="form-label">Price</label><input className="form-input" type="number" min="0" placeholder="99" value={form.price} onChange={e => ff({ price: e.target.value })} /></div><div className="form-group"><label className="form-label">Duration</label><input className="form-input" placeholder="e.g. 20 hours" value={form.duration} onChange={e => ff({ duration: e.target.value })} /></div></div>
        <div className="form-group"><label className="form-label">Tags (comma-separated)</label><input className="form-input" placeholder="e.g. HTML, CSS, JavaScript" value={form.tags} onChange={e => ff({ tags: e.target.value })} /></div>
      </Modal>

      {selectedCourse && (
        <Modal isOpen={modal === 'lessons'} onClose={() => setModal(null)} title={`Lessons — ${selectedCourse.title}`} size="modal-lg">
          <div style={{ marginBottom: '1.25rem' }}>{(selectedCourse.lessons || []).length === 0 && <p style={{ color: 'var(--gray-400)', fontSize: '0.875rem', textAlign: 'center', padding: '1rem 0' }}>No lessons yet. Add your first lesson below.</p>}{(selectedCourse.lessons || []).map((l, i) => <div key={l.id} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', padding: '0.875rem', border: '1px solid var(--gray-100)', borderRadius: 'var(--radius-md)', marginBottom: '0.5rem' }}><div style={{ width: 32, height: 32, background: 'var(--teal-100)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'var(--teal-700)', fontSize: '0.85rem', flexShrink: 0 }}>{i + 1}</div><div style={{ flex: 1 }}><div style={{ fontWeight: 600, color: 'var(--gray-800)', marginBottom: 2 }}>{l.title}</div><div style={{ fontSize: '0.78rem', color: 'var(--gray-500)' }}>{l.duration} • {l.description}</div></div><button className="btn btn-ghost btn-icon btn-sm" style={{ color: 'var(--coral-500)', flexShrink: 0 }} onClick={() => handleDeleteLesson(l.id)}>🗑️</button></div>)}</div>
          <div style={{ background: 'var(--cream-50)', borderRadius: 'var(--radius-lg)', padding: '1.25rem', border: '1px dashed var(--teal-300)' }}><h4 style={{ marginBottom: '1rem', color: 'var(--teal-700)' }}>➕ Add New Lesson</h4><div className="form-row"><div className="form-group"><label className="form-label">Lesson Title *</label><input className="form-input" placeholder="e.g. Introduction to HTML" value={lessonForm.title} onChange={e => lf({ title: e.target.value })} /></div><div className="form-group"><label className="form-label">Duration</label><input className="form-input" placeholder="e.g. 45 min" value={lessonForm.duration} onChange={e => lf({ duration: e.target.value })} /></div></div><div className="form-group"><label className="form-label">Description</label><input className="form-input" placeholder="Brief lesson description" value={lessonForm.description} onChange={e => lf({ description: e.target.value })} /></div><div className="form-group"><label className="form-label">Video URL</label><input className="form-input" placeholder="https://www.youtube.com/embed/it1rTvBcfRg" value={lessonForm.videoUrl} onChange={e => lf({ videoUrl: e.target.value })} /></div><button className="btn btn-primary" onClick={handleAddLesson} disabled={saving}>{saving ? '⏳ Adding…' : '➕ Add Lesson'}</button></div>
        </Modal>
      )}

      <ConfirmModal isOpen={!!confirmDel} onClose={() => setConfirmDel(null)} onConfirm={() => handleDelete(confirmDel?.id)} title="Delete Course" message={`Delete "${confirmDel?.title}"? All lesson data will be removed. This cannot be undone.`} confirmLabel="Delete Course" danger />
    </AdminLayout>
  );
}