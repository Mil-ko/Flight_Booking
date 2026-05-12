import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import './Layout.css';

const ProtectedRoute = ({ roles }) => {
  const { isAuthenticated, user, isLoading } = useAuth();
console.log('USER:', user);
console.log('REQUIRED ROLES:', roles);
console.log('HAS ACCESS:', roles?.includes(user?.role));
  if (isLoading) return <div className="loading-screen">SkyFlow is taking off...</div>;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (roles && user && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="layout-container">
      <Sidebar />
      <main className="main-content">
        <Navbar />
        <div className="content-inner animate-fade-in">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default ProtectedRoute;
