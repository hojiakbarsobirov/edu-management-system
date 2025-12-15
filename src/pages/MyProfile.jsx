import React, { useEffect, useState } from 'react';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import { app } from '../firebase';
import {
  FaUser,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaBriefcase,
  FaGraduationCap,
  FaEdit,
  FaCamera,
} from 'react-icons/fa';

const MyProfile = () => {
  const [teacherData, setTeacherData] = useState(null);
  const [loading, setLoading] = useState(true);

  const db = getFirestore(app);

  useEffect(() => {
    const fetchTeacherData = async () => {
      try {
        const teachersCollection = collection(db, 'teachers');
        const teacherSnapshot = await getDocs(teachersCollection);

        if (!teacherSnapshot.empty) {
          const teacher = teacherSnapshot.docs[0].data();
          setTeacherData(teacher);
        }
      } catch (error) {
        console.error('Teacher ma\'lumotini olishda xato:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTeacherData();
  }, [db]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
        <div className="max-w-full mx-auto">
          <div className="bg-slate-800/50 shadow-xl p-8 animate-pulse border-b border-slate-700">
            <div className="flex items-center gap-6 mb-8">
              <div className="w-32 h-32 bg-slate-700 rounded-full"></div>
              <div className="flex-1">
                <div className="h-8 w-64 bg-slate-700 rounded mb-4"></div>
                <div className="h-4 w-48 bg-slate-700 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header Card - Full Width */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 shadow-2xl p-8 relative overflow-hidden border-b-4 border-indigo-500">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full translate-y-24 -translate-x-24"></div>

        <div className="relative z-10 max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-8">
          {/* Avatar */}
          <div className="relative group">
            <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center shadow-2xl">
              <span className="text-6xl font-bold text-indigo-600">
                {teacherData?.firstName?.charAt(0) || 'U'}
              </span>
            </div>
            <button className="absolute bottom-0 right-0 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform">
              <FaCamera className="text-indigo-600" />
            </button>
          </div>

          {/* Name and Role */}
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-4xl font-bold text-white mb-2">
              {teacherData?.firstName} {teacherData?.lastName}
            </h1>
            <p className="text-indigo-100 text-lg mb-4">O'qituvchi / Mentor</p>
            <div className="flex flex-wrap gap-2 justify-center md:justify-start">
              <span className="px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-white text-sm">
                Active
              </span>
              <span className="px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-white text-sm">
                Professional
              </span>
            </div>
          </div>

          {/* Edit Button */}
          <button className="px-6 py-3 bg-white text-indigo-600 font-semibold hover:shadow-xl transition-all flex items-center gap-2 hover:scale-105">
            <FaEdit />
            Tahrirlash
          </button>
        </div>
      </div>

      {/* Content Grid - Full Width */}
      <div className="p-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Personal Information */}
          <div className="lg:col-span-2 bg-slate-800/50 backdrop-blur-sm shadow-xl p-8 border border-slate-700">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600/20 flex items-center justify-center">
                <FaUser className="text-indigo-400" />
              </div>
              Shaxsiy ma'lumotlar
            </h2>

            <div className="space-y-4">
              <div className="flex items-start gap-4 p-4 bg-slate-700/30 hover:bg-slate-700/50 transition-colors border-l-4 border-indigo-500">
                <div className="w-12 h-12 bg-indigo-600/20 flex items-center justify-center flex-shrink-0">
                  <FaUser className="text-indigo-400" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-400 mb-1">To'liq ism</p>
                  <p className="text-lg font-semibold text-white">
                    {teacherData?.firstName} {teacherData?.lastName}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-slate-700/30 hover:bg-slate-700/50 transition-colors border-l-4 border-green-500">
                <div className="w-12 h-12 bg-green-600/20 flex items-center justify-center flex-shrink-0">
                  <FaEnvelope className="text-green-400" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-400 mb-1">Email</p>
                  <p className="text-lg font-semibold text-white">
                    {teacherData?.email || 'Email mavjud emas'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-slate-700/30 hover:bg-slate-700/50 transition-colors border-l-4 border-blue-500">
                <div className="w-12 h-12 bg-blue-600/20 flex items-center justify-center flex-shrink-0">
                  <FaPhone className="text-blue-400" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-400 mb-1">Telefon</p>
                  <p className="text-lg font-semibold text-white">
                    {teacherData?.phone || 'Telefon mavjud emas'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-slate-700/30 hover:bg-slate-700/50 transition-colors border-l-4 border-red-500">
                <div className="w-12 h-12 bg-red-600/20 flex items-center justify-center flex-shrink-0">
                  <FaMapMarkerAlt className="text-red-400" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-400 mb-1">Manzil</p>
                  <p className="text-lg font-semibold text-white">
                    {teacherData?.address || 'Manzil mavjud emas'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-slate-700/30 hover:bg-slate-700/50 transition-colors border-l-4 border-purple-500">
                <div className="w-12 h-12 bg-purple-600/20 flex items-center justify-center flex-shrink-0">
                  <FaCalendarAlt className="text-purple-400" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-400 mb-1">Tug'ilgan sana</p>
                  <p className="text-lg font-semibold text-white">
                    {teacherData?.birthDate || 'Sana mavjud emas'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Professional Information & Stats */}
          <div className="space-y-8">
            {/* Professional Info */}
            <div className="bg-slate-800/50 backdrop-blur-sm shadow-xl p-8 border border-slate-700">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-600/20 flex items-center justify-center">
                  <FaBriefcase className="text-purple-400" />
                </div>
                Kasbiy
              </h2>

              <div className="space-y-4">
                <div className="p-4 bg-gradient-to-r from-indigo-600/20 to-purple-600/20 border-l-4 border-indigo-500">
                  <div className="flex items-center gap-3 mb-2">
                    <FaGraduationCap className="text-indigo-400 text-xl" />
                    <p className="text-sm text-gray-400">Mutaxassislik</p>
                  </div>
                  <p className="text-lg font-semibold text-white">
                    {teacherData?.specialization || 'Belgilanmagan'}
                  </p>
                </div>

                <div className="p-4 bg-gradient-to-r from-green-600/20 to-emerald-600/20 border-l-4 border-green-500">
                  <div className="flex items-center gap-3 mb-2">
                    <FaCalendarAlt className="text-green-400 text-xl" />
                    <p className="text-sm text-gray-400">Tajriba</p>
                  </div>
                  <p className="text-lg font-semibold text-white">
                    {teacherData?.experience || '0'} yil
                  </p>
                </div>

                <div className="p-4 bg-gradient-to-r from-blue-600/20 to-cyan-600/20 border-l-4 border-blue-500">
                  <div className="flex items-center gap-3 mb-2">
                    <FaBriefcase className="text-blue-400 text-xl" />
                    <p className="text-sm text-gray-400">Lavozim</p>
                  </div>
                  <p className="text-lg font-semibold text-white">
                    {teacherData?.position || 'O\'qituvchi'}
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-gradient-to-br from-indigo-600 to-purple-600 shadow-xl p-8 text-white border-l-4 border-white">
              <h3 className="text-xl font-bold mb-6">Statistika</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 bg-white/10 border-l-4 border-white">
                  <span className="text-indigo-100 font-medium">Guruhlar</span>
                  <span className="text-3xl font-bold">
                    {teacherData?.groupsCount || '0'}
                  </span>
                </div>
                <div className="flex justify-between items-center p-4 bg-white/10 border-l-4 border-white">
                  <span className="text-indigo-100 font-medium">O'quvchilar</span>
                  <span className="text-3xl font-bold">
                    {teacherData?.studentsCount || '0'}
                  </span>
                </div>
                <div className="flex justify-between items-center p-4 bg-white/10 border-l-4 border-white">
                  <span className="text-indigo-100 font-medium">Darslar</span>
                  <span className="text-3xl font-bold">
                    {teacherData?.lessonsCount || '0'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyProfile;