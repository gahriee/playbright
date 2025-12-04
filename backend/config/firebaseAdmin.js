const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');
require('dotenv').config(); // Ensure dotenv is loaded to access process.env

if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        // Add your storage bucket URL here. 
        // Do NOT include "gs://" prefix, just the domain (e.g., "your-app.appspot.com")
        storageBucket: process.env.STORAGE_BUCKET 
    });
}

const db = admin.firestore();
const auth = admin.auth();
const bucket = admin.storage().bucket(); // Initialize Storage Bucket

module.exports = { admin, db, auth, bucket };