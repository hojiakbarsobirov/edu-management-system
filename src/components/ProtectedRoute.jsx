import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';

  if (!isAuthenticated) {
    // Agar foydalanuvchi autentifikatsiya qilinmagan bo'lsa, login sahifasiga yo'naltirish
    return <Navigate to="/" replace />;
  }

  // Agar autentifikatsiya qilingan bo'lsa, children'ni ko'rsatish
  return children;
};

export default ProtectedRoute;