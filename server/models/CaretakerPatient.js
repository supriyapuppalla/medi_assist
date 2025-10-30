const mongoose = require('mongoose');

const caretakerPatientSchema = new mongoose.Schema({
  caretakerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Caretaker',
    required: true
  },
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient', 
    required: true
  },
  assignedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Prevent duplicate relationships
caretakerPatientSchema.index({ caretakerId: 1, patientId: 1 }, { unique: true });

module.exports = mongoose.model('CaretakerPatient', caretakerPatientSchema);