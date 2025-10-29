const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  age: {
    type: Number,
    required: true
  },
  medicalHistory: {
    type: String,
    default: 'None'
  },
  phone: {
    type: String,
    required: true
  },
  caretakerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Caretaker'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Patient', patientSchema);