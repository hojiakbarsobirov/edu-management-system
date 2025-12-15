import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaSignOutAlt, FaUser } from 'react-icons/fa';
import { logout, getTeacherFullName } from '../utils/authUtils';

const Header = () => {
  const navigate = useNavigate();
  const teacherName = getTeacherFullName();

  const handleLogout = () => {
    // Logout qilish
    logout();
    
    // Login sahifasiga yo'naltirish
    navigate('/');
  };

  return (
    <header className="bg-slate-800 border-b border-slate-700 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Teacher Dashboard</h1>
        </div>

        <div className="flex items-center gap-4">
          {/* O'qituvchi ismi */}
          <div className="flex items-center gap-2 text-gray-300">
            <FaUser className="text-teal-500" />
            <span>{teacherName}</span>
          </div>

          {/* Logout tugmasi */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded transition-colors"
          >
            <FaSignOutAlt />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;