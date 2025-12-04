import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import './Layout.scss';

const ProfessorLayout = () => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  return (
    <div className="layout-container professor-theme"> 
      <aside className="sidebar">
        <h3>Professor Portal</h3>
        <nav>
          <Link to="/professor/dashboard">My Classes</Link>
          <Link to="/professor/students">Student List</Link>
          <Link to="/professor/grades">Gradebook</Link>
        </nav>
        <button className="logout-btn" onClick={handleLogout}>Logout</button>
      </aside>

      <main className="main-content">
        <header>
          <span>Welcome, Professor</span>
        </header>
        <Outlet />
      </main>
    </div>
  );
};

export default ProfessorLayout;