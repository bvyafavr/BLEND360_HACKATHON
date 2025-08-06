const mongoose = require('mongoose');

const donationRecordSchema = new mongoose.Schema({
  donor: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', // Updated to reference 'User' instead of 'Donor'
    required: true 
  },
  donorPhone: { 
    type: String, 
    required: true // Added donorPhone for fallback identification
  },
  verifiedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', // Updated to reference 'User' instead of 'Hospital'
    required: false 
  },
  hospitalName: { 
    type: String, 
    required: true // Ensures hospital name is always provided
  },
  location: { 
    type: String, 
    required: true // Ensures location is always provided
  },
  units: { 
    type: Number, 
    default: 1 // Renamed from 'unitsCollected' to 'units' for consistency
  },
  bloodGroup: { 
    type: String, 
    required: false 
  },
  pointsEarned: { 
    type: Number, 
    default: 500 // Renamed from 'pointsAwarded' to 'pointsEarned'
  },
  bonusPoints: { 
    type: Number, 
    default: 0 
  },
  bonusReason: { 
    type: String 
  },
  date: { 
    type: Date, 
    default: Date.now 
  },
  verificationDate: { 
    type: Date 
  },
  status: { 
    type: String, 
    enum: ['pending', 'verified', 'completed'], 
    default: 'pending' 
  },
  isRareBlood: { 
    type: Boolean, 
    default: false // Added to track rare blood donations
  },
  isFirstTime: { 
    type: Boolean, 
    default: false // Added to track first-time donations
  },
  consistencyStreak: { 
    type: Number, 
    default: 0 // Added to track donation streaks
  },
  notes: { 
    type: String 
  }
});

// Index for efficient queries
donationRecordSchema.index({ donor: 1, date: -1 });
donationRecordSchema.index({ verifiedBy: 1 });

module.exports = mongoose.model('DonationRecord', donationRecordSchema);