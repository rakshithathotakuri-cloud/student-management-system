import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const Sidebar = () => {
  const { logout, isAdmin, user } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-text">
          <span className="logo-accent">Student</span> MS
        </div>
        <div className="logo-sub">Management System v1.0</div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-title">Main</div>
        <NavLink to="/dashboard" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}>
          <span className="nav-icon">📊</span> Dashboard
        </NavLink>
        <NavLink to="/students" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}>
          <span className="nav-icon">👥</span> Students
        </NavLink>
        {isAdmin && (
          <>
            <div className="nav-section-title">Admin</div>
            <NavLink to="/students/add" className={({isActive}) => `nav-item ${isActive ? 'active' : ''}`}>
              <span className="nav-icon">➕</span> Add Student
            </NavLink>
          </>
        )}
        <div className="nav-section-title">Settings</div>
        <button className="nav-item" onClick={toggleTheme}>
          <span className="nav-icon">{isDark ? '☀️' : '🌙'}</span>
          {isDark ? 'Light Mode' : 'Dark Mode'}
        </button>
      </nav>

      <div className="sidebar-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <div className="avatar">{user?.username?.[0]?.toUpperCase()}</div>
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#e2e8f0' }}>{user?.username}</div>
            <div style={{ fontSize: '0.7rem', color: '#4f46e5' }}>{user?.role}</div>
          </div>
        </div>
        <button className="nav-item" onClick={handleLogout} style={{ color: '#ef4444' }}>
          <span className="nav-icon">🚪</span> Sign Out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
