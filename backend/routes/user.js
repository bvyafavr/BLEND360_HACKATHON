const express = require('express');
const router = express.Router();
const Donor = require('../models/Donor');
const Patient = require('../models/Patient');
const Hospital = require('../models/Hospital');

// Register or login user
router.post('/register', (req, res) => {
  // TODO: Save user to DB
  res.json({ message: 'User registered' });
});

router.post('/login', (req, res) => {
  // TODO: Authenticate user
  res.json({ message: 'User logged in' });
});

// Get user by phone number - checks both Donor and Patient collections
router.get('/get-user/:phoneNumber', async (req, res) => {
  try {
    const { phoneNumber } = req.params;
    console.log('Getting user for phone:', phoneNumber);
    
    // First check Donor collection
    let user = await Donor.findOne({ 
      $or: [
        { phone: phoneNumber },
        { phoneNumber: phoneNumber }
      ]
    });
    
    if (user) {
      console.log('Found user as donor:', user);
      return res.json({ ...user.toObject(), role: 'donor' });
    }
    
    // Then check Patient collection
    user = await Patient.findOne({ 
      $or: [
        { phone: phoneNumber },
        { phoneNumber: phoneNumber }
      ]
    });
    
    if (user) {
      console.log('Found user as patient:', user);
      return res.json({ ...user.toObject(), role: 'patient' });
    }
    
    // Then check Hospital collection
    user = await Hospital.findOne({ 
      $or: [
        { phone: phoneNumber },
        { phoneNumber: phoneNumber }
      ]
    });
    
    if (user) {
      console.log('Found user as hospital:', user);
      return res.json({ ...user.toObject(), role: 'hospital' });
    }
    
    // User not found
    console.log('User not found in any collection');
    return res.status(404).json({ error: 'User not found' });
    
  } catch (err) {
    console.error('Get user error:', err);
    res.status(500).json({ error: 'Failed to get user', details: err.message });
  }
});

// Save or update user profile (Donor or Patient)
router.post('/profile', async (req, res) => {
  try {
    const { role, phoneNumber, ...rest } = req.body;
    console.log('Profile save request:', { role, phoneNumber, ...rest });
    
    // First, check if user exists in the wrong collection and delete them
    if (role === 'donor') {
      // If switching to donor, remove from Patient and Hospital collections
      await Patient.deleteOne({ phone: phoneNumber });
      await Hospital.deleteOne({ phoneNumber: phoneNumber });
    } else if (role === 'patient') {
      // If switching to patient, remove from Donor and Hospital collections  
      await Donor.deleteOne({ phone: phoneNumber });
      await Hospital.deleteOne({ phoneNumber: phoneNumber });
    } else if (role === 'hospital') {
      // If switching to hospital, remove from Donor and Patient collections
      await Donor.deleteOne({ phone: phoneNumber });
      await Patient.deleteOne({ phone: phoneNumber });
    }
    
    let user;
    if (role === 'donor') {
      // Prepare donor data with proper validation
      const donorData = prepareDonorData({ ...rest, phone: phoneNumber });
      console.log('Prepared donor data:', donorData);
      
      user = await Donor.findOneAndUpdate(
        { phone: phoneNumber },
        { 
          $set: donorData,
          $unset: { location: 1 } // Remove any existing location field
        },
        { new: true, upsert: true }
      );
    } else if (role === 'patient') {
      // Prepare patient data
      const patientData = preparePatientData({ ...rest, phone: phoneNumber });
      console.log('Prepared patient data:', patientData);
      
      user = await Patient.findOneAndUpdate(
        { phone: phoneNumber },
        { 
          $set: patientData,
          $unset: { location: 1 } // Remove any existing location field
        },
        { new: true, upsert: true }
      );
    } else if (role === 'hospital') {
      // Prepare hospital data
      const hospitalData = prepareHospitalData({ ...rest, phoneNumber });
      console.log('Prepared hospital data:', hospitalData);
      
      user = await Hospital.findOneAndUpdate(
        { phoneNumber: phoneNumber },
        { 
          $set: hospitalData,
          $unset: { location: 1 } // Remove any existing location field
        },
        { new: true, upsert: true }
      );
    } else {
      return res.status(400).json({ error: 'Invalid role' });
    }
    
    console.log('Profile saved successfully:', user);
    res.json(user);
  } catch (err) {
    console.error('Profile save error:', err);
    res.status(500).json({ error: 'Failed to save profile', details: err.message });
  }
});

