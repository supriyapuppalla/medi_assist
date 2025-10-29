const express = require('express');
const router = express.Router();
const Expiry = require('../models/Expiry');

// Add expiry tracker
router.post('/', async (req, res) => {
  try {
    const { patientId, caretakerId, medicineName, expiryDate, quantity, notes } = req.body;
    
    console.log('📆 Add expiry request:', { patientId, caretakerId, medicineName, expiryDate });
    
    if (!patientId || !caretakerId || !medicineName || !expiryDate) {
      return res.status(400).json({ 
        success: false, 
        message: 'Missing required fields: patientId, caretakerId, medicineName, and expiryDate are required' 
      });
    }

    const expiry = new Expiry({
      patientId,
      caretakerId,
      medicineName,
      expiryDate: new Date(expiryDate),
      quantity: quantity || '',
      notes: notes || ''
    });

    await expiry.save();
    res.json({ success: true, message: 'Expiry tracker added successfully', expiry });
  } catch (err) {
    console.error('Expiry add error:', err);
    res.status(500).json({ success: false, message: 'Server error: ' + err.message });
  }
});

// Get expiry items
router.get('/', async (req, res) => {
  try {
    const { patientId, caretakerId } = req.query;
    const filter = {};
    
    if (patientId && patientId !== 'undefined') filter.patientId = patientId;
    if (caretakerId && caretakerId !== 'undefined') filter.caretakerId = caretakerId;

    const expiry = await Expiry.find(filter).sort({ expiryDate: 1 });
    res.json({ success: true, expiry });
  } catch (err) {
    console.error('Expiry fetch error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Delete expiry item
router.delete('/:id', async (req, res) => {
  try {
    await Expiry.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Expiry tracker deleted successfully' });
  } catch (err) {
    console.error('Delete expiry error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;