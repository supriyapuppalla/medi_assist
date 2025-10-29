const express = require('express');
const router = express.Router();
const Medicine = require('../models/Medicine');

// Get medicines for patient
router.get('/', async (req, res) => {
  try {
    const { patientId } = req.query;
    if (!patientId) {
      return res.status(400).json({ success: false, message: 'patientId query parameter required' });
    }
    
    const medicines = await Medicine.find({ patientId }).sort({ createdAt: -1 });
    res.json({ success: true, medicines });
  } catch (err) {
    console.error('Get medicines error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Add medicine
router.post('/', async (req, res) => {
  try {
    const { patientId, caretakerId, name, dosage, frequency, notes } = req.body;
    if (!patientId || !caretakerId || !name) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const medicine = new Medicine({
      patientId,
      caretakerId,
      name,
      dosage: dosage || '',
      frequency: frequency || 'daily',
      notes: notes || '',
      status: 'active'
    });

    await medicine.save();
    res.json({ success: true, message: 'Medicine added', medicine });
  } catch (err) {
    console.error('Add medicine error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Toggle medicine taken status
router.patch('/:id/taken', async (req, res) => {
  try {
    const medicine = await Medicine.findById(req.params.id);
    if (!medicine) {
      return res.status(404).json({ success: false, message: 'Medicine not found' });
    }

    medicine.taken = !medicine.taken;
    medicine.lastTaken = medicine.taken ? new Date() : null;
    await medicine.save();

    res.json({ success: true, medicine });
  } catch (err) {
    console.error('Toggle medicine error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;