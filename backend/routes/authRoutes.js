const express = require('express');
const router = express.Router();
const admin = require('../config/firebaseAdmin'); 

router.post('/login', async (req, res) => {
    const { idToken } = req.body; 

    if (!idToken) {
        return res.status(400).send({ status: 'error', message: 'ID Token required.' });
    }

    try {
        const decodedToken = await admin.auth().verifyIdToken(idToken);

        const expiresIn = 1000 * 60 * 60 * 24 * 5; 
        const sessionCookie = await admin.auth().createSessionCookie(idToken, { expiresIn });
        
        const options = { 
            maxAge: expiresIn, 
            httpOnly: true, 
            secure: process.env.NODE_ENV === 'production'
        };
        
        res.cookie('__session', sessionCookie, options); 

        res.status(200).send({ 
            status: 'success', 
            message: 'User logged in.', 
            role: 'admin' 
        });

    } catch (error) {
        console.error('Authentication Error:', error.message);
        res.status(401).send({ status: 'error', message: 'Authentication failed.' });
    }
});

router.post('/logout', (req, res) => {
    res.clearCookie('__session');
    res.status(200).send({ status: 'success', message: 'Logged out successfully.' });
});

module.exports = router;