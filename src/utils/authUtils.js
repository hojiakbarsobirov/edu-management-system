// src/utils/authUtils.js

export const logout = () => {
  localStorage.removeItem('isAuthenticated');
  localStorage.removeItem('teacherId');
  localStorage.removeItem('teacherLogin');
  localStorage.removeItem('teacherFirstName');
  localStorage.removeItem('teacherLastName');
  
  console.log('✅ Logout muvaffaqiyatli');
};

/**
 * Hozirgi o'qituvchi ma'lumotlarini olish
 */
export const getCurrentTeacher = () => {
  return {
    id: localStorage.getItem('teacherId'),
    login: localStorage.getItem('teacherLogin'),
    firstName: localStorage.getItem('teacherFirstName'),
    lastName: localStorage.getItem('teacherLastName'),
    isAuthenticated: localStorage.getItem('isAuthenticated') === 'true'
  };
};

/**
 * O'qituvchining to'liq ismini olish
 */
export const getTeacherFullName = () => {
  const firstName = localStorage.getItem('teacherFirstName') || '';
  const lastName = localStorage.getItem('teacherLastName') || '';
  
  if (firstName && lastName) {
    return `${firstName} ${lastName}`;
  } else if (firstName) {
    return firstName;
  } else if (lastName) {
    return lastName;
  } else {
    return localStorage.getItem('teacherLogin') || 'Teacher';
  }
};