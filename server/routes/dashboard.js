const express = require('express');
const router = express.Router();
const Patient = require('../models/Patient');
const Reminder = require('../models/Reminder');
const Appointment = require('../models/Appointment');

// Get patient dashboard data
router.get('/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;
    
    // Get patient basic info
    const patient = await Patient.findOne({ patientId }).populate('patientId', 'name email');
    
    // Get recent reminders
    const reminders = await Reminder.find({ patientId })
      .sort({ time: 1 })
      .limit(5);
    
    // Get upcoming appointments
    const appointments = await Appointment.find({ patientId })
      .sort({ date: 1 })
      .limit(5);
    
    res.json({
      success: true,
      patient,
      stats: {
        totalMedicines: reminders.length,
        upcomingAppointments: appointments.length,
        pendingTasks: reminders.filter(r => r.status === 'pending').length
      },
      recentReminders: reminders,
      upcomingAppointments: appointments
    });
  } catch (err) {
    console.error('Dashboard fetch error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;