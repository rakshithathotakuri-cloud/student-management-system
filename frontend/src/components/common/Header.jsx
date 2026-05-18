import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

const Header = ({ title }) => {
  const { isDark, toggleTheme } = useTheme();
  const { user } = useAuth();

  return (
    <header className="header">
      <div className="header-left">
        <div className="page-title">{title}</div>
      </div>
      <div className="header-right">
        <button
          className={`theme-toggle ${isDark ? 'active' : ''}`}
          onClick={toggleTheme}
          title="Toggle theme"
        >
          <div className="theme-toggle-thumb" />
        </button>
        <div className="user-info">
          <div className="avatar">{user?.username?.[0]?.toUpperCase()}</div>
          <div>
            <div className="user-name">{user?.username}</div>
            <div className="user-role">{user?.role}</div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
