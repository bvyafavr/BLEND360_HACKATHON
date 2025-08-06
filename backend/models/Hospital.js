const mongoose = require('mongoose');

const hospitalSchema = new mongoose.Schema({
  // Basic Info
  hospitalName: { type: String, required: true },
  licenseNumber: { type: String, required: true },
  phoneNumber: { type: String, required: true, unique: true },
  
  // Location Info
  address: String,
  city: { type: String, required: true },
  state: { type: String, required: true },
  pincode: { type: String, required: true },
  location: {
    type: { type: String, default: 'Point' },
    coordinates: [Number],
  },
  
  // Contact Info
  contactPerson: String,
  contactEmail: String,
  contactPhone: String,
  
  // Hospital Classification
  hospitalType: { type: String, enum: ['Private', 'Government', 'Charitable'] },
  hospitalCategory: { type: String, enum: ['Multi-specialty', 'Clinic', 'Blood Bank', 'Emergency Facility'] },
  
  // Thalassemia Care
  treatsThalassemia: { type: String, enum: ['yes', 'no'] },
  patientVolume: { type: String, enum: ['1-10', '10-50', '50+'] },
  
  // Services Available (checkboxes)
  hasBloodBank: { type: Boolean, default: false },
  hasEmergencyServices: { type: Boolean, default: false },
  hasAmbulanceService: { type: Boolean, default: false },
  hasCrossmatchingLab: { type: Boolean, default: false },
  acceptsInsurance: { type: Boolean, default: false },
  
  // Notifications
  wantAlerts: { type: String, enum: ['yes', 'no'] },
  
  // Additional Info
  specialNotes: String,
  
  // Legacy fields for compatibility
  name: String, // mapped to hospitalName
  phone: String, // mapped to phoneNumber
  requests: [{ type: mongoose.Schema.Types.ObjectId, ref: 'BloodRequest' }],
  password: String, // hashed
  
  // Metadata
  role: { type: String, default: 'hospital' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Create indexes
hospitalSchema.index({ location: '2dsphere' });
hospitalSchema.index({ phoneNumber: 1 });
hospitalSchema.index({ city: 1 });
hospitalSchema.index({ pincode: 1 });

// Pre-save middleware to update legacy fields
hospitalSchema.pre('save', function(next) {
  this.name = this.hospitalName;
  this.phone = this.phoneNumber;
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('Hospital', hospitalSchema);
