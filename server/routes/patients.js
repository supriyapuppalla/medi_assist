const express = require('express');
const router = express.Router();
const Patient = require('../models/Patient');
const Caretaker = require('../models/Caretaker');

// Get all patients for caretaker - FIXED
router.get('/', async (req, res) => {
  try {
    const { caretakerId } = req.query;
    
    if (!caretakerId) {
      return res.status(400).json({ 
        success: false, 
        message: 'caretakerId query parameter is required' 
      });
    }
    
    // Direct approach: Find patients by caretakerId
    const patients = await Patient.find({ caretakerId });
    
    console.log(`📋 Found ${patients.length} patients for caretaker ${caretakerId}`);
    
    res.json({ 
      success: true, 
      patients 
    });
    
  } catch (err) {
    console.error('Get patients error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Server error: ' + err.message 
    });
  }
});

// Add patient to caretaker - FIXED
router.post('/', async (req, res) => {
  try {
    const { caretakerId, patientEmail } = req.body;
    
    console.log('📝 Add patient request:', { caretakerId, patientEmail });
    
    if (!caretakerId || !patientEmail) {
      return res.status(400).json({ 
        success: false, 
        message: 'Caretaker ID and patient email are required' 
      });
    }

    // Find patient by email
    const patient = await Patient.findOne({ email: patientEmail });
    
    if (!patient) {
      return res.status(404).json({ 
        success: false, 
        message: 'Patient not found with this email. Patient must login first to create account.' 
      });
    }

    // Check if patient already has a caretaker
    if (patient.caretakerId && patient.caretakerId.toString() === caretakerId) {
      return res.status(400).json({ 
        success: false, 
        message: 'Patient is already assigned to you' 
      });
    }

    // Update patient with caretakerId
    patient.caretakerId = caretakerId;
    await patient.save();
    
    console.log('✅ Patient added successfully:', patient.email);
    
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

// Get single patient by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const patient = await Patient.findById(id);
    
    if (!patient) {
      return res.status(404).json({ 
        success: false, 
        message: 'Patient not found' 
      });
    }

    res.json({
      success: true,
      patient
    });
    
  } catch (err) {
    console.error('Get patient error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Server error: ' + err.message 
    });
  }
});

// Debug route to see all patients in database
router.get('/debug/all-patients', async (req, res) => {
  try {
    const allPatients = await Patient.find({});
    
    res.json({
      success: true,
      total: allPatients.length,
      patients: allPatients.map(p => ({
        _id: p._id,
        name: p.name,
        email: p.email,
        age: p.age,
        phone: p.phone,
        caretakerId: p.caretakerId
      }))
    });
  } catch (err) {
    console.error('Debug error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;