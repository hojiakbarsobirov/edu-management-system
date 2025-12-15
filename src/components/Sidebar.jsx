import React, { useEffect, useState, useRef } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  FaUsers,
  FaUserGraduate,
  FaMoneyBillWave,
  FaChartLine,
  FaTrophy,
  FaUser,
  FaTimes,
  FaSignOutAlt,
} from "react-icons/fa";
import { HiOutlineMenuAlt2 } from "react-icons/hi";
import { getFirestore, doc, getDoc } from "firebase/firestore";
import { app } from "../firebase";
import { useAuth } from "../App";

const Sidebar = () => {
  const [expanded, setExpanded] = useState(true);
  const [pinned, setPinned] = useState(true);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [teacherData, setTeacherData] = useState({
    firstName: "Admin",
    lastName: "",
  });
  const [loading, setLoading] = useState(true);

  const db = getFirestore(app);
  const navigate = useNavigate();
  const { logout, teacherId } = useAuth();
  
  // Teacher ma'lumotlari bir marta olinganligini kuzatish
  const isDataFetched = useRef(false);

  // Firebase'dan teacher ma'lumotlarini faqat bir marta olish
  useEffect(() => {
    // Agar allaqachon olingan bo'lsa, qayta olmaslik
    if (isDataFetched.current) {
      console.log("✅ Teacher ma'lumotlari cache'da bor, qayta yuklanmaydi");
      return;
    }

    const fetchTeacherData = async () => {
      try {
        if (!teacherId) {
          console.warn("⚠️ Teacher ID topilmadi");
          setLoading(false);
          return;
        }

        console.log("🔍 Teacher ma'lumotlarini bir marta yuklamoqda:", teacherId);

        // Avval localStorage'dan tekshirish
        const cachedFirstName = localStorage.getItem('teacherFirstName');
        const cachedLastName = localStorage.getItem('teacherLastName');

        if (cachedFirstName) {
          // LocalStorage'da ma'lumot bor, uni ishlatish
          setTeacherData({
            firstName: cachedFirstName || "Admin",
            lastName: cachedLastName || "",
          });
          setLoading(false);
          isDataFetched.current = true;
          console.log("✅ Teacher ma'lumotlari localStorage'dan olingan");
          return;
        }

        // LocalStorage'da yo'q bo'lsa, Firebase'dan olish
        const teacherDocRef = doc(db, "teachers", teacherId);
        const teacherDoc = await getDoc(teacherDocRef);

        if (teacherDoc.exists()) {
          const data = teacherDoc.data();
          console.log("✅ Teacher ma'lumoti Firebase'dan olingan:", data);
          
          const newTeacherData = {
            firstName: data.firstName || "Admin",
            lastName: data.lastName || "",
          };
          
          setTeacherData(newTeacherData);
          
          // LocalStorage'ga saqlash (keyingi safar tezroq bo'ladi)
          localStorage.setItem('teacherFirstName', newTeacherData.firstName);
          localStorage.setItem('teacherLastName', newTeacherData.lastName);
          
          isDataFetched.current = true;
        } else {
          console.warn("⚠️ Teacher document topilmadi:", teacherId);
          setTeacherData({
            firstName: "Admin",
            lastName: "",
          });
        }
      } catch (error) {
        console.error("❌ Teacher ma'lumotini olishda xato:", error);
        // Xato bo'lsa localStorage'dan foydalanish
        const firstName = localStorage.getItem('teacherFirstName');
        const lastName = localStorage.getItem('teacherLastName');
        
        setTeacherData({
          firstName: firstName || "Admin",
          lastName: lastName || "",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchTeacherData();
  }, [db, teacherId]); // teacherId o'zgarmasligini ta'minlash

  useEffect(() => {
    if (pinned) {
      setExpanded(true);
    }
  }, [pinned]);

  const linkClass =
    "flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all duration-300 group";

  const activeClass = "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/50";
  const inactiveClass = "text-gray-300 hover:bg-slate-700/50 hover:text-white";

  const sidebarWidth = expanded ? "w-72" : "w-20";

  const handleMouseEnter = () => {
    if (!pinned) setExpanded(true);
  };

  const handleMouseLeave = () => {
    if (!pinned) setExpanded(false);
  };

  const handlePinToggle = () => {
    setPinned(!pinned);
    setExpanded(!pinned);
  };

  const handleProfileClick = () => {
    navigate('/my-profile');
  };

  const handleLogoutClick = () => {
    setShowLogoutModal(true);
  };

  const handleLogoutConfirm = () => {
    console.log('🚪 Logging out...');
    logout(); // AuthContext'dan logout funksiyasi
    setShowLogoutModal(false);
    // Logout qilganda cache'ni tozalash
    isDataFetched.current = false;
  };

  const handleLogoutCancel = () => {
    setShowLogoutModal(false);
  };

  return (
    <>
      <aside
        className={`${sidebarWidth} h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 shadow-2xl p-5 transition-all duration-300 flex flex-col relative`}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {/* Decorative gradient overlay */}
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-indigo-600/10 to-transparent pointer-events-none"></div>

        {/* Header - Teacher Name & Toggle */}
        <div className="mb-8 relative z-10">
          <div className="flex items-center justify-between">
            {expanded && !loading && (
              <h1 className="text-2xl font-bold text-white">
                {teacherData.firstName}
              </h1>
            )}
            {expanded && loading && (
              <div className="h-8 w-32 bg-slate-700 animate-pulse rounded"></div>
            )}

            {expanded && (
              <button
                onClick={handlePinToggle}
                className={`p-2.5 rounded-lg transition-all duration-300 ${
                  pinned 
                    ? "bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600/30" 
                    : "bg-slate-700/50 text-gray-400 hover:bg-slate-700"
                }`}
                title={pinned ? "Sidebar'ni yig'ish" : "Sidebar'ni ochiq qoldirish"}
              >
                {pinned ? <FaTimes size={18} /> : <HiOutlineMenuAlt2 size={18} />}
              </button>
            )}
            
            {!expanded && (
              <div 
                className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg mx-auto cursor-pointer hover:scale-110 transition-transform"
                onClick={handleProfileClick}
                title="Profile"
              >
                <FaUser className="text-white text-lg" />
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 flex flex-col gap-2 relative z-10">
          <NavLink
            to="/groups"
            end
            className={({ isActive }) =>
              `${linkClass} ${isActive ? activeClass : inactiveClass}`
            }
          >
            <FaUsers size={20} className="flex-shrink-0" />
            {expanded && (
              <span className="font-medium text-sm">Groups</span>
            )}
          </NavLink>

          <NavLink
            to="/students"
            className={({ isActive }) =>
              `${linkClass} ${isActive ? activeClass : inactiveClass}`
            }
          >
            <FaUserGraduate size={20} className="flex-shrink-0" />
            {expanded && (
              <span className="font-medium text-sm">Students</span>
            )}
          </NavLink>

          <NavLink
            to="/income"
            className={({ isActive }) =>
              `${linkClass} ${isActive ? activeClass : inactiveClass}`
            }
          >
            <FaMoneyBillWave size={20} className="flex-shrink-0" />
            {expanded && (
              <span className="font-medium text-sm">Income</span>
            )}
          </NavLink>

          <NavLink
            to="/mentor-analytics"
            className={({ isActive }) =>
              `${linkClass} ${isActive ? activeClass : inactiveClass}`
            }
          >
            <FaChartLine size={20} className="flex-shrink-0" />
            {expanded && (
              <span className="font-medium text-sm">Mentor Analytics</span>
            )}
          </NavLink>

          <NavLink
            to="/achievements"
            className={({ isActive }) =>
              `${linkClass} ${isActive ? activeClass : inactiveClass}`
            }
          >
            <FaTrophy size={20} className="flex-shrink-0" />
            {expanded && (
              <span className="font-medium text-sm">Achievements</span>
            )}
          </NavLink>
        </nav>

        {/* Logout Button */}
        <div className="relative z-10 mb-4">
          <button
            onClick={handleLogoutClick}
            className={`${linkClass} ${inactiveClass} w-full hover:bg-red-600/10 hover:text-red-400 border border-slate-700 hover:border-red-600/50`}
          >
            <FaSignOutAlt size={20} className="flex-shrink-0" />
            {expanded && (
              <span className="font-medium text-sm">Logout</span>
            )}
          </button>
        </div>

        {/* Footer - Profile */}
        {expanded && (
          <div className="pt-4 border-t border-slate-700/50 relative z-10">
            {loading ? (
              <div className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-xl">
                <div className="w-11 h-11 bg-slate-700 animate-pulse rounded-full"></div>
                <div className="flex-1">
                  <div className="h-4 w-32 bg-slate-700 animate-pulse rounded mb-2"></div>
                  <div className="h-3 w-20 bg-slate-700 animate-pulse rounded"></div>
                </div>
              </div>
            ) : (
              <div 
                onClick={handleProfileClick}
                className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-xl hover:bg-slate-700/70 transition-all duration-300 cursor-pointer group"
              >
                <div className="w-11 h-11 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                  <FaUser className="text-white text-lg" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-white truncate group-hover:text-indigo-300 transition-colors">
                    {teacherData.firstName} {teacherData.lastName}
                  </p>
                  <p className="text-xs text-gray-400 group-hover:text-gray-300 transition-colors">Teacher</p>
                </div>
              </div>
            )}
          </div>
        )}
      </aside>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 border border-slate-700 w-full max-w-md shadow-2xl overflow-hidden animate-fadeIn">
            <div className="bg-gradient-to-r from-red-600 to-red-700 p-6">
              <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                <FaSignOutAlt /> Confirm Logout
              </h2>
            </div>

            <div className="p-6">
              <p className="text-gray-300 text-lg mb-6">
                Are you sure you want to logout?
              </p>

              <div className="flex gap-4">
                <button
                  onClick={handleLogoutCancel}
                  className="flex-1 px-4 py-3 border border-slate-600 text-gray-300 hover:bg-slate-700 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleLogoutConfirm}
                  className="flex-1 px-4 py-3 bg-red-600 text-white font-semibold hover:bg-red-700 transition-all shadow-md shadow-red-500/30"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
      `}</style>
    </>
  );
};

export default Sidebar;