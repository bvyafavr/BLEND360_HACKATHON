const mongoose = require('mongoose');

const donorSchema = new mongoose.Schema({
  fullName: String,
  name: String, // Keep for backward compatibility
  phoneNumber: String,
  phone: String, // Keep for backward compatibility
  bloodGroup: String,
  age: Number,
  city: { type: String, required: true },
  pincode: { type: String, required: true },
  state: String,
  lastDonation: Date,
  donationCount: { type: Number, default: 0 },
  isAvailable: { type: Boolean, default: true },
  stories: [String],
  points: { type: Number, default: 0 },
  password: String, // hashed
  createdAt: { type: Date, default: Date.now }
});

// Index for searching by city and pincode
donorSchema.index({ city: 1, pincode: 1 });
donorSchema.index({ pincode: 1 });

module.exports = mongoose.model('Donor', donorSchema);
