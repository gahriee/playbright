// src/firebase.js

// 1. Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// ⬇️ ADD THESE IMPORTS ⬇️
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBZtIkzqoBP9f0HiMnQWJoD507PD9bhUlM",
  authDomain: "playbright-4c1cd.firebaseapp.com",
  projectId: "playbright-4c1cd",
  storageBucket: "playbright-4c1cd.firebasestorage.app",
  messagingSenderId: "94110522316",
  appId: "1:94110522316:web:ea7498a43007770f09db69",
  measurementId: "G-6N2ENVXY3P"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// ⬇️ ADD THESE EXPORTS ⬇️
// This initializes the Auth service and exports it so Login.jsx can use it
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();