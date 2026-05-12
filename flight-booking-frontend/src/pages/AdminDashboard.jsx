import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Users, Plane, Calendar, TrendingUp, AlertCircle, RefreshCw } from 'lucide-react';
import './AdminDashboard.css';
import './AdminTable.css'
import { useState } from 'react';

const AdminDashboard = () => {

  const { user } = useAuth();
  const navigate = useNavigate();

  const stats = [
    { label: 'Total Users', value: '1,280', icon: Users, color: 'var(--primary)', trend: '+12%' },
    { label: 'Active Flights', value: '45', icon: Plane, color: '#10b981', trend: '+5%' },
    { label: 'Revenue (MTD)', value: '$52,400', icon: TrendingUp, color: '#f59e0b', trend: '+18%' },
    { label: 'Pending Issues', value: '3', icon: AlertCircle, color: '#f87171', trend: '-2%' },
  ];

  const recentEvents = [
    { id: '1', user: 'Mark Wilson', action: 'Booked SF-102 (First Class)', time: '12 mins ago' },
    { id: '2', user: 'System', action: 'Daily database backup successful', time: '1 hour ago' },
    { id: '3', user: 'Sarah Lane', action: 'New account registered', time: '3 hours ago' },
    { id: '4', user: 'Admin', action: 'Updated pricing for Tokyo route', time: '5 hours ago' },
  ];

  return (
    <div className="admin-dashboard animate-in">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="page-title">Admin Control Panel</h1>
          <p className="page-subtitle">Real-time platform overview and management</p>
        </div>
        <button className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-xl text-xs font-bold hover:bg-white/10 transition-colors">
          <RefreshCw size={14} />
          REFRESH DATA
        </button>
      </div>

      <div className="dashboard-grid">
        {stats.map((stat, i) => (
          <div key={i} className="stat-card glass-effect frosted-card">
            <div className="stat-header">
              <div className="stat-icon" style={{ color: stat.color }}>
                <stat.icon size={22} />
              </div>
              <span className={`text-xs font-bold ${stat.trend.startsWith('+') ? 'text-green-400' : 'text-red-400'}`}>
                {stat.trend}
              </span>
            </div>
            <div className="mt-2">
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-10">
        <div className="recent-bookings glass-effect frosted-card m-0">
          <div className="section-header">
            <h2>System Audit Log</h2>
            <button className="view-all">Full Logs</button>
          </div>
          <div className="flex flex-col gap-4">
            {recentEvents.map(event => (
              <div key={event.id} className="flex items-center justify-between p-4 bg-white/3 border border-white/5 rounded-2xl">
                <div>
                  <div className="text-sm font-bold text-white">{event.user}</div>
                  <div className="text-xs text-secondary mt-1">{event.action}</div>
                </div>
                <div className="text-[10px] font-bold text-secondary uppercase tracking-wider">{event.time}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-effect frosted-card p-8 flex flex-col gap-6">
          <h2 className="text-xl font-extrabold text-white">Quick Management</h2>
          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => navigate('/admin/users')}
              className="p-6 bg-primary/10 border border-primary/20 rounded-3xl text-left hover:bg-primary/20 transition-all group"
            >
              <Users className="text-primary mb-4" />
              <div className="font-bold text-white">Users</div>
              <div className="text-xs text-secondary mt-1">Manage accounts</div>
            </button>
            <button 
              onClick={() => navigate('/admin/flights')}
              className="p-6 bg-green-500/10 border border-green-500/20 rounded-3xl text-left hover:bg-green-500/20 transition-all"
            >
              <Plane className="text-green-400 mb-4" />
              <div className="font-bold text-white">Flights</div>
              <div className="text-xs text-secondary mt-1">Update schedules</div>
            </button>
            <button 
              onClick={() => navigate('/admin/bookings')}
              className="p-6 bg-yellow-500/10 border border-yellow-500/20 rounded-3xl text-left hover:bg-yellow-500/20 transition-all"
            >
              <Calendar className="text-yellow-400 mb-4" />
              <div className="font-bold text-white">Bookings</div>
              <div className="text-xs text-secondary mt-1">Review activity</div>
            </button>
            <button className="p-6 bg-purple-500/10 border border-purple-500/20 rounded-3xl text-left hover:bg-purple-500/20 transition-all cursor-not-allowed opacity-50">
              <TrendingUp className="text-purple-400 mb-4" />
              <div className="font-bold text-white">Finances</div>
              <div className="text-xs text-secondary mt-1">View reports (Soon)</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
