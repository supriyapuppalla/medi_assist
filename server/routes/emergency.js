const express = require('express');
const router = express.Router();
const Emergency = require('../models/Emergency');
const Patient = require('../models/Patient');

/* ---------------- CREATE EMERGENCY ---------------- */
router.post('/', async (req, res) => {
  try {
    const { patientId, message, location } = req.body;
    console.log('🚨 Emergency alert received:', { patientId, message, location });

    if (!patientId) {
      return res.status(400).json({ success: false, message: 'Patient ID is required' });
    }

    const emergency = new Emergency({
      patientId,
      message: message || 'Emergency assistance needed!',
      location: location || 'Location not provided',
      status: 'active',
      responded: false,
    });

    await emergency.save();

    res.json({
      success: true,
      message: 'Emergency alert sent successfully!',
      emergency,
    });
  } catch (err) {
    console.error('💥 Emergency alert error:', err);
    res.status(500).json({ success: false, message: 'Server error: ' + err.message });
  }
});

/* ---------------- GET EMERGENCIES ---------------- */
// ✅ Handles both ?patientId= and ?caretakerId=
router.get('/', async (req, res) => {
  try {
    const { patientId, caretakerId } = req.query;

    if (!patientId && !caretakerId) {
      return res.status(400).json({ success: false, message: 'Provide either patientId or caretakerId' });
    }

    // For Patient view
    if (patientId) {
      const emergencies = await Emergency.find({ patientId })
        .sort({ createdAt: -1 })
        .limit(5);
      return res.json({ success: true, emergencies });
    }

    // For Caretaker view
    if (caretakerId) {
      const patients = await Patient.find({ caretakerId });
      const patientIds = patients.map((p) => p._id.toString());

      const emergencies = await Emergency.find({ patientId: { $in: patientIds } })
        .sort({ createdAt: -1 })
        .limit(10);

      const emergenciesWithDetails = emergencies.map((e) => {
        const patient = patients.find((p) => p._id.toString() === e.patientId.toString());
        return {
          ...e.toObject(),
          patientName: patient?.name || 'Unknown Patient',
          patientEmail: patient?.email || 'Unknown',
        };
      });

      return res.json({ success: true, emergencies: emergenciesWithDetails });
    }
  } catch (err) {
    console.error('💥 Emergency fetch error:', err);
    res.status(500).json({ success: false, message: 'Server error: ' + err.message });
  }
});

/* ---------------- UPDATE STATUS ---------------- */
router.patch('/:id/status', async (req, res) => {
  try {
    const { status, responded } = req.body;
    const updateData = {};
    if (status) updateData.status = status;
    if (responded !== undefined) updateData.responded = responded;

    const emergency = await Emergency.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!emergency)
      return res.status(404).json({ success: false, message: 'Emergency alert not found' });

    res.json({ success: true, message: 'Emergency status updated', emergency });
  } catch (err) {
    console.error('Update emergency error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/* ---------------- END EMERGENCY ---------------- */
router.patch('/:id/end', async (req, res) => {
  try {
    const emergency = await Emergency.findByIdAndUpdate(
      req.params.id,
      { status: 'resolved', endedAt: new Date() },
      { new: true }
    );

    if (!emergency)
      return res.status(404).json({ success: false, message: 'Emergency alert not found' });

    res.json({ success: true, message: 'Emergency marked as resolved', emergency });
  } catch (err) {
    console.error('End emergency error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