// Helper function to prepare donor data with proper location handling
function prepareDonorData(data) {
  console.log('Raw donor data received:', data);
  
  const donorData = {
    fullName: data.fullName || data.name,
    name: data.fullName || data.name, // backward compatibility
    phoneNumber: data.phoneNumber || data.phone,
    phone: data.phoneNumber || data.phone, // backward compatibility
    bloodGroup: data.bloodGroup,
    age: data.age ? parseInt(data.age) : undefined,
    city: data.city,
    pincode: data.pincode,
    state: data.state,
    isAvailable: data.isAvailable !== undefined ? data.isAvailable : true,
    donationCount: data.donationCount || 0,
    points: data.points || 0
  };

  // Explicitly remove any location-related fields that might come from frontend
  delete donorData.location;
  delete donorData.gpsLocation;
  
  // Remove undefined values
  Object.keys(donorData).forEach(key => {
    if (donorData[key] === undefined) {
      delete donorData[key];
    }
  });

  console.log('Prepared donor data:', donorData);
  return donorData;
}

// Helper function to prepare patient data
function preparePatientData(data) {
  console.log('Raw patient data received:', data);
  
  const patientData = {
    fullName: data.fullName || data.name,
    name: data.fullName || data.name, // backward compatibility
    phoneNumber: data.phoneNumber || data.phone,
    phone: data.phoneNumber || data.phone, // backward compatibility
    bloodGroup: data.bloodGroup,
    age: data.age ? parseInt(data.age) : undefined,
    city: data.city,
    pincode: data.pincode,
    state: data.state,
    emergencyContact: data.emergencyContact
  };

  // Explicitly remove any location-related fields that might come from frontend
  delete patientData.location;
  delete patientData.gpsLocation;

  // Remove undefined values
  Object.keys(patientData).forEach(key => {
    if (patientData[key] === undefined) {
      delete patientData[key];
    }
  });

  console.log('Prepared patient data:', patientData);
  return patientData;
}

// Helper function to prepare hospital data
function prepareHospitalData(data) {
  console.log('Raw hospital data received:', data);
  
  const hospitalData = {
    hospitalName: data.hospitalName,
    name: data.hospitalName, // backward compatibility
    licenseNumber: data.licenseNumber,
    phoneNumber: data.phoneNumber,
    phone: data.phoneNumber, // backward compatibility
    address: data.address,
    city: data.city,
    state: data.state,
    pincode: data.pincode,
    contactPerson: data.contactPerson,
    contactEmail: data.contactEmail,
    contactPhone: data.contactPhone,
    hospitalType: data.hospitalType,
    hospitalCategory: data.hospitalCategory,
    treatsThalassemia: data.treatsThalassemia,
    patientVolume: data.patientVolume,
    hasBloodBank: Boolean(data.hasBloodBank),
    hasEmergencyServices: Boolean(data.hasEmergencyServices),
    hasAmbulanceService: Boolean(data.hasAmbulanceService),
    hasCrossmatchingLab: Boolean(data.hasCrossmatchingLab),
    acceptsInsurance: Boolean(data.acceptsInsurance),
    wantAlerts: data.wantAlerts,
    specialNotes: data.specialNotes,
    role: 'hospital'
  };

  // Explicitly remove any location-related fields that might come from frontend
  delete hospitalData.location;
  delete hospitalData.gpsLocation;

  // Remove undefined values
  Object.keys(hospitalData).forEach(key => {
    if (hospitalData[key] === undefined || hospitalData[key] === '') {
      delete hospitalData[key];
    }
  });

  console.log('Prepared hospital data:', hospitalData);
  return hospitalData;
}

module.exports = router;
