const mongoose = require('mongoose');

const bloodRequestSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient' },
  patientName: String,
  phoneNumber: { type: String, required: true }, // Make phone number required
  bloodGroup: String,
  urgency: String,
  city: { type: String, required: true },
  pincode: { type: String, required: true },
  state: String,
  requiredUnits: Number,
  dateNeeded: Date,
  date: Date, // Add date field for compatibility
  isThalassemia: Boolean,
  frequency: String,
  hospitalName: String,
  notes: String,
  status: { type: String, default: 'pending' },
  matchedDonors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Donor' }],
  createdAt: { type: Date, default: Date.now }
});

// Index for searching by city and pincode
bloodRequestSchema.index({ city: 1, pincode: 1 });
bloodRequestSchema.index({ pincode: 1 });
bloodRequestSchema.index({ bloodGroup: 1, city: 1, pincode: 1 });
bloodRequestSchema.index({ phoneNumber: 1 }); // Add index for phone number queries

module.exports = mongoose.model('BloodRequest', bloodRequestSchema);
