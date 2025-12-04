// src/pages/Login.jsx
import React, { useState } from 'react';
import { signInWithPopup, signInWithEmailAndPassword } from "firebase/auth";
import { auth, googleProvider } from "../firebase"; 
import axios from 'axios';
import { useNavigate } from 'react-router-dom'; 
import './Auth.scss';

// 1. Import the Loader
import { ComponentLoader } from '../components/Loaders';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const authenticateWithBackend = async (user) => {
      try {
      const idToken = await user.getIdToken();

      const response = await axios.post('http://localhost:3000/auth/login', 
        { idToken }, 
        { withCredentials: true }
      );

      const { role } = response.data;

      if (role === 'admin') {
        navigate('/admin/dashboard');
      } else if (role === 'professor') {
        navigate('/professor/dashboard');
      } else {
        navigate('/dashboard'); 
      }

    } catch (error) {
      console.error("Backend Handshake Failed", error);
      alert("Login failed on server.");
      setLoading(false); // Stop loading if backend fails
    }
  };
  
    const handleLogin = async (e) => {
      e.preventDefault();
      setLoading(true);
      try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        authenticateWithBackend(userCredential.user);
      } catch (error) {
        setLoading(false);
        alert(error.message);
      }
    };
  
    const handleGoogleLogin = async () => {
      setLoading(true); // Start loading immediately
      try {
        const result = await signInWithPopup(auth, googleProvider);
        authenticateWithBackend(result.user);
      } catch (error) {
        setLoading(false);
        alert(error.message);
      }
    };

  return (
    <div className="auth-container">
      {/* 2. Show Loader Overlay if loading is true */}
      {loading && <ComponentLoader message="Authenticating..." />}

      <div className="auth-box">
        <div className="auth-header">
          <h2>Welcome Faculty</h2>
        </div>
        
        <p className="auth-subtitle">Log in to access your dashboard.</p>
        
        <form onSubmit={handleLogin}>
          <div className="input-group">
            <input 
              type="email" 
              placeholder="School Email Address" 
              required
              onChange={(e) => setEmail(e.target.value)} 
            />
          </div>
          
          <div className="input-group">
            <input 
              type="password" 
              placeholder="Password" 
              required
              onChange={(e) => setPassword(e.target.value)} 
            />
          </div>

          <button type="submit" className="primary-btn" disabled={loading}>
            Sign In
          </button>
        </form>
        
        <div className="divider">or</div>

        <button className="google-btn" onClick={handleGoogleLogin} disabled={loading}>
          <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
            <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/>
            <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.715H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853"/>
            <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
            <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
          </svg>
          Sign in with School Google Account
        </button>

        <p className="footer-text" style={{ fontStyle: 'italic', fontSize: '0.85rem' }}>
          Restricted Access. <br/>
          If you are a new faculty member, please contact the IT department.
        </p>
      </div>
    </div>
  );
};

export default Login;