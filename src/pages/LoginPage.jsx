import React, { useState } from 'react';
import { FaUser, FaLock, FaEye, FaEyeSlash, FaUserGraduate, FaSpinner } from 'react-icons/fa';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../App';

const LoginPage = () => {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login: loginUser } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    
    // Validatsiya
    if (!login.trim() || !password.trim()) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);

    try {
      console.log('🔐 Login attempt:', login);

      // Firebase Firestore'dan o'qituvchini qidirish
      const teachersRef = collection(db, 'teachers');
      const q = query(teachersRef, where('login', '==', login));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        setError('Invalid login or password');
        setLoading(false);
        return;
      }

      // O'qituvchi topildi, parolni tekshirish
      let teacherData = null;
      let teacherId = null;

      querySnapshot.forEach((doc) => {
        teacherData = doc.data();
        teacherId = doc.id;
      });

      console.log('👤 Teacher found:', teacherId);

      // Parolni tekshirish
      if (teacherData.password === password) {
        console.log('✅ Password correct');
        
        // AuthContext orqali login qilish
        loginUser(teacherId, {
          firstName: teacherData.firstName || '',
          lastName: teacherData.lastName || '',
          login: login
        });
      } else {
        console.warn('❌ Password incorrect');
        setError('Invalid login or password');
      }
    } catch (err) {
      console.error('❌ Login error:', err);
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-indigo-600/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl"></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo/Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-full mb-4 shadow-lg">
            <FaUserGraduate className="text-white text-3xl" />
          </div>
          <h1 className="text-4xl font-extrabold text-white mb-2">Welcome Back</h1>
          <p className="text-gray-400">Sign in to your account</p>
        </div>

        {/* Login Form */}
        <div className="bg-slate-800 border border-slate-700 shadow-2xl p-8">
          <form onSubmit={handleLogin} className="space-y-6">
            {/* Login */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Login
              </label>
              <div className="relative">
                <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={login}
                  onChange={(e) => setLogin(e.target.value)}
                  placeholder="Enter your login"
                  className="w-full bg-slate-700 border border-slate-600 text-white pl-12 pr-4 py-3 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-colors"
                  disabled={loading}
                  autoFocus
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Password
              </label>
              <div className="relative">
                <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-slate-700 border border-slate-600 text-white pl-12 pr-12 py-3 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-colors"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300 transition-colors"
                  disabled={loading}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 text-sm animate-shake">
                {error}
              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-teal-600 to-cyan-600 text-white py-3 font-semibold hover:from-teal-700 hover:to-cyan-700 transition-all shadow-lg shadow-teal-500/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <FaSpinner className="animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Info */}
          <div className="mt-6 text-center text-sm text-gray-400">
            <p>Use your teacher credentials from Firebase</p>
            <p className="text-gray-500 mt-1">Login and Password from Firestore</p>
          </div>

          {/* Version Info */}
          <div className="mt-6 pt-6 border-t border-slate-700 text-center">
            <p className="text-xs text-gray-500">
              Teacher Dashboard v2.0
            </p>
            <p className="text-xs text-gray-600 mt-1">
              Powered by Firebase & React
            </p>
          </div>
        </div>
      </div>

      {/* Add shake animation */}
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-10px); }
          75% { transform: translateX(10px); }
        }
        .animate-shake {
          animation: shake 0.5s;
        }
      `}</style>
    </div>
  );
};

export default LoginPage;