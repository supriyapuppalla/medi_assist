require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/auth');
const apiRoutes = require('./routes/api');
const patientRoutes = require('./routes/patients');
const remindersRoutes = require('./routes/reminders');
const appointmentsRoutes = require('./routes/appointments');
const expiryRoutes = require('./routes/expiry');
const emergencyRoutes = require('./routes/emergency');

const app = express();

// ✅ CORS setup (safe + beginner-friendly)
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests from localhost (frontend dev)
    if (!origin || origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) {
      callback(null, true);
    } else {
      callback(new Error('CORS policy: Not allowed by server.'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

// ✅ Middleware
app.use(express.json());

// ✅ Routes
app.use('/api/auth', authRoutes);
app.use('/api', apiRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/reminders', remindersRoutes);
app.use('/api/appointments', appointmentsRoutes);
app.use('/api/expiry', expiryRoutes);
app.use('/api/emergency', emergencyRoutes);

// ✅ Serve frontend in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '..', 'client', 'dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'client', 'dist', 'index.html'));
  });
}

const PORT = process.env.PORT || 5000;

// ✅ Database connection + server start
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    console.log('✅ MongoDB connected');
    console.log('🌿 MONGO_URI:', process.env.MONGO_URI);

    // Close any previous port listeners before starting
    const server = app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

    // Handle EADDRINUSE gracefully
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use. Trying port ${PORT + 1}...`);
        app.listen(PORT + 1, () => console.log(`✅ Server now running on port ${PORT + 1}`));
      } else {
        console.error('Server error:', err);
      }
    });
  })
  .catch(err => {
    console.error('❌ Mongo connection error:', err.message);
  });
