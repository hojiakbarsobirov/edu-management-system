import React, { useState, useEffect } from "react";
import {
  FaUserGraduate,
  FaPlus,
  FaSearch,
  FaEdit,
  FaTrash,
  FaUsers,
  FaCheckCircle,
  FaTimesCircle,
  FaDollarSign,
} from "react-icons/fa";
import { getFirestore, collection, getDocs, addDoc, deleteDoc, doc, updateDoc, query, where } from "firebase/firestore";
import { app } from "../firebase";

const Students = () => {
  const [students, setStudents] = useState([]);
  const [groups, setGroups] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterGroup, setFilterGroup] = useState("all");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [currentStudentId, setCurrentStudentId] = useState(null);

  const initialFormData = {
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    group: "",
    status: "active",
    enrollDate: new Date().toISOString().split('T')[0],
    payment: "",
    balance: "0"
  };
  const [formData, setFormData] = useState(initialFormData);

  const db = getFirestore(app);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Hozirgi login qilgan o'qituvchining ID'sini olish
        const currentTeacherId = localStorage.getItem('teacherId');
        
        if (!currentTeacherId) {
          console.error("❌ Teacher ID topilmadi!");
          setLoading(false);
          return;
        }

        console.log("🔍 Current Teacher ID:", currentTeacherId);

        // FAQAT SHU O'QITUVCHINING GURUHLARINI OLISH
        const groupsCollection = collection(db, "groups");
        const groupsQuery = query(
          groupsCollection,
          where("teacherId", "==", currentTeacherId)
        );
        
        const groupsSnapshot = await getDocs(groupsQuery);
        const groupsList = groupsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setGroups(groupsList);
        console.log("📊 Topilgan guruhlar:", groupsList.length);

        // Guruh ID'larini olish
        const groupIds = groupsList.map(g => g.groupId);
        console.log("📝 Guruh IDs:", groupIds);

        // FAQAT SHU GURUHLARDAGI O'QUVCHILARNI OLISH
        if (groupIds.length > 0) {
          const studentsCollection = collection(db, "students");
          const studentsQuery = query(
            studentsCollection,
            where("group", "in", groupIds)
          );
          
          const studentsSnapshot = await getDocs(studentsQuery);
          const studentsList = studentsSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          
          console.log("👥 Topilgan o'quvchilar:", studentsList.length);
          setStudents(studentsList);
        } else {
          console.log("⚠️ Guruhlar topilmadi");
          setStudents([]);
        }
      } catch (error) {
        console.error("❌ Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [db]);

  const handleOpenModal = (student = null) => {
    if (student) {
      setFormData({
        firstName: student.firstName || "",
        lastName: student.lastName || "",
        phone: student.phone || "",
        email: student.email || "",
        group: student.group || "",
        status: student.status || "active",
        enrollDate: student.enrollDate || new Date().toISOString().split('T')[0],
        payment: student.payment || "",
        balance: student.balance || "0"
      });
      setCurrentStudentId(student.id);
      setIsEditing(true);
    } else {
      setFormData(initialFormData);
      setCurrentStudentId(null);
      setIsEditing(false);
    }
    setOpen(true);
  };

  const handleCloseModal = () => {
    setOpen(false);
    setFormData(initialFormData);
    setIsEditing(false);
    setCurrentStudentId(null);
  };

  const saveStudent = async () => {
    if (!formData.firstName || !formData.lastName || !formData.phone) {
      alert("First name, last name and phone are required!");
      return;
    }

    if (!formData.group) {
      alert("Please select a group!");
      return;
    }

    try {
      const currentTeacherId = localStorage.getItem('teacherId');
      
      // Tekshirish: tanlangan guruh hozirgi o'qituvchiga tegishlimi?
      const selectedGroup = groups.find(g => g.groupId === formData.group);
      if (!selectedGroup) {
        alert("Invalid group selected!");
        return;
      }

      if (isEditing && currentStudentId) {
        const studentRef = doc(db, "students", currentStudentId);
        await updateDoc(studentRef, { ...formData });
        
        setStudents(students.map(s => 
          s.id === currentStudentId ? { ...s, ...formData } : s
        ));
        console.log("✅ Student updated!");
      } else {
        const newStudent = {
          ...formData,
          createdAt: new Date().toISOString()
        };

        const docRef = await addDoc(collection(db, "students"), newStudent);
        setStudents([...students, { id: docRef.id, ...newStudent }]);
        console.log("✅ New student added!");
      }

      handleCloseModal();
    } catch (error) {
      console.error(isEditing ? "❌ Error updating student:" : "❌ Error adding student:", error);
      alert("Error: " + error.message);
    }
  };

  const deleteStudent = async (id) => {
    if (!window.confirm("Are you sure you want to delete this student?")) return;
    try {
      await deleteDoc(doc(db, "students", id));
      setStudents(students.filter(student => student.id !== id));
      console.log("✅ Student deleted!");
    } catch (error) {
      console.error("❌ Error deleting student:", error);
    }
  };

  const filteredStudents = students.filter(student => {
    const matchesSearch =
      student.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.phone?.includes(searchTerm);

    const matchesGroup = filterGroup === "all" || student.group === filterGroup;

    return matchesSearch && matchesGroup;
  });

  const activeStudents = students.filter(s => s.status === "active").length;
  const inactiveStudents = students.filter(s => s.status === "inactive").length;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 p-8">
        <div className="max-w-full mx-auto">
          <div className="h-12 w-64 bg-slate-800 mb-8 animate-pulse"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-slate-800/50 border border-slate-700 animate-pulse"></div>
            ))}
          </div>
          <div className="mt-8 h-96 bg-slate-800/50 border border-slate-700 animate-pulse"></div>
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
                <FaUserGraduate className="text-teal-300" /> My Students
              </h1>
              <p className="text-teal-200">
                Total students: <span className="font-bold text-white">{students.length}</span>
              </p>
            </div>

            <button
              onClick={() => handleOpenModal()}
              className="flex items-center gap-2 bg-white text-teal-700 px-6 py-3 font-semibold hover:bg-teal-50 transition-all hover:shadow-lg hover:shadow-teal-500/50"
            >
              <FaPlus /> Add New Student
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white/10 p-5 border-l-4 border-teal-400 shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-teal-300 text-sm font-medium">Total Students</p>
                  <p className="text-4xl font-bold text-white">{students.length}</p>
                </div>
                <FaUsers className="text-5xl text-teal-400/50" />
              </div>
            </div>

            <div className="bg-green-500/20 p-5 border-l-4 border-green-400 shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-300 text-sm font-medium">Active Students</p>
                  <p className="text-4xl font-bold text-white">{activeStudents}</p>
                </div>
                <FaCheckCircle className="text-5xl text-green-400/50" />
              </div>
            </div>

            <div className="bg-red-500/20 p-5 border-l-4 border-red-400 shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-red-300 text-sm font-medium">Inactive Students</p>
                  <p className="text-4xl font-bold text-white">{inactiveStudents}</p>
                </div>
                <FaTimesCircle className="text-5xl text-red-400/50" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="p-8">
        <div className="max-w-full mx-auto px-4 mb-8 bg-slate-800/50 p-6 shadow-inner border border-slate-700">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative md:col-span-2">
              <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name or phone number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-700/70 border border-slate-600 text-white placeholder-gray-400 pl-12 pr-4 py-3 focus:border-teal-500 focus:outline-none transition-colors"
              />
            </div>

            <select
              value={filterGroup}
              onChange={(e) => setFilterGroup(e.target.value)}
              className="bg-slate-700/70 border border-slate-600 text-white px-4 py-3 focus:border-teal-500 focus:outline-none transition-colors"
            >
              <option value="all">All Groups</option>
              {groups.map(group => (
                <option key={group.id} value={group.groupId}>{group.groupId}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Students Table */}
        <div className="max-w-full mx-auto px-4">
          {filteredStudents.length === 0 ? (
            <div className="text-center py-20 bg-slate-800/50 border border-slate-700">
              <div className="w-24 h-24 bg-slate-700 flex items-center justify-center mx-auto mb-6">
                <FaUserGraduate className="text-5xl text-teal-400" />
              </div>
              <p className="text-gray-300 text-xl font-medium mb-4">
                {searchTerm || filterGroup !== "all"
                  ? "No students found matching your search."
                  : "No students in your groups yet."}
              </p>
              {groups.length === 0 && (
                <p className="text-gray-400 mb-4">Please create a group first before adding students.</p>
              )}
              {groups.length > 0 && (
                <button
                  onClick={() => handleOpenModal()}
                  className="mt-4 flex items-center gap-2 bg-teal-600 text-white px-5 py-2 font-semibold hover:bg-teal-700 transition-colors mx-auto"
                >
                  <FaPlus /> Add First Student
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto shadow-lg">
              <table className="w-full bg-slate-800 border-collapse">
                <thead>
                  <tr className="bg-gradient-to-r from-teal-700 to-cyan-800">
                    <th className="text-left text-white font-semibold px-6 py-4 border-r border-teal-600">Full Name</th>
                    <th className="text-left text-white font-semibold px-6 py-4 border-r border-teal-600">Group</th>
                    <th className="text-left text-white font-semibold px-6 py-4 border-r border-teal-600">Payment</th>
                    <th className="text-left text-white font-semibold px-6 py-4 border-r border-teal-600">Balance</th>
                    <th className="text-center text-white font-semibold px-6 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student, index) => {
                    const balance = parseFloat(student.balance || 0);
                    const balanceColor = balance < 0 ? "text-red-400" : balance > 0 ? "text-green-400" : "text-gray-400";
                    
                    return (
                      <tr 
                        key={student.id} 
                        className="border-b border-slate-700 hover:bg-slate-700/30 transition-colors"
                      >
                        <td className="px-6 py-4 border-r border-slate-700">
                          <div className="text-white font-medium">{student.firstName} {student.lastName}</div>
                        </td>
                        <td className="px-6 py-4 border-r border-slate-700">
                          <div className="text-gray-300">{student.group || "-"}</div>
                        </td>
                        <td className="px-6 py-4 border-r border-slate-700">
                          <div className="text-gray-300">{student.payment ? `${parseInt(student.payment).toLocaleString()} UZS` : "-"}</div>
                        </td>
                        <td className="px-6 py-4 border-r border-slate-700">
                          <div className={`font-semibold ${balanceColor}`}>
                            {balance !== 0 ? `${balance > 0 ? '+' : ''}${balance.toLocaleString()} UZS` : "0 UZS"}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleOpenModal(student)}
                              className="text-teal-400 hover:text-teal-300 p-2 hover:bg-teal-500/10 transition-colors"
                              title="Edit"
                            >
                              <FaEdit />
                            </button>
                            <button
                              onClick={() => deleteStudent(student.id)}
                              className="text-red-400 hover:text-red-300 p-2 hover:bg-red-500/10 transition-colors"
                              title="Delete"
                            >
                              <FaTrash />
                            </button>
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
      </div>

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 border border-slate-700 w-full max-w-2xl shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-teal-700 to-cyan-800 p-6 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-white">
                {isEditing ? "Edit Student" : "Add New Student"}
              </h2>
              <button onClick={handleCloseModal} className="text-white hover:text-gray-300 transition-colors">
                <FaTimesCircle className="text-2xl" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">First Name *</label>
                  <input
                    type="text"
                    placeholder="First Name"
                    value={formData.firstName}
                    onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                    className="w-full bg-slate-700 border border-slate-600 text-white px-4 py-3 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Last Name *</label>
                  <input
                    type="text"
                    placeholder="Last Name"
                    value={formData.lastName}
                    onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                    className="w-full bg-slate-700 border border-slate-600 text-white px-4 py-3 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Phone *</label>
                <input
                  type="tel"
                  placeholder="+998 90 123 45 67"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="w-full bg-slate-700 border border-slate-600 text-white px-4 py-3 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
                <input
                  type="email"
                  placeholder="email@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full bg-slate-700 border border-slate-600 text-white px-4 py-3 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Group *</label>
                  <select
                    value={formData.group}
                    onChange={(e) => setFormData({...formData, group: e.target.value})}
                    className="w-full bg-slate-700 border border-slate-600 text-white px-4 py-3 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-colors"
                  >
                    <option value="">Select Group</option>
                    {groups.map(group => (
                      <option key={group.id} value={group.groupId}>{group.groupId}</option>
                    ))}
                  </select>
                  {groups.length === 0 && (
                    <p className="text-xs text-yellow-400 mt-1">No groups available. Please create a group first.</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                    className="w-full bg-slate-700 border border-slate-600 text-white px-4 py-3 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-colors"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Payment</label>
                  <input
                    type="number"
                    placeholder="550000"
                    value={formData.payment}
                    onChange={(e) => setFormData({...formData, payment: e.target.value})}
                    className="w-full bg-slate-700 border border-slate-600 text-white px-4 py-3 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Balance</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={formData.balance}
                    onChange={(e) => setFormData({...formData, balance: e.target.value})}
                    className="w-full bg-slate-700 border border-slate-600 text-white px-4 py-3 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Enrollment Date</label>
                <input
                  type="date"
                  value={formData.enrollDate}
                  onChange={(e) => setFormData({...formData, enrollDate: e.target.value})}
                  className="w-full bg-slate-700 border border-slate-600 text-white px-4 py-3 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-colors"
                />
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-4 p-6 bg-slate-700/50 border-t border-slate-700">
              <button
                onClick={handleCloseModal}
                className="flex-1 px-4 py-3 border border-slate-600 text-gray-300 hover:bg-slate-700 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={saveStudent}
                className="flex-1 px-4 py-3 bg-teal-600 text-white font-semibold hover:bg-teal-700 transition-all shadow-md shadow-teal-500/30"
                disabled={groups.length === 0}
              >
                <FaCheckCircle className="inline-block mr-2" /> {isEditing ? "Save" : "Add"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Students;