const mongoose = require('mongoose');

const ExpirySchema = new mongoose.Schema({
  patientId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Patient', 
    required: true 
  },
  caretakerId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Caretaker', 
    required: true 
  },
  medicineName: { 
    type: String, 
    required: true 
  },
  expiryDate: { 
    type: Date, 
    required: true 
  },
  quantity: {
    type: String,
    default: ''
  },
  notes: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Expiry', ExpirySchema);