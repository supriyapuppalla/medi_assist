const express = require('express');
const router = express.Router();
const Emergency = require('../models/Emergency');
const Patient = require('../models/Patient');

// Create emergency alert
router.post('/', async (req, res) => {
  try {
    const { patientId, message, location } = req.body;
    
    console.log('🚨 Emergency alert received:', { patientId, message, location });
    
    if (!patientId) {
      return res.status(400).json({ 
        success: false, 
        message: 'Patient ID is required' 
      });
    }

    const emergency = new Emergency({
      patientId,
      message: message || 'Emergency assistance needed!',
      location: location || 'Location not provided',
      status: 'active',
      responded: false
    });

    await emergency.save();
    
    res.json({ 
      success: true, 
      message: 'Emergency alert sent to your caretakers!',
      emergency
    });
    
  } catch (err) {
    console.error('💥 Emergency alert error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Server error: ' + err.message 
    });
  }
});

// Get emergencies for caretaker (all patients under their care)
router.get('/caretaker/:caretakerId', async (req, res) => {
  try {
    const { caretakerId } = req.params;
    
    console.log('📋 Fetching emergencies for caretaker:', caretakerId);
    
    // Get all patients for this caretaker
    const patients = await Patient.find({ caretakerId });
    console.log('👥 Patients found:', patients.length);
    
    if (patients.length === 0) {
      return res.json({ 
        success: true, 
        emergencies: [],
        message: 'No patients found for this caretaker'
      });
    }

    const patientIds = patients.map(p => p.patientId.toString());
    console.log('🆔 Patient IDs:', patientIds);
    
    // Get emergencies for these patients
    const emergencies = await Emergency.find({ 
      patientId: { $in: patientIds } 
    })
    .sort({ createdAt: -1 })
    .limit(10);
    
    console.log('🚨 Emergencies found:', emergencies.length);

    // Add patient names to emergencies
    const emergenciesWithDetails = emergencies.map(emergency => {
      const patient = patients.find(p => p.patientId.toString() === emergency.patientId.toString());
      return {
        ...emergency.toObject(),
        patientName: patient?.name || 'Unknown Patient',
        patientEmail: patient?.email || 'Unknown'
      };
    });

    res.json({ 
      success: true, 
      emergencies: emergenciesWithDetails 
    });
    
  } catch (err) {
    console.error('💥 Emergency fetch error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Server error: ' + err.message 
    });
  }
});

// Get emergencies for specific patient
router.get('/patient/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;
    
    const emergencies = await Emergency.find({ patientId })
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({ 
      success: true, 
      emergencies 
    });
    
  } catch (err) {
    console.error('Emergency fetch error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update emergency status (mark as responded/resolved)
router.patch('/:id/status', async (req, res) => {
  try {
    const { status, responded } = req.body;
    
    const updateData = {};
    if (status) updateData.status = status;
    if (responded !== undefined) updateData.responded = responded;

    const emergency = await Emergency.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    if (!emergency) {
      return res.status(404).json({ 
        success: false, 
        message: 'Emergency alert not found' 
      });
    }

    res.json({ 
      success: true, 
      message: 'Emergency status updated',
      emergency 
    });
    
  } catch (err) {
    console.error('Update emergency error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// End emergency (patient confirms emergency is over)
router.patch('/:id/end', async (req, res) => {
  try {
    const emergency = await Emergency.findByIdAndUpdate(
      req.params.id,
      { 
        status: 'resolved',
        endedAt: new Date()
      },
      { new: true }
    );

    if (!emergency) {
      return res.status(404).json({ 
        success: false, 
        message: 'Emergency alert not found' 
      });
    }

    res.json({ 
      success: true, 
      message: 'Emergency marked as resolved',
      emergency 
    });
    
  } catch (err) {
    console.error('End emergency error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;