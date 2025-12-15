import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import GroupsPage from './pages/GroupsPage';
import Students from './pages/Students';
import Income from './pages/Income';
import MentorAnalytics from './pages/MentorAnalytics';
import Achievements from './pages/Achievements';
import MyProfile from './pages/MyProfile';
import LoginPage from './pages/LoginPage';
import ProtectedRoute from './components/ProtectedRoute';

/**
 * Authentication Context Provider
 * Bu context barcha komponentlarga authentication state'ini taqdim etadi
 */
export const AuthContext = React.createContext({
  isAuthenticated: false,
  teacherId: null,
  teacherData: null,
  login: () => {},
  logout: () => {},
  checkAuth: () => {}
});

/**
 * Custom Hook: useAuth
 * Authentication state'ini boshqarish uchun
 */
export const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

/**
 * Error Boundary Component
 * Xatolarni tutib, foydalanuvchiga chiroyli xabar ko'rsatadi
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error Boundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
          <div className="bg-slate-800 border border-red-500 p-8 max-w-md w-full text-center">
            <div className="text-red-500 text-6xl mb-4">⚠️</div>
            <h1 className="text-2xl font-bold text-white mb-4">Xatolik yuz berdi</h1>
            <p className="text-gray-300 mb-6">Nimadir noto'g'ri ketdi. Iltimos, sahifani yangilang.</p>
            <button
              onClick={() => window.location.href = '/'}
              className="bg-teal-600 text-white px-6 py-3 font-semibold hover:bg-teal-700 transition-colors"
            >
              Bosh sahifaga qaytish
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * Loading Component
 * Sahifa yuklanayotganda ko'rsatiladigan komponent
 */
const LoadingScreen = () => (
  <div className="min-h-screen bg-slate-900 flex items-center justify-center">
    <div className="text-center">
      <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-teal-500"></div>
      <p className="text-gray-300 mt-4 text-lg">Yuklanmoqda...</p>
    </div>
  </div>
);

/**
 * Main App Component
 * Professional va xavfsiz versiya
 */
const App = () => {
  const [authState, setAuthState] = useState({
    isAuthenticated: false,
    teacherId: null,
    teacherData: null,
    isLoading: true
  });

  const navigate = useNavigate();
  const location = useLocation();

  /**
   * Authentication tekshiruvi
   * Component mount bo'lganda va har safar localStorage o'zgarganda ishga tushadi
   */
  useEffect(() => {
    checkAuthentication();

    // localStorage o'zgarishlarini kuzatish (boshqa tab'larda logout qilindi)
    const handleStorageChange = (e) => {
      if (e.key === 'isAuthenticated' || e.key === 'teacherId') {
        checkAuthentication();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  /**
   * Authentication state'ini tekshirish
   */
  const checkAuthentication = () => {
    try {
      const isAuth = localStorage.getItem('isAuthenticated') === 'true';
      const teacherId = localStorage.getItem('teacherId');
      const firstName = localStorage.getItem('teacherFirstName');
      const lastName = localStorage.getItem('teacherLastName');

      // Agar authenticated bo'lsa, lekin teacherId yo'q bo'lsa - logout qilish
      if (isAuth && !teacherId) {
        console.warn('⚠️ Authentication inconsistency detected. Logging out...');
        handleLogout();
        return;
      }

      setAuthState({
        isAuthenticated: isAuth,
        teacherId: teacherId,
        teacherData: isAuth ? { firstName, lastName } : null,
        isLoading: false
      });

      console.log('🔐 Auth Check:', isAuth ? '✅ Authenticated' : '❌ Not authenticated');
    } catch (error) {
      console.error('❌ Error checking authentication:', error);
      handleLogout();
    }
  };

  /**
   * Login handler
   */
  const handleLogin = (teacherId, teacherData) => {
    try {
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('teacherId', teacherId);
      localStorage.setItem('teacherFirstName', teacherData.firstName || '');
      localStorage.setItem('teacherLastName', teacherData.lastName || '');
      localStorage.setItem('teacherLogin', teacherData.login || '');
      localStorage.setItem('loginTimestamp', new Date().toISOString());

      setAuthState({
        isAuthenticated: true,
        teacherId: teacherId,
        teacherData: teacherData,
        isLoading: false
      });

      console.log('✅ Login successful');
      navigate('/groups');
    } catch (error) {
      console.error('❌ Login error:', error);
      alert('Login failed. Please try again.');
    }
  };

  /**
   * Logout handler
   */
  const handleLogout = () => {
    try {
      // Barcha localStorage ma'lumotlarini o'chirish
      localStorage.removeItem('isAuthenticated');
      localStorage.removeItem('teacherId');
      localStorage.removeItem('teacherLogin');
      localStorage.removeItem('teacherFirstName');
      localStorage.removeItem('teacherLastName');
      localStorage.removeItem('loginTimestamp');

      setAuthState({
        isAuthenticated: false,
        teacherId: null,
        teacherData: null,
        isLoading: false
      });

      console.log('✅ Logout successful');
      navigate('/');
    } catch (error) {
      console.error('❌ Logout error:', error);
      // Xatolik bo'lsa ham logout qilish
      window.location.href = '/';
    }
  };

  /**
   * Session timeout check (30 daqiqa)
   */
  useEffect(() => {
    if (!authState.isAuthenticated) return;

    const checkSessionTimeout = () => {
      const loginTimestamp = localStorage.getItem('loginTimestamp');
      if (!loginTimestamp) return;

      const loginTime = new Date(loginTimestamp);
      const now = new Date();
      const diffMinutes = (now - loginTime) / 1000 / 60;

      // 30 daqiqadan keyin avtomatik logout
      if (diffMinutes > 30) {
        console.warn('⏰ Session timeout. Logging out...');
        alert('Session expired. Please login again.');
        handleLogout();
      }
    };

    // Har 5 daqiqada tekshirish
    const interval = setInterval(checkSessionTimeout, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [authState.isAuthenticated]);

  /**
   * Route protection
   */
  const RequireAuth = ({ children }) => {
    if (authState.isLoading) {
      return <LoadingScreen />;
    }

    if (!authState.isAuthenticated) {
      console.warn('🚫 Unauthorized access attempt to:', location.pathname);
      return <Navigate to="/" state={{ from: location }} replace />;
    }

    return children;
  };

  /**
   * Redirect if already authenticated
   */
  const RedirectIfAuthenticated = ({ children }) => {
    if (authState.isLoading) {
      return <LoadingScreen />;
    }

    if (authState.isAuthenticated) {
      return <Navigate to="/groups" replace />;
    }

    return children;
  };

  // Loading state
  if (authState.isLoading) {
    return <LoadingScreen />;
  }

  return (
    <ErrorBoundary>
      <AuthContext.Provider 
        value={{
          ...authState,
          login: handleLogin,
          logout: handleLogout,
          checkAuth: checkAuthentication
        }}
      >
        <Routes>
          {/* Public Route - Login */}
          <Route 
            path="/" 
            element={
              <RedirectIfAuthenticated>
                <LoginPage />
              </RedirectIfAuthenticated>
            } 
          />

          {/* Protected Routes */}
          <Route
            element={
              <RequireAuth>
                <Layout />
              </RequireAuth>
            }
          >
            <Route path="/groups" element={<GroupsPage />} />
            <Route path="/students" element={<Students />} />
            <Route path="/income" element={<Income />} />
            <Route path="/mentor-analytics" element={<MentorAnalytics />} />
            <Route path="/achievements" element={<Achievements />} />
            <Route path="/my-profile" element={<MyProfile />} />
          </Route>

          {/* 404 - Not Found */}
          <Route 
            path="/404" 
            element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
                <div className="text-center">
                  <h1 className="text-9xl font-bold text-teal-500 mb-4">404</h1>
                  <p className="text-2xl text-gray-300 mb-8">Sahifa topilmadi</p>
                  <button
                    onClick={() => navigate(authState.isAuthenticated ? '/groups' : '/')}
                    className="bg-teal-600 text-white px-6 py-3 font-semibold hover:bg-teal-700 transition-colors"
                  >
                    {authState.isAuthenticated ? 'Guruhlar sahifasiga' : 'Login sahifasiga'}
                  </button>
                </div>
              </div>
            } 
          />

          {/* Catch all - redirect based on auth */}
          <Route 
            path="*" 
            element={<Navigate to="/404" replace />}
          />
        </Routes>
      </AuthContext.Provider>
    </ErrorBoundary>
  );
};

export default App;