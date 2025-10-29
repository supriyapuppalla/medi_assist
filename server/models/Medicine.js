const mongoose = require('mongoose');

const MedicineSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  caretakerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  dosage: { type: String, default: '' },
  frequency: { type: String, default: 'daily' },
  taken: { type: Boolean, default: false },
  lastTaken: { type: Date },
  notes: { type: String, default: '' },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' }
}, { timestamps: true });

module.exports = mongoose.model('Medicine', MedicineSchema);