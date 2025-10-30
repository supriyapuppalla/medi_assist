const mongoose = require('mongoose');

const ReminderSchema = new mongoose.Schema({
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
  name: { 
    type: String, 
    required: true 
  },
  dosage: { 
    type: String, 
    default: '' 
  },
  time: { 
    type: Date, 
    required: true 
  },
  frequency: { 
    type: String, 
    default: 'daily' 
  },
  status: { 
    type: String, 
    enum: ['pending', 'taken', 'missed'], 
    default: 'pending' 
  },
  notes: { 
    type: String, 
    default: '' 
  }
}, { 
  timestamps: true 
});

module.exports = mongoose.model('Reminder', ReminderSchema);