import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '../firebase';
// 1. Import the Loader
import { ComponentLoader } from './Loaders';

const PublicRoute = ({ children }) => {
  const [user, loading] = useAuthState(auth);

  if (loading) {
    // 2. Use the loader (checking if they are already logged in)
    return <ComponentLoader message="Checking session..." />;
  }

  // If user IS logged in, redirect them away from the login page
  if (user) {
    // Since we are forcing 'admin' right now, send them to Admin Dashboard
    return <Navigate to="/admin/dashboard" replace />;
  }

  // If user is NOT logged in, let them see the Login/Register page
  return children;
};

export default PublicRoute;