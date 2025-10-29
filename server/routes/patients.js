const express = require('express');
const router = express.Router();
const Patient = require('../models/Patient');
const User = require('../models/User');
const Reminder = require('../models/Reminder');
const Appointment = require('../models/Appointment');
const Emergency = require('../models/Emergency');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

// Add patient (link existing patient account)
router.post('/', async (req, res) => {
  try {
    const { caretakerId, patientEmail, patientPassword } = req.body;
    
    console.log('📝 Add patient request:', { caretakerId, patientEmail });
    
    if (!caretakerId || !patientEmail || !patientPassword) {
      return res.status(400).json({ 
        success: false, 
        message: 'Missing required fields' 
      });
    }

    const patientUser = await User.findOne({ email: patientEmail, role: 'patient' });
    
    if (!patientUser) {
      return res.status(404).json({ 
        success: false, 
        message: 'Patient account not found.' 
      });
    }

    const isPasswordValid = await bcrypt.compare(patientPassword, patientUser.password);
    
    if (!isPasswordValid) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid patient password.' 
      });
    }

    const existingRelationship = await Patient.findOne({ 
      caretakerId, 
      patientId: patientUser._id 
    });
    
    if (existingRelationship) {
      return res.status(400).json({ 
        success: false, 
        message: 'This patient is already added to your care.' 
      });
    }

    const patient = new Patient({
      caretakerId,
      patientId: patientUser._id,
      name: patientUser.name,
      email: patientUser.email,
    });

    await patient.save();
    
    res.json({ 
      success: true, 
      message: 'Patient successfully added to your care!', 
      patient 
    });
    
  } catch (err) {
    console.error('💥 Add patient error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Server error: ' + err.message 
    });
  }
});

// Get all patients for caretaker
router.get('/', async (req, res) => {
  try {
    const { caretakerId } = req.query;
    
    if (!caretakerId) {
      return res.status(400).json({ 
        success: false, 
        message: 'caretakerId query parameter is required' 
      });
    }
    
    const patients = await Patient.find({ caretakerId });
    res.json({ success: true, patients });
    
  } catch (err) {
    console.error('Get patients error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ✅ FIX: Get single patient by ID (for PatientPage)
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    console.log('🔍 Fetching patient with ID:', id);
    
    // Check if ID is a valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid patient ID format' 
      });
    }

    // Find patient by relationship ID (_id)
    const patient = await Patient.findById(id);
    console.log('📋 Patient found by ID:', patient);
    
    if (!patient) {
      // Let's check what patients exist in the database
      const allPatients = await Patient.find({});
      console.log('📊 All patients in database:', allPatients.map(p => ({
        _id: p._id,
        patientId: p.patientId,
        name: p.name,
        email: p.email,
        caretakerId: p.caretakerId
      })));
      
      return res.status(404).json({ 
        success: false, 
        message: `Patient relationship not found. ID: ${id}` 
      });
    }

    // Get user details for the patient
    const patientUser = await User.findById(patient.patientId);
    console.log('👤 Patient user found:', patientUser);
    
    if (!patientUser) {
      return res.status(404).json({ 
        success: false, 
        message: 'Patient user account not found' 
      });
    }

    res.json({
      success: true,
      patient: {
        _id: patient._id,
        patientId: patient.patientId,
        name: patientUser.name,
        email: patientUser.email,
        caretakerId: patient.caretakerId
      }
    });
    
  } catch (err) {
    console.error('💥 Get patient error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Server error: ' + err.message 
    });
  }
});

// Get patient dashboard data with reminders
router.get('/:id/dashboard', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find patient relationship
    let patientRelation = await Patient.findById(id);
    
    if (!patientRelation) {
      patientRelation = await Patient.findOne({ patientId: id });
    }
    
    if (!patientRelation) {
      return res.status(404).json({ 
        success: false, 
        message: 'Patient not found in your care' 
      });
    }

    // Get patient user details
    const patientUser = await User.findById(patientRelation.patientId);
    
    if (!patientUser) {
      return res.status(404).json({ 
        success: false, 
        message: 'Patient user account not found' 
      });
    }

    // Get reminders for this patient
    const reminders = await Reminder.find({ patientId: patientRelation.patientId.toString() })
      .sort({ time: 1 });
    
    // Get appointments
    const appointments = await Appointment.find({ patientId: patientRelation.patientId.toString() })
      .sort({ date: 1 });
    
    // Get emergencies
    const emergencies = await Emergency.find({ patientId: patientRelation.patientId.toString() })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      patient: {
        _id: patientRelation._id,
        patientId: patientRelation.patientId.toString(),
        name: patientUser.name,
        email: patientUser.email,
        role: 'patient'
      },
      reminders,
      appointments: appointments.slice(0, 5),
      emergencies: emergencies.slice(0, 5),
      stats: {
        totalReminders: reminders.length,
        totalAppointments: appointments.length,
        totalEmergencies: emergencies.length
      }
    });
    
  } catch (err) {
    console.error('Patient dashboard error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Delete patient relationship
router.delete('/:patientId', async (req, res) => {
  try {
    await Patient.findByIdAndDelete(req.params.patientId);
    res.json({ success: true, message: 'Patient removed from care' });
  } catch (err) {
    console.error('Delete patient error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Debug route to check all patients
router.get('/debug/check-data', async (req, res) => {
  try {
    const patients = await Patient.find({});
    const users = await User.find({});
    
    res.json({
      success: true,
      totalPatients: patients.length,
      totalUsers: users.length,
      patients: patients.map(p => ({
        _id: p._id,
        patientId: p.patientId,
        name: p.name,
        email: p.email,
        caretakerId: p.caretakerId
      })),
      users: users.map(u => ({
        _id: u._id,
        name: u.name,
        email: u.email,
        role: u.role
      }))
    });
  } catch (err) {
    console.error('Debug error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Debug route to check specific patient
router.get('/debug/find/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    console.log('🔍 DEBUG: Looking for patient with ID:', id);
    
    // Try multiple ways to find the patient
    const byId = await Patient.findById(id);
    const byPatientId = await Patient.findOne({ patientId: id });
    const allPatients = await Patient.find({});
    
    res.json({
      success: true,
      searchedId: id,
      foundById: byId,
      foundByPatientId: byPatientId,
      allPatients: allPatients.map(p => ({
        _id: p._id,
        patientId: p.patientId,
        name: p.name,
        email: p.email,
        caretakerId: p.caretakerId
      }))
    });
  } catch (err) {
    console.error('Debug find error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;