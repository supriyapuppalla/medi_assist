const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');

// Add appointment
router.post('/', async (req, res) => {
  try {
    const { patientId, caretakerId, doctor, date, notes } = req.body;
    
    console.log('📅 Add appointment request:', { patientId, caretakerId, doctor, date });
    
    if (!patientId || !caretakerId || !doctor || !date) {
      return res.status(400).json({ 
        success: false, 
        message: 'Missing required fields: patientId, caretakerId, doctor, and date are required' 
      });
    }

    const appointment = new Appointment({ 
      patientId, 
      caretakerId, 
      doctor, 
      date: new Date(date),
      notes: notes || ''
    });
    
    await appointment.save();

    res.json({ 
      success: true, 
      message: 'Appointment added successfully', 
      appointment 
    });
  } catch (err) {
    console.error('Appointment add error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Server error: ' + err.message 
    });
  }
});

// Get appointments
router.get('/', async (req, res) => {
  try {
    const { patientId, caretakerId } = req.query;
    const filter = {};
    
    if (patientId && patientId !== 'undefined') filter.patientId = patientId;
    if (caretakerId && caretakerId !== 'undefined') filter.caretakerId = caretakerId;

    const appointments = await Appointment.find(filter).sort({ date: 1 });

    res.json({ success: true, appointments });
  } catch (err) {
    console.error('Appointments fetch error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Delete appointment
router.delete('/:id', async (req, res) => {
  try {
    await Appointment.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Appointment deleted successfully' });
  } catch (err) {
    console.error('Delete appointment error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;