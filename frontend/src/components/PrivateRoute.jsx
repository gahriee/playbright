import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '../firebase';
// 1. Import the Loader
import { ComponentLoader } from './Loaders';

const PrivateRoute = ({ children }) => {
  const [user, loading] = useAuthState(auth);

  if (loading) {
    // 2. Use the loader with a specific message
    return <ComponentLoader message="Verifying access..." />;
  }

  // If user is not logged in, kick them back to Login
  if (!user) {
    return <Navigate to="/login" />;
  }

  // If logged in, let them see the page
  return children;
};

export default PrivateRoute;