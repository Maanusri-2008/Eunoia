import { useState } from 'react';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { Modal, ConfirmModal, EmptyState } from '../../components/ui/UIComponents';
import { useData } from '../../context/DataContext';
import { useNotification } from '../../context/NotificationContext';

const emptyQuiz = { title: '', description: '', timeLimit: 15, passingScore: 70, courseId: '' };
const emptyQ = { question: '', options: ['', '', '', ''], correct: 0, explanation: '' };

export default function QuizManagement() {
  const { quizzes, courses, students, addQuiz, updateQuiz, deleteQuiz, addQuestion, updateQuestion, deleteQuestion } = useData();
  const { toast } = useNotification();
  const { students: allStudents } = useData();
  const pendingCount = allStudents.filter(s => s.status === 'pending').length;

  const [modal, setModal] = useState(null); // 'quiz' | 'question' | 'results' | 'editQ'
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [editQ, setEditQ] = useState(null);
  const [quizForm, setQuizForm] = useState(emptyQuiz);
  const [qForm, setQForm] = useState(emptyQ);
  const [confirmDel, setConfirmDel] = useState(null);
  const [confirmDelQ, setConfirmDelQ] = useState(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const filtered = quizzes.filter(q => {
    const course = courses.find(c => c.id === q.courseId);
    return q.title.toLowerCase().includes(search.toLowerCase()) || course?.title?.toLowerCase().includes(search.toLowerCase());
  });

  const openAddQuiz = () => { setQuizForm({ ...emptyQuiz, courseId: courses[0]?.id || '' }); setModal('quiz'); };
  const openManage = (quiz) => { setSelectedQuiz(quiz); setQForm(emptyQ); setModal('manage'); };
  const openResults = (quiz) => { setSelectedQuiz(quiz); setModal('results'); };

  const handleSaveQuiz = async () => {
    if (!quizForm.title.trim()) { toast.error('Quiz title required'); return; }
    setSaving(true);
    await new Promise(r => setTimeout(r, 500));
    addQuiz(quizForm);
    toast.success('Quiz created! 📝');
    setSaving(false);
    setModal(null);
  };

  const handleAddQuestion = async () => {
    if (!qForm.question.trim() || qForm.options.some(o => !o.trim())) { toast.error('Fill all fields'); return; }
    setSaving(true);
    await new Promise(r => setTimeout(r, 400));
    if (editQ) {
      updateQuestion(selectedQuiz.id, editQ.id, qForm);
      toast.success('Question updated!');
      setEditQ(null);
    } else {
      addQuestion(selectedQuiz.id, qForm);
      toast.success('Question added!');
    }
    setQForm(emptyQ);
    setSaving(false);
    // Refresh selected quiz
    setSelectedQuiz(prev => {
      const fresh = quizzes.find(q => q.id === prev.id);
      return fresh ? { ...fresh } : prev;
    });
  };

  const handleDeleteQ = (qId) => {
    deleteQuestion(selectedQuiz.id, qId);
    setConfirmDelQ(null);
    toast.info('Question removed');
  };

  const qf = v => setQForm(f => ({ ...f, ...v }));
  const setOption = (i, val) => setQForm(f => { const opts = [...f.options]; opts[i] = val; return { ...f, options: opts }; });

  return (
    <AdminLayout pendingCount={pendingCount}>
      <div className="page-content animate-fade-in">
        <div className="page-header">
          <div>
            <h1 className="page-title">Quiz Management 📝</h1>
            <p className="page-subtitle">{quizzes.length} quizzes • {quizzes.reduce((a, q) => a + q.questions.length, 0)} total questions</p>
          </div>
          <button className="btn btn-primary" onClick={openAddQuiz}>➕ Create Quiz</button>
        </div>

        <div className="search-filter-bar">
          <div className="search-box" style={{ flex: 0.5 }}>
            <span className="search-icon">🔍</span>
            <input placeholder="Search quizzes…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon="📝" title="No quizzes yet" text="Create your first quiz for a course." action={<button className="btn btn-primary" onClick={openAddQuiz}>➕ Create Quiz</button>} />
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Quiz Title</th>
                  <th>Course</th>
                  <th>Questions</th>
                  <th>Time Limit</th>
                  <th>Pass Score</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(q => {
                  const course = courses.find(c => c.id === q.courseId);
                  const attempts = students.filter(s => s.quizScores?.[q.id] !== undefined);
                  return (
                    <tr key={q.id}>
                      <td style={{ fontWeight: 600 }}>{q.title}</td>
                      <td>
                        {course ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span>{course.thumbnail}</span>
                            <span style={{ fontSize: '0.85rem' }}>{course.title}</span>
                          </div>
                        ) : <span style={{ color: 'var(--gray-400)' }}>—</span>}
                      </td>
                      <td>
                        <span style={{ fontWeight: 700 }}>{q.questions.length}</span>
                        <span style={{ color: 'var(--gray-400)', fontSize: '0.8rem' }}> questions</span>
                      </td>
                      <td>{q.timeLimit} min</td>
                      <td>
                        <span className={`badge ${q.passingScore >= 75 ? 'badge-warning' : 'badge-info'}`}>{q.passingScore}%</span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => openManage({ ...q })}>⚙️ Manage</button>
                          <button className="btn btn-ghost btn-sm" onClick={() => openResults(q)}>📊 Results ({attempts.length})</button>
                          <button className="btn btn-ghost btn-icon btn-sm" style={{ color: 'var(--coral-500)' }} onClick={() => setConfirmDel(q)}>🗑️</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Quiz Modal */}
      <Modal isOpen={modal === 'quiz'} onClose={() => setModal(null)} title="Create New Quiz"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSaveQuiz} disabled={saving}>{saving ? '⏳ Creating…' : '📝 Create Quiz'}</button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label">Quiz Title *</label>
          <input className="form-input" placeholder="e.g. Web Development Fundamentals Quiz" value={quizForm.title} onChange={e => setQuizForm(f => ({ ...f, title: e.target.value }))} />
        </div>
        <div className="form-group">
          <label className="form-label">Description</label>
          <input className="form-input" placeholder="Brief quiz description" value={quizForm.description} onChange={e => setQuizForm(f => ({ ...f, description: e.target.value }))} />
        </div>
        <div className="form-group">
          <label className="form-label">Assign to Course</label>
          <select className="form-input" value={quizForm.courseId} onChange={e => setQuizForm(f => ({ ...f, courseId: e.target.value }))}>
            <option value="">— Not assigned —</option>
            {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Time Limit (minutes)</label>
            <input className="form-input" type="number" min="1" value={quizForm.timeLimit} onChange={e => setQuizForm(f => ({ ...f, timeLimit: Number(e.target.value) }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Passing Score (%)</label>
            <input className="form-input" type="number" min="1" max="100" value={quizForm.passingScore} onChange={e => setQuizForm(f => ({ ...f, passingScore: Number(e.target.value) }))} />
          </div>
        </div>
      </Modal>

      {/* Manage Questions Modal */}
      {selectedQuiz && modal === 'manage' && (
        <Modal isOpen onClose={() => { setModal(null); setEditQ(null); setQForm(emptyQ); }} title={`Questions — ${selectedQuiz.title}`} size="modal-xl">
          {/* Question List */}
          <div style={{ marginBottom: '1.25rem', maxHeight: 320, overflowY: 'auto' }}>
            {selectedQuiz.questions?.length === 0 ? (
              <p style={{ color: 'var(--gray-400)', textAlign: 'center', padding: '1rem' }}>No questions yet. Add below.</p>
            ) : (
              selectedQuiz.questions?.map((q, i) => (
                <div key={q.id} style={{ border: '1px solid var(--gray-100)', borderRadius: 'var(--radius-lg)', padding: '0.875rem 1rem', marginBottom: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <div style={{ flex: 1 }}>
                      <span style={{ fontWeight: 700, color: 'var(--teal-700)', marginRight: '0.5rem' }}>Q{i + 1}.</span>
                      <span style={{ fontWeight: 600 }}>{q.question}</span>
                      <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        {q.options.map((o, oi) => (
                          <span key={oi} style={{ fontSize: '0.78rem', padding: '2px 8px', borderRadius: 'var(--radius-full)', background: oi === q.correct ? 'var(--sage-100)' : 'var(--gray-100)', color: oi === q.correct ? 'var(--sage-700)' : 'var(--gray-600)', fontWeight: oi === q.correct ? 700 : 400 }}>
                            {String.fromCharCode(65 + oi)}: {o}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.25rem', flexShrink: 0 }}>
                      <button className="btn btn-ghost btn-icon btn-sm" onClick={() => { setEditQ(q); setQForm({ ...q }); }}> ✏️</button>
                      <button className="btn btn-ghost btn-icon btn-sm" style={{ color: 'var(--coral-500)' }} onClick={() => setConfirmDelQ(q)}>🗑️</button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Add / Edit Question */}
          <div style={{ background: 'var(--cream-50)', borderRadius: 'var(--radius-lg)', padding: '1.25rem', border: '1px dashed var(--teal-300)' }}>
            <h4 style={{ marginBottom: '1rem', color: 'var(--teal-700)' }}>{editQ ? '✏️ Edit Question' : '➕ Add Question'}</h4>
            <div className="form-group">
              <label className="form-label">Question *</label>
              <input className="form-input" placeholder="Type the question here…" value={qForm.question} onChange={e => qf({ question: e.target.value })} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
              {qForm.options.map((opt, i) => (
                <div key={i} style={{ position: 'relative' }}>
                  <input
                    className={`form-input ${qForm.correct === i ? 'error' : ''}`}
                    style={{ borderColor: qForm.correct === i ? 'var(--sage-500)' : undefined, paddingLeft: '2.5rem' }}
                    placeholder={`Option ${String.fromCharCode(65 + i)}`}
                    value={opt}
                    onChange={e => setOption(i, e.target.value)}
                  />
                  <label style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <input type="radio" name="correct" checked={qForm.correct === i} onChange={() => qf({ correct: i })} style={{ accentColor: 'var(--sage-600)' }} />
                  </label>
                </div>
              ))}
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--gray-400)', marginBottom: '0.75rem' }}>⬤ Select the radio button next to the correct answer</p>
            <div className="form-group">
              <label className="form-label">Explanation (optional)</label>
              <input className="form-input" placeholder="Explain why the answer is correct…" value={qForm.explanation} onChange={e => qf({ explanation: e.target.value })} />
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button className="btn btn-primary" onClick={handleAddQuestion} disabled={saving}>
                {saving ? '⏳' : editQ ? '✅ Update' : '➕ Add Question'}
              </button>
              {editQ && (
                <button className="btn btn-secondary" onClick={() => { setEditQ(null); setQForm(emptyQ); }}>Cancel Edit</button>
              )}
            </div>
          </div>
        </Modal>
      )}

      {/* Results Modal */}
      {selectedQuiz && modal === 'results' && (
        <Modal isOpen onClose={() => setModal(null)} title={`Results — ${selectedQuiz.title}`} size="modal-lg">
          {(() => {
            const attempts = students.filter(s => s.quizScores?.[selectedQuiz.id] !== undefined);
            if (attempts.length === 0) return <EmptyState icon="📊" title="No attempts yet" text="No students have taken this quiz." />;
            return (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                  {[
                    { label: 'Total Attempts', value: attempts.length, icon: '👥' },
                    { label: 'Avg Score', value: `${Math.round(attempts.reduce((a, s) => a + s.quizScores[selectedQuiz.id], 0) / attempts.length)}%`, icon: '🎯' },
                    { label: 'Pass Rate', value: `${Math.round((attempts.filter(s => s.quizScores[selectedQuiz.id] >= selectedQuiz.passingScore).length / attempts.length) * 100)}%`, icon: '✅' },
                  ].map(s => (
                    <div key={s.label} style={{ background: 'var(--teal-50)', borderRadius: 'var(--radius-lg)', padding: '1rem', textAlign: 'center' }}>
                      <div style={{ fontSize: '1.5rem' }}>{s.icon}</div>
                      <div style={{ fontWeight: 800, fontSize: '1.4rem', color: 'var(--teal-700)' }}>{s.value}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--gray-500)' }}>{s.label}</div>
                    </div>
                  ))}
                </div>
                <div className="table-wrapper">
                  <table className="table">
                    <thead><tr><th>Student</th><th>Score</th><th>Status</th></tr></thead>
                    <tbody>
                      {attempts.map(s => {
                        const score = s.quizScores[selectedQuiz.id];
                        const passed = score >= selectedQuiz.passingScore;
                        return (
                          <tr key={s.id}>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <div className="user-avatar" style={{ width: 30, height: 30, fontSize: '0.75rem', background: 'linear-gradient(135deg, var(--teal-500), var(--teal-700))' }}>{s.avatar}</div>
                                <span style={{ fontWeight: 600 }}>{s.name}</span>
                              </div>
                            </td>
                            <td><span style={{ fontWeight: 700, color: passed ? 'var(--sage-600)' : 'var(--coral-500)', fontSize: '1rem' }}>{score}%</span></td>
                            <td><span className={`badge ${passed ? 'badge-success' : 'badge-danger'}`}>{passed ? '✅ Passed' : '✕ Failed'}</span></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}
        </Modal>
      )}

      <ConfirmModal isOpen={!!confirmDel} onClose={() => setConfirmDel(null)} onConfirm={() => { deleteQuiz(confirmDel?.id); setConfirmDel(null); toast.success('Quiz deleted'); }} title="Delete Quiz" message={`Delete "${confirmDel?.title}"? This action cannot be undone.`} confirmLabel="Delete Quiz" danger />
      <ConfirmModal isOpen={!!confirmDelQ} onClose={() => setConfirmDelQ(null)} onConfirm={() => handleDeleteQ(confirmDelQ?.id)} title="Delete Question" message={`Delete this question? This cannot be undone.`} confirmLabel="Delete" danger />
    </AdminLayout>
  );
}
