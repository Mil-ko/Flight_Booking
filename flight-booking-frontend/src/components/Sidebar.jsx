import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Search, 
  Ticket, 
  Settings, 
  LogOut, 
  ChevronLeft, 
  ChevronRight,
  Plane,
  Users,
  BarChart3,
  BookOpen,
  Moon,
  Sun
} from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { UserRole } from '../constants';
import './Sidebar.css';

const Sidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/', roles: [UserRole.USER, UserRole.ADMIN] },
    { label: 'Search Flights', icon: Search, path: '/search', roles: [UserRole.USER, UserRole.ADMIN] },
    { label: 'My Bookings', icon: Ticket, path: '/my-bookings', roles: [UserRole.USER] },
    { label: 'Admin Dashboard', icon: BarChart3, path: '/admin', roles: [UserRole.ADMIN] },
    { label: 'Manage Flights', icon: Plane, path: '/admin/flights', roles: [UserRole.ADMIN] },
    { label: 'Manage Bookings', icon: BookOpen, path: '/admin/bookings', roles: [UserRole.ADMIN] },
    { label: 'Manage Users', icon: Users, path: '/admin/users', roles: [UserRole.ADMIN] },
    { label: 'Settings', icon: Settings, path: '/settings', roles: [UserRole.USER, UserRole.ADMIN] },
  ];

  const filteredNavItems = navItems.filter(item => 
    user && item.roles.includes(user.role)
  );

  return (
    <motion.aside 
      className={`sidebar glass-effect ${isCollapsed ? 'collapsed' : ''}`}
      animate={{ width: isCollapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)' }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      <div className="sidebar-header">
        {!isCollapsed && (
          <div className="logo">
            <div className="logo-icon">
              <Plane size={24} />
            </div>
            <span>Sky<span>Flow</span></span>
          </div>
        )}
        <button className="collapse-btn" onClick={() => setIsCollapsed(!isCollapsed)}>
          {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>

      <nav className="sidebar-nav">
        {filteredNavItems.map((item) => (
          <NavLink 
            key={item.path} 
            to={item.path} 
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <item.icon size={22} />
            {!isCollapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="theme-toggle" onClick={toggleTheme}>
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          {!isCollapsed && <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>}
        </button>

        <div className="user-info">
          <div className="avatar bg-gradient-to-tr from-indigo-500 to-cyan-400">
            {user?.name?.charAt(0)}
          </div>
          {!isCollapsed && (
            <div className="details">
              <span className="name">{user?.name}</span>
              <span className="role">{user?.role === UserRole.ADMIN ? 'Administrator' : 'Platinum Member'}</span>
            </div>
          )}
        </div>

        <button className="logout-btn" onClick={handleLogout}>
          <LogOut size={20} />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>
    </motion.aside>
  );
};

export default Sidebar;
