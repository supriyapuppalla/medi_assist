const express = require('express');
const router = express.Router();
const Reminder = require('../models/Reminder');
const Patient = require('../models/Patient');
const User = require('../models/User');

// Add reminder
router.post('/', async (req, res) => {
  try {
    const { patientId, caretakerId, name, time, dosage, frequency, notes } = req.body;
    
    console.log('💊 Add reminder request:', { patientId, caretakerId, name, time });
    
    if (!patientId || !caretakerId || !name || !time) {
      return res.status(400).json({ 
        success: false, 
        message: 'Missing required fields: patientId, caretakerId, name, and time are required' 
      });
    }

    const reminder = new Reminder({
      patientId: patientId.toString(),
      caretakerId: caretakerId.toString(),
      name,
      dosage: dosage || '',
      time: new Date(time),
      frequency: frequency || 'daily',
      notes: notes || '',
      status: 'pending',
    });

    await reminder.save();
    
    // Populate the response with patient and caretaker info
    const populatedReminder = await Reminder.findById(reminder._id);
    
    console.log('✅ Reminder saved successfully');
    
    res.status(201).json({ 
      success: true, 
      message: 'Medicine reminder added successfully!',
      reminder: populatedReminder
    });
    
  } catch (error) {
    console.error('💥 Add reminder error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error: ' + error.message 
    });
  }
});

// Get reminders with patient details
router.get('/', async (req, res) => {
  try {
    const { patientId, caretakerId } = req.query;
    const filter = {};
    
    if (patientId && patientId !== 'undefined') filter.patientId = patientId;
    if (caretakerId && caretakerId !== 'undefined') filter.caretakerId = caretakerId;

    console.log('📋 Fetching reminders with filter:', filter);

    const reminders = await Reminder.find(filter)
      .sort({ time: 1 });

    // Get patient names for the reminders
    const remindersWithDetails = await Promise.all(
      reminders.map(async (reminder) => {
        try {
          // Get patient details
          const patientUser = await User.findById(reminder.patientId);
          const patientRelation = await Patient.findOne({ patientId: reminder.patientId });
          
          // Get caretaker details
          const caretakerUser = await User.findById(reminder.caretakerId);
          
          return {
            ...reminder.toObject(),
            patientName: patientUser?.name || 'Unknown Patient',
            caretakerName: caretakerUser?.name || 'Unknown Caretaker',
            patientEmail: patientUser?.email || 'Unknown'
          };
        } catch (err) {
          console.error('Error populating reminder details:', err);
          return {
            ...reminder.toObject(),
            patientName: 'Unknown Patient',
            caretakerName: 'Unknown Caretaker',
            patientEmail: 'Unknown'
          };
        }
      })
    );

    res.json({ 
      success: true, 
      reminders: remindersWithDetails 
    });
    
  } catch (error) {
    console.error('📋 Fetch reminders error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Update reminder status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const reminder = await Reminder.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    
    if (!reminder) {
      return res.status(404).json({ 
        success: false, 
        message: 'Reminder not found' 
      });
    }
    
    res.json({ success: true, reminder });
  } catch (error) {
    console.error('Update reminder error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Delete reminder
router.delete('/:id', async (req, res) => {
  try {
    await Reminder.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Reminder deleted successfully' });
  } catch (error) {
    console.error('Delete reminder error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;