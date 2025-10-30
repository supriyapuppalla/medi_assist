require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();

/* ---------------- MIDDLEWARE ---------------- */
app.use(cors());
app.use(express.json());

/* ---------------- DATABASE ---------------- */
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mediassist', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB connected'))
.catch(err => console.error('❌ MongoDB connection error:', err));

/* ---------------- ROUTES ---------------- */
app.get('/', (req, res) => {
  res.send('Welcome to MediAssist API 💚');
});

// Import route modules
const authRoutes = require('./routes/auth');
const apiRoutes = require('./routes/api');
const patientRoutes = require('./routes/patients');
const remindersRoutes = require('./routes/reminders');
const appointmentsRoutes = require('./routes/appointments');
const expiryRoutes = require('./routes/expiry');
const emergencyRoutes = require('./routes/emergency');

// Use them under proper base paths
app.use('/api/auth', authRoutes);
app.use('/api/core', apiRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/reminders', remindersRoutes);
app.use('/api/appointments', appointmentsRoutes);
app.use('/api/expiry', expiryRoutes);
app.use('/api/emergency', emergencyRoutes);

/* ---------------- ERROR HANDLER ---------------- */
app.use((err, req, res, next) => {
  console.error('🔥 Global error:', err.stack);
  res.status(500).json({ success: false, message: 'Internal Server Error' });
});

/* ---------------- SERVER START ---------------- */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
