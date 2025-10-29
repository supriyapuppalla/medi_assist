require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// ✅ Connect to MongoDB - IMPORTANT: This will access your real data
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mediassist';
mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB connected - accessing REAL data'))
.catch(err => console.error('❌ MongoDB connection failed:', err));

// Import models
const Patient = require('./models/Patient');
const Caretaker = require('./models/Caretaker');
const Appointment = require('./models/Appointment');

// ✅ HEALTH CHECK
app.get('/api/health', (req, res) => {
  res.json({ 
    message: 'Server is RUNNING with REAL database!', 
    timestamp: new Date().toISOString() 
  });
});

// ✅ LOGIN ENDPOINT - Now with database
app.post('/api/auth/login', async (req, res) => {
  try {
    console.log('🔐 LOGIN attempt:', req.body);
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        success: false,
        error: 'Email and password are required' 
      });
    }

    // For now, accept any login and find/create user in database
    let user;
    
    if (role === 'caretaker') {
      user = await Caretaker.findOne({ email });
      if (!user) {
        // Create new caretaker if doesn't exist
        user = new Caretaker({
          name: email.split('@')[0],
          email: email,
          phone: '123-456-7890',
          password: 'password'
        });
        await user.save();
        console.log('✅ Created new caretaker:', email);
      }
    } else {
      user = await Patient.findOne({ email });
      if (!user) {
        // Create new patient if doesn't exist
        user = new Patient({
          name: email.split('@')[0],
          email: email,
          age: 30,
          medicalHistory: 'None',
          phone: '123-456-7890',
          caretakerId: null
        });
        await user.save();
        console.log('✅ Created new patient:', email);
      }
    }

    console.log('✅ Login successful for:', email);
    
    res.json({
      success: true,
      message: 'Login successful!',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: role || 'caretaker',
        phone: user.phone
      },
      token: 'mock-jwt-token-' + Date.now()
    });

  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Login failed: ' + error.message 
    });
  }
});

// ✅ GET PATIENTS - From REAL database
app.get('/api/patients', async (req, res) => {
  try {
    console.log('🎯 GET PATIENTS request. Query:', req.query);
    
    const { caretakerId } = req.query;
    
    let patients;
    if (caretakerId) {
      // Get patients for specific caretaker
      patients = await Patient.find({ caretakerId });
    } else {
      // Get all patients
      patients = await Patient.find();
    }
    
    console.log(`✅ Found ${patients.length} patients in database`);
    
    res.json(patients);
    
  } catch (error) {
    console.error('❌ Get patients error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch patients: ' + error.message 
    });
  }
});

// ✅ ADD PATIENT - Save to REAL database
app.post('/api/patients', async (req, res) => {
  try {
    console.log('🎯 ADD PATIENT request:', req.body);
    
    const { caretakerId, patientEmail, patientPassword } = req.body;
    
    if (!caretakerId || !patientEmail) {
      return res.status(400).json({
        success: false,
        error: 'Caretaker ID and patient email are required'
      });
    }

    // Check if patient already exists
    let patient = await Patient.findOne({ email: patientEmail });
    
    if (patient) {
      // Update existing patient with caretakerId
      patient.caretakerId = caretakerId;
      await patient.save();
      console.log('✅ Updated existing patient with caretaker');
    } else {
      // Create new patient
      patient = new Patient({
        name: patientEmail.split('@')[0],
        email: patientEmail,
        age: 30, // Default age
        medicalHistory: 'General care',
        phone: '123-456-7890',
        caretakerId: caretakerId
      });
      await patient.save();
      console.log('✅ Created new patient');
    }

    // Update caretaker's patients array
    await Caretaker.findByIdAndUpdate(
      caretakerId,
      { $addToSet: { patients: patient._id } },
      { new: true }
    );

    res.json({
      success: true,
      message: 'Patient added successfully!',
      patient: patient
    });

  } catch (error) {
    console.error('❌ Add patient error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to add patient: ' + error.message
    });
  }
});

// ✅ DELETE PATIENT - From REAL database
app.delete('/api/patients/:id', async (req, res) => {
  try {
    console.log('🎯 DELETE PATIENT request. ID:', req.params.id);
    
    const patient = await Patient.findByIdAndDelete(req.params.id);
    
    if (!patient) {
      return res.status(404).json({
        success: false,
        error: 'Patient not found'
      });
    }

    // Remove patient from caretaker's patients array
    if (patient.caretakerId) {
      await Caretaker.findByIdAndUpdate(
        patient.caretakerId,
        { $pull: { patients: patient._id } }
      );
    }

    res.json({
      success: true,
      message: 'Patient deleted successfully!'
    });

  } catch (error) {
    console.error('❌ Delete patient error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete patient: ' + error.message
    });
  }
});

// ✅ EMERGENCY ENDPOINT
app.get('/api/emergency/caretaker/:caretakerId', (req, res) => {
  console.log('🎯 GET EMERGENCIES request. Caretaker ID:', req.params.caretakerId);
  res.json({ emergencies: [] });
});

// ✅ ADD APPOINTMENT - Save to REAL database
app.post('/api/appointments/add-appointment', async (req, res) => {
  try {
    console.log('🎯 ADD APPOINTMENT request:', req.body);
    
    const { patientId, caretakerId, doctorName, date } = req.body;
    
    const appointment = new Appointment({
      patientId,
      caretakerId,
      doctorName,
      date: new Date(date),
      status: 'scheduled'
    });
    
    await appointment.save();
    
    res.json({
      success: true,
      message: 'Appointment added successfully!',
      appointment: appointment
    });

  } catch (error) {
    console.error('❌ Add appointment error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to add appointment: ' + error.message
    });
  }
});

// ✅ GET APPOINTMENTS - From REAL database
app.get('/api/appointments', async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate('patientId')
      .populate('caretakerId');
    
    res.json(appointments);
  } catch (error) {
    console.error('❌ Get appointments error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch appointments'
    });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log('🚀 SERVER STARTED WITH REAL DATABASE!');
  console.log(`📍 Running on: http://localhost:${PORT}`);
  console.log('✅ Your existing patients will now be visible!');
});