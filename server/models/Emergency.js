const mongoose = require('mongoose');

const EmergencySchema = new mongoose.Schema({
  patientId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Patient',
    required: true 
  },
  message: { 
    type: String, 
    default: 'Emergency assistance needed!' 
  },
  location: { 
    type: String, 
    default: 'Location not provided' 
  },
  status: { 
    type: String, 
    enum: ['active', 'resolved', 'cancelled'],
    default: 'active' 
  },
  responded: { 
    type: Boolean, 
    default: false 
  },
  endedAt: { 
    type: Date 
  }
}, { 
  timestamps: true 
});

module.exports = mongoose.model('Emergency', EmergencySchema);