const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  fullName: String,
  name: String, // Keep for backward compatibility
  phoneNumber: String,
  phone: String, // Keep for backward compatibility
  bloodGroup: String,
  age: Number,
  city: { type: String, required: true },
  pincode: { type: String, required: true },
  state: String,
  emergencyContact: {
    name: String,
    phone: String,
    relationship: String
  },
  upcomingTransfusions: [{ date: Date, details: String }],
  requests: [{ type: mongoose.Schema.Types.ObjectId, ref: 'BloodRequest' }],
  points: { type: Number, default: 0 },
  password: String, // hashed
  createdAt: { type: Date, default: Date.now }
});

// Index for searching by city and pincode
patientSchema.index({ city: 1, pincode: 1 });
patientSchema.index({ pincode: 1 });

module.exports = mongoose.model('Patient', patientSchema);
