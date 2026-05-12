import React from 'react';
import { Bell, Search, User, Menu } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import './Navbar.css';

const Navbar = () => {
  const location = useLocation();
  
  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'Dashboard';
    if (path === '/search') return 'Search Flights';
    if (path === '/my-bookings') return 'My Bookings';
    if (path.includes('/admin')) return 'Admin Panel';
    if (path === '/settings') return 'Settings';
    return 'SkyFlow';
  };

  return (
    <header className="navbar glass-effect">
      <div className="navbar-left">
        <button className="mobile-menu-btn">
          <Menu size={24} />
        </button>
        <div>
          <h1 className="page-title">{getPageTitle()}</h1>
          <p className="page-subtitle">SkyFlow Flight Management System</p>
        </div>
      </div>

      <div className="navbar-right">
        <div className="search-bar glass-effect">
          <Search size={18} />
          <input type="text" placeholder="Search flights, routes..." />
        </div>

        <button className="icon-btn glass-effect">
          <Bell size={20} />
          <span className="badge">3</span>
        </button>

        <div className="divider"></div>

        <div className="api-status">
          <div className="status-dot"></div>
          <span>Live API Connected</span>
        </div>

        <button className="user-profile-btn glass-effect">
          <User size={20} />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
