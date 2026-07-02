// ═══════════════════════════════════════════
//  EUNOIA LMS — Helper Utilities
// ═══════════════════════════════════════════

export const generateId = (prefix = 'id') =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export const formatDate = (dateStr) => {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
};

// UPDATED: Now uses ₹ instead of $
export const formatPrice = (price) => {
  if (price === 0) return 'Free';
  return `₹${price.toFixed(2)}`;
};

export const getInitials = (name = '') =>
  name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

export const getStatusBadgeClass = (status) => {
  const map = {
    approved: 'badge-success',
    pending: 'badge-warning',
    rejected: 'badge-danger',
    published: 'badge-info',
    draft: 'badge-neutral',
    completed: 'badge-success',
    active: 'badge-info',
  };
  return map[status] || 'badge-neutral';
};

export const getLevelColor = (level) => {
  const map = {
    Beginner: 'badge-success',
    Intermediate: 'badge-warning',
    Advanced: 'badge-danger',
  };
  return map[level] || 'badge-neutral';
};

export const calcAvgScore = (quizScores = {}) => {
  const scores = Object.values(quizScores);
  if (!scores.length) return 0;
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
};

export const calcCompletionRate = (students = [], courses = []) => {
  if (!students.length || !courses.length) return 0;
  let completed = 0;
  let total = 0;
  students.forEach(s => {
    if (s.status !== 'approved') return;
    Object.entries(s.progress || {}).forEach(([, pct]) => {
      total++;
      if (pct >= 100) completed++;
    });
  });
  if (!total) return 0;
  return Math.round((completed / total) * 100);
};

export const getTotalEnrollments = (students = []) =>
  students.reduce((sum, s) => sum + (s.enrolledCourses?.length || 0), 0);

export const generateCertificateId = (studentId, courseId) =>
  `CERT-${studentId.slice(-4).toUpperCase()}-${courseId.slice(-4).toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;

export const gradeFromScore = (score) => {
  if (score >= 90) return { grade: 'A+', label: 'Excellent', color: '#5BA08A' };
  if (score >= 80) return { grade: 'A', label: 'Very Good', color: '#6BAA8E' };
  if (score >= 70) return { grade: 'B', label: 'Good', color: '#E8A94A' };
  if (score >= 60) return { grade: 'C', label: 'Average', color: '#E8826A' };
  return { grade: 'F', label: 'Failed', color: '#D96B4F' };
};

export const timeAgo = (dateStr) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(dateStr);
};

export const sleep = (ms) => new Promise(r => setTimeout(r, ms));