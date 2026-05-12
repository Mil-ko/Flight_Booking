import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { User, Bell, Shield, Wallet, Globe, Moon, LogOut, ChevronRight, Sun } from 'lucide-react';
import './Settings.css';

const Settings = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('profile');

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'billing', label: 'Billing', icon: Wallet },
    { id: 'preferences', label: 'Preferences', icon: Globe },
  ];

  return (
    <div className="settings-page animate-fade-in">
      <div className="settings-sidebar">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <tab.icon size={18} />
            {tab.label}
          </button>
        ))}
        <div className="mt-auto pt-4 border-t border-white/5">
          <button className="tab-btn text-red-400 hover:bg-red-400/10" onClick={logout}>
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </div>

      <div className="settings-content">
        {activeTab === 'profile' && (
          <div className="settings-section">
            <h3 className="text-2xl font-black text-white mb-8">Profile Information</h3>
            <div className="form-grid">
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" defaultValue={user?.name} />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input type="email" defaultValue={user?.email} />
              </div>
              <div className="form-group">
                <label>Phone Number</label>
                <input type="text" placeholder="+1 (555) 000-0000" />
              </div>
              <div className="form-group">
                <label>Location</label>
                <input type="text" placeholder="Paris, France" />
              </div>
            </div>
            <button className="auth-btn px-10 py-4 w-auto">Save Changes</button>
          </div>
        )}

        {activeTab === 'preferences' && (
          <div className="settings-section">
            <h3 className="text-2xl font-black text-white mb-8">App Preferences</h3>
            <div className="space-y-4">
              <div className="preference-item">
                <div className="pref-info">
                  <h4 className="text-white font-bold">Display Theme</h4>
                  <p className="text-secondary text-xs">Switch between light and dark modes</p>
                </div>
                <button 
                  className={`theme-toggle-btn ${theme}`} 
                  onClick={toggleTheme}
                >
                  {theme === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
                  {theme.toUpperCase()} MODE
                </button>
              </div>

              <div className="preference-item">
                <div className="pref-info">
                  <h4 className="text-white font-bold">Email Notifications</h4>
                  <p className="text-secondary text-xs">Receive updates about your flights</p>
                </div>
                <div className="w-12 h-6 bg-primary rounded-full relative">
                  <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab !== 'profile' && activeTab !== 'preferences' && (
          <div className="flex flex-col items-center justify-center py-20 opacity-40">
            <Shield size={64} className="mb-4" />
            <p className="font-bold">Module configuration coming soon</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Settings;

