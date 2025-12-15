import React, { useState, useEffect, useRef, useMemo } from "react";
import { FaPlus, FaUsers, FaClock, FaEdit, FaTrash, FaCheckCircle, FaTimesCircle, FaCalendarAlt } from "react-icons/fa";
import { getFirestore, collection, getDocs, deleteDoc, doc, updateDoc, setDoc, getDoc, query, where } from "firebase/firestore";
import { app } from "../firebase";

const GroupsPage = () => {
  const [groups, setGroups] = useState([]);
  const [teacherData, setTeacherData] = useState(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [currentGroupId, setCurrentGroupId] = useState(null);

  const initialFormData = {
    groupId: "",
    time: "",
    days: "Even Days",
    startDate: new Date().toISOString().split('T')[0],
    times: []
  };
  const [formData, setFormData] = useState(initialFormData);

  const db = getFirestore(app);
  
  // Cache kontroli
  const isDataFetched = useRef(false);
  const cacheTimestamp = useRef(null);
  const CACHE_DURATION = 5 * 60 * 1000; // 5 daqiqa

  useEffect(() => {
    const fetchData = async () => {
      try {
        const currentTeacherId = localStorage.getItem('teacherId');
        
        if (!currentTeacherId) {
          console.error("❌ Teacher ID topilmadi!");
          setLoading(false);
          return;
        }

        // Cache tekshiruvi
        const now = Date.now();
        if (isDataFetched.current && cacheTimestamp.current && (now - cacheTimestamp.current < CACHE_DURATION)) {
          console.log("✅ Ma'lumotlar cache'dan olinmoqda");
          setLoading(false);
          return;
        }

        console.log("🔍 Ma'lumotlar Firebase'dan yuklanmoqda...");

        // Teacher ma'lumotlarini localStorage'dan olish (tez)
        const cachedFirstName = localStorage.getItem('teacherFirstName');
        const cachedLastName = localStorage.getItem('teacherLastName');
        
        if (cachedFirstName) {
          setTeacherData({
            firstName: cachedFirstName,
            lastName: cachedLastName
          });
        } else {
          // Agar cache'da yo'q bo'lsa, Firebase'dan olish
          const teacherDocRef = doc(db, "teachers", currentTeacherId);
          const teacherDoc = await getDoc(teacherDocRef);
          
          if (teacherDoc.exists()) {
            const teacher = teacherDoc.data();
            setTeacherData(teacher);
            localStorage.setItem('teacherFirstName', teacher.firstName || '');
            localStorage.setItem('teacherLastName', teacher.lastName || '');
          }
        }

        // Guruhlarni olish
        const groupsCollection = collection(db, "groups");
        const q = query(
          groupsCollection,
          where("teacherId", "==", currentTeacherId)
        );
        
        const groupsSnapshot = await getDocs(q);
        const groupsList = groupsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        setGroups(groupsList);
        
        // Cache'ni yangilash
        isDataFetched.current = true;
        cacheTimestamp.current = now;
        
        console.log("✅ Ma'lumotlar yuklandi:", groupsList.length, "guruh");
      } catch (error) {
        console.error("❌ Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [db]); // Faqat db dependency

  // Manual refresh funksiyasi (guruh qo'shish/o'chirish/edit qilganda)
  const refreshGroups = async () => {
    try {
      const currentTeacherId = localStorage.getItem('teacherId');
      
      const groupsCollection = collection(db, "groups");
      const q = query(
        groupsCollection,
        where("teacherId", "==", currentTeacherId)
      );
      
      const groupsSnapshot = await getDocs(q);
      const groupsList = groupsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      setGroups(groupsList);
      cacheTimestamp.current = Date.now(); // Cache'ni yangilash
      
      console.log("🔄 Guruhlar yangilandi");
    } catch (error) {
      console.error("❌ Error refreshing groups:", error);
    }
  };

  const handleOpenModal = (group = null) => {
    if (group) {
      setFormData({
        groupId: group.groupId || "",
        time: group.time || "",
        days: group.days || "Even Days",
        startDate: group.startDate || new Date().toISOString().split('T')[0],
        times: group.times || []
      });
      setCurrentGroupId(group.id);
      setIsEditing(true);
    } else {
      setFormData(initialFormData);
      setCurrentGroupId(null);
      setIsEditing(false);
    }
    setOpen(true);
  };

  const handleCloseModal = () => {
    setOpen(false);
    setFormData(initialFormData);
    setIsEditing(false);
    setCurrentGroupId(null);
  };

  const addTime = () => {
    setFormData({
      ...formData,
      times: [...formData.times, { time: "", level: "" }]
    });
  };

  const removeTime = (index) => {
    setFormData({
      ...formData,
      times: formData.times.filter((_, i) => i !== index)
    });
  };

  const updateTime = (index, field, value) => {
    const newTimes = [...formData.times];
    newTimes[index][field] = value;
    setFormData({ ...formData, times: newTimes });
  };

  const saveGroup = async () => {
    if (!formData.groupId || !formData.time || !formData.days || !formData.startDate) {
      alert("Group ID, time, days and start date are required!");
      return;
    }

    try {
      const currentTeacherId = localStorage.getItem('teacherId');
      
      if (!currentTeacherId) {
        alert("Teacher ID not found! Please login again.");
        return;
      }

      const groupData = {
        groupId: formData.groupId,
        time: formData.time,
        days: formData.days,
        startDate: formData.startDate,
        times: formData.times,
        teacherId: currentTeacherId,
        mentor: `${teacherData?.firstName} ${teacherData?.lastName}`,
        updatedAt: new Date().toISOString()
      };

      if (isEditing && currentGroupId) {
        const groupRef = doc(db, "groups", currentGroupId);
        await updateDoc(groupRef, groupData);
        
        // Local state'ni tezda yangilash (Firebase'dan qayta yuklashni kutmasdan)
        setGroups(groups.map(g => 
          g.id === currentGroupId ? { ...g, ...groupData } : g
        ));
        
        console.log("✅ Group updated!");
      } else {
        groupData.createdAt = new Date().toISOString();
        const groupRef = doc(db, "groups", formData.groupId);
        await setDoc(groupRef, groupData);
        
        // Local state'ga tezda qo'shish
        setGroups([...groups, { id: formData.groupId, ...groupData }]);
        
        console.log("✅ New group added!");
      }

      handleCloseModal();
      
      // Background'da cache'ni yangilash
      setTimeout(() => refreshGroups(), 500);
    } catch (error) {
      console.error(isEditing ? "❌ Error updating group:" : "❌ Error adding group:", error);
      alert("Error: " + error.message);
    }
  };

  const deleteGroup = async (id) => {
    if (!window.confirm("Are you sure you want to delete this group?")) return;
    try {
      await deleteDoc(doc(db, "groups", id));
      
      // Local state'dan tezda o'chirish
      setGroups(groups.filter(group => group.id !== id));
      
      console.log("✅ Group deleted!");
      
      // Background'da cache'ni yangilash
      setTimeout(() => refreshGroups(), 500);
    } catch (error) {
      console.error("❌ Error deleting group:", error);
    }
  };

  // Memoized values (qayta hisoblashni oldini olish)
  const groupsCount = useMemo(() => groups.length, [groups]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 p-8">
        <div className="max-w-full mx-auto">
          <div className="h-12 w-64 bg-slate-800 mb-8 animate-pulse rounded"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2].map(i => (
              <div key={i} className="h-64 bg-slate-800/50 border border-slate-700 animate-pulse rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <div className="bg-gradient-to-r from-teal-700 to-cyan-800 shadow-2xl p-8 border-b-4 border-teal-600">
        <div className="max-w-full mx-auto px-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-4xl font-extrabold text-white flex items-center gap-3 mb-2">
                <FaUsers className="text-teal-300" /> My Groups
              </h1>
              <p className="text-teal-200">
                Total groups: <span className="font-bold text-white">{groupsCount}</span>
              </p>
              {teacherData && (
                <p className="text-teal-300 text-sm mt-1">
                  Teacher: {teacherData.firstName} {teacherData.lastName}
                </p>
              )}
            </div>

            <button
              onClick={() => handleOpenModal()}
              className="flex items-center gap-2 bg-white text-teal-700 px-6 py-3 font-semibold hover:bg-teal-50 transition-all hover:shadow-lg hover:shadow-teal-500/50 rounded"
            >
              <FaPlus /> Add Group
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-8">
        <div className="max-w-full mx-auto px-4">
          {groupsCount === 0 ? (
            <div className="text-center py-20 bg-slate-800/50 border border-slate-700 rounded">
              <div className="w-24 h-24 bg-slate-700 rounded flex items-center justify-center mx-auto mb-6">
                <FaUsers className="text-5xl text-teal-400" />
              </div>
              <p className="text-gray-300 text-xl font-medium mb-4">No groups yet</p>
              <p className="text-gray-400 mb-6">Create your first group to get started</p>
              <button
                onClick={() => handleOpenModal()}
                className="mt-4 flex items-center gap-2 bg-teal-600 text-white px-5 py-2 rounded font-semibold hover:bg-teal-700 transition-colors mx-auto"
              >
                <FaPlus /> Add First Group
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {groups.map((group) => (
                <div
                  key={group.id}
                  className="bg-slate-800 border border-slate-700 rounded p-6 hover:border-teal-500 transition-all shadow-lg hover:shadow-teal-500/20"
                >
                  {/* Header */}
                  <div className="flex justify-between items-start mb-4 pb-4 border-b border-slate-700">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-cyan-600 rounded flex items-center justify-center">
                          <span className="text-white font-bold text-sm">
                            {group.groupId || 'N/A'}
                          </span>
                        </div>
                        <div>
                          <h2 className="text-xl font-bold text-teal-400">
                            {group.groupId}
                          </h2>
                          <p className="text-xs text-gray-400">{group.days}</p>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => deleteGroup(group.id)}
                      className="text-red-400 hover:text-red-300 p-2 rounded hover:bg-red-500/10 transition-colors"
                      title="Delete"
                    >
                      <FaTrash />
                    </button>
                  </div>

                  {/* Group Info */}
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center gap-3 text-gray-300">
                      <FaClock className="text-teal-400 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-gray-500">Time</p>
                        <p className="text-sm font-medium">{group.time}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-gray-300">
                      <FaCalendarAlt className="text-cyan-400 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-gray-500">Start Date</p>
                        <p className="text-sm font-medium">{group.startDate}</p>
                      </div>
                    </div>
                  </div>

                  {/* Times */}
                  {group.times && group.times.length > 0 && (
                    <div className="space-y-2 mb-4 pt-4 border-t border-slate-700">
                      <p className="text-xs text-gray-500 mb-2">Schedule:</p>
                      {group.times.map((timeSlot, index) => (
                        <div key={index} className="flex items-center gap-3 text-gray-300 py-2 border-b border-slate-700/50">
                          <FaClock className="text-teal-400 flex-shrink-0 text-xs" />
                          <span className="text-sm font-medium">{timeSlot.time}</span>
                          <span className="text-sm text-gray-400">—</span>
                          <span className="text-sm text-gray-400">{timeSlot.level}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Edit Button */}
                  <div className="mt-4 pt-4 border-t border-slate-700">
                    <button 
                      onClick={() => handleOpenModal(group)}
                      className="w-full flex items-center justify-center gap-2 py-2 rounded text-teal-400 hover:text-teal-300 hover:bg-teal-500/10 transition-colors"
                    >
                      <FaEdit /> Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-slate-800 border border-slate-700 rounded w-full max-w-2xl shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-teal-700 to-cyan-800 p-6 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-white">
                {isEditing ? "Edit Group" : "Add New Group"}
              </h2>
              <button onClick={handleCloseModal} className="text-white hover:text-gray-300 transition-colors">
                <FaTimesCircle className="text-2xl" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Group ID *</label>
                <input
                  type="text"
                  placeholder="e.g., SH02, TTS01"
                  value={formData.groupId}
                  onChange={(e) => setFormData({...formData, groupId: e.target.value})}
                  disabled={isEditing}
                  className={`w-full bg-slate-700 border border-slate-600 rounded text-white px-4 py-3 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-colors ${isEditing ? 'opacity-50 cursor-not-allowed' : ''}`}
                />
                {isEditing && <p className="text-xs text-gray-500 mt-1">Group ID cannot be changed</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Time *</label>
                  <input
                    type="text"
                    placeholder="e.g., 09:00, 14:00"
                    value={formData.time}
                    onChange={(e) => setFormData({...formData, time: e.target.value})}
                    className="w-full bg-slate-700 border border-slate-600 rounded text-white px-4 py-3 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Days *</label>
                  <select
                    value={formData.days}
                    onChange={(e) => setFormData({...formData, days: e.target.value})}
                    className="w-full bg-slate-700 border border-slate-600 rounded text-white px-4 py-3 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-colors"
                  >
                    <option value="Even Days">Even Days (Juft kunlari)</option>
                    <option value="Odd Days">Odd Days (Toq kunlari)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Start Date *</label>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                  className="w-full bg-slate-700 border border-slate-600 rounded text-white px-4 py-3 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-colors"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-sm font-medium text-gray-300">Additional Schedule (Optional)</label>
                  <button
                    onClick={addTime}
                    className="flex items-center gap-2 bg-teal-600 text-white px-3 py-1 text-sm rounded hover:bg-teal-700 transition-colors"
                  >
                    <FaPlus className="text-xs" /> Add Time
                  </button>
                </div>

                <div className="space-y-3">
                  {formData.times.map((timeSlot, index) => (
                    <div key={index} className="flex gap-2 items-start">
                      <input
                        type="text"
                        placeholder="09:00"
                        value={timeSlot.time}
                        onChange={(e) => updateTime(index, 'time', e.target.value)}
                        className="flex-1 bg-slate-700 border border-slate-600 rounded text-white px-4 py-3 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-colors"
                      />
                      <input
                        type="text"
                        placeholder="Elementary"
                        value={timeSlot.level}
                        onChange={(e) => updateTime(index, 'level', e.target.value)}
                        className="flex-1 bg-slate-700 border border-slate-600 rounded text-white px-4 py-3 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-colors"
                      />
                      <button
                        onClick={() => removeTime(index)}
                        className="text-red-400 hover:text-red-300 p-3 rounded hover:bg-red-500/10 transition-colors"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  ))}
                  {formData.times.length === 0 && (
                    <p className="text-gray-500 text-sm text-center py-4">No additional schedule. Click "Add Time" to add one.</p>
                  )}
                </div>
              </div>

              <div className="text-xs text-gray-400 bg-slate-700/30 p-3 rounded border-l-4 border-teal-500">
                Mentor: {teacherData?.firstName} {teacherData?.lastName}
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-4 p-6 bg-slate-700/50 border-t border-slate-700">
              <button
                onClick={handleCloseModal}
                className="flex-1 px-4 py-3 border border-slate-600 rounded text-gray-300 hover:bg-slate-700 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={saveGroup}
                className="flex-1 px-4 py-3 bg-teal-600 rounded text-white font-semibold hover:bg-teal-700 transition-all shadow-md shadow-teal-500/30"
              >
                <FaCheckCircle className="inline-block mr-2" /> {isEditing ? "Save" : "Add"}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.98); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.15s ease-out;
        }
      `}</style>
    </div>
  );
};

export default React.memo(GroupsPage);