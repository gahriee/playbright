const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173', 
  credentials: true, 
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
}));

app.use(express.json({ limit: '10mb' })); 
app.use(cookieParser());

// --- ROUTES ---
app.get('/', (req, res) => {
  res.send('Backend (Firebase Mode) is running!');
});

const authRoutes = require('./routes/authRoutes');
const facultyRoutes = require('./routes/facultyRoutes'); 
const studentRoutes = require('./routes/studentRoutes');

app.use('/auth', authRoutes);
app.use('/api/faculty', facultyRoutes); 
app.use('/api/students', studentRoutes);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('Something broke!');
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Accepting requests from: ${process.env.CLIENT_URL}`);
});