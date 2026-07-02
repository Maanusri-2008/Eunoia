import { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_ADMINS, INITIAL_STUDENTS } from '../utils/mockData';

const AuthContext = createContext(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};

const LS_KEY_USER = 'eunoia_current_user';
const LS_KEY_ROLE = 'eunoia_current_role';
const LS_KEY_REMEMBER = 'eunoia_remember';

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [currentRole, setCurrentRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem(LS_KEY_USER);
    const savedRole = localStorage.getItem(LS_KEY_ROLE);
    const remember = localStorage.getItem(LS_KEY_REMEMBER);
    if (savedUser && savedRole && remember === 'true') {
      try {
        setCurrentUser(JSON.parse(savedUser));
        setCurrentRole(savedRole);
      } catch { /* ignore */ }
    }
    setLoading(false);
  }, []);

  // Specific Admin Login
  const loginAdmin = (email, password, remember = false) => {
    const admin = getAdmins().find(a => a.email === email && a.password === password);
    if (admin) {
      const { password: _pw, ...safeAdmin } = admin;
      setCurrentUser(safeAdmin);
      setCurrentRole('admin');
      if (remember) {
        localStorage.setItem(LS_KEY_USER, JSON.stringify(safeAdmin));
        localStorage.setItem(LS_KEY_ROLE, 'admin');
        localStorage.setItem(LS_KEY_REMEMBER, 'true');
      }
      return { success: true, role: 'admin' };
    }
    return { success: false, error: 'Invalid admin credentials' };
  };

  // Specific Student Login
  const loginStudent = (email, password, remember = false) => {
    const student = getStudents().find(s => s.email === email && s.password === password);
    if (student) {
      if (student.status === 'pending') return { success: false, error: 'Account pending approval' };
      if (student.status === 'rejected') return { success: false, error: 'Account rejected' };
      
      const { password: _pw, ...safeStudent } = student;
      setCurrentUser(safeStudent);
      setCurrentRole('student');
      if (remember) {
        localStorage.setItem(LS_KEY_USER, JSON.stringify(safeStudent));
        localStorage.setItem(LS_KEY_ROLE, 'student');
        localStorage.setItem(LS_KEY_REMEMBER, 'true');
      }
      return { success: true, role: 'student' };
    }
    return { success: false, error: 'Invalid student credentials' };
  };

  const logout = () => {
    setCurrentUser(null);
    setCurrentRole(null);
    localStorage.removeItem(LS_KEY_USER);
    localStorage.removeItem(LS_KEY_ROLE);
    localStorage.removeItem(LS_KEY_REMEMBER);
  };

  const getStudents = () => {
    try {
      const raw = localStorage.getItem('eunoia_students');
      return raw ? JSON.parse(raw) : INITIAL_STUDENTS;
    } catch { return INITIAL_STUDENTS; }
  };

  const getAdmins = () => {
    try {
      const raw = localStorage.getItem('eunoia_admins');
      return raw ? JSON.parse(raw) : INITIAL_ADMINS;
    } catch { return INITIAL_ADMINS; }
  };

  return (
    <AuthContext.Provider value={{
      currentUser,
      currentRole,
      loading,
      loginAdmin,    // Added
      loginStudent,  // Added
      isLoggedIn: !!currentUser,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
}