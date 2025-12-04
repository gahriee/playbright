import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import './Layout.scss';

// Icons
import { FiHome, FiUsers, FiSettings, FiLogOut, FiSun, FiMoon } from 'react-icons/fi';

const AdminLayout = () => {
  const navigate = useNavigate();
  const user = auth.currentUser;
  
  // Theme State
  const [isDarkMode, setIsDarkMode] = useState(false);

  // 1. On Mount: Check for saved cookie
  useEffect(() => {
    const match = document.cookie.match(new RegExp('(^| )theme=([^;]+)'));
    const savedTheme = match ? match[2] : 'light';
    
    if (savedTheme === 'dark') {
      setIsDarkMode(true);
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  }, []);

  // 2. Toggle Function
  const toggleTheme = (mode) => {
    const newTheme = mode === 'dark' ? 'dark' : 'light';
    setIsDarkMode(mode === 'dark');
    
    // Apply to DOM
    if (newTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }

    // Save to Cookie (Expires in 1 year)
    document.cookie = `theme=${newTheme}; path=/; max-age=31536000`;
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  return (
    <div className="layout-container">
      <aside className="sidebar">
        
        {/* UNIFIED IDENTITY CARD */}
        <div className="sidebar-identity-card">
          <div className="user-row">
             <div className="user-info">
               <span>Administrator</span>
               <small>{user?.email}</small>
             </div>
          </div>
        </div>

        {/* Navigation */}
        <nav>
          <span className="nav-label">Main Menu</span>
          
          <NavLink to="/admin/dashboard" className={({ isActive }) => (isActive ? 'active' : '')}>
            <FiHome /> Dashboard
          </NavLink>
          
          <NavLink to="/admin/faculty" className={({ isActive }) => (isActive ? 'active' : '')}>
            <FiUsers /> Manage Faculty
          </NavLink>
          
          <NavLink to="/admin/students" className={({ isActive }) => (isActive ? 'active' : '')}>
            <FiUsers /> Manage Students
          </NavLink>
          
          <span className="nav-label">System</span>
          
          <NavLink to="/admin/settings" className={({ isActive }) => (isActive ? 'active' : '')}>
            <FiSettings /> Settings
          </NavLink>
        </nav>

        {/* BOTTOM ACTIONS */}
        <div className="sidebar-footer">
          {/* Theme Switcher */}
          <div className="theme-toggle-wrapper">
            <button 
              className={`theme-btn ${!isDarkMode ? 'active' : ''}`} 
              onClick={() => toggleTheme('light')}
            >
              <FiSun />
            </button>
            <button 
              className={`theme-btn ${isDarkMode ? 'active' : ''}`} 
              onClick={() => toggleTheme('dark')}
            >
              <FiMoon />
            </button>
          </div>

          <button onClick={handleLogout} className="logout-btn-full">
            <FiLogOut /> Sign Out
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet /> 
      </main>
    </div>
  );
};

export default AdminLayout;