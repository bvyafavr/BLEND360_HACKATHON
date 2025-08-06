const express = require('express');
const router = express.Router();
const BloodRequest = require('../models/BloodRequest');
const Patient = require('../models/Patient');

// Create a new blood request
router.post('/', async (req, res) => {
  try {
    console.log('Received blood request:', req.body); // Log incoming data
    const { 
      patientName, 
      phoneNumber, 
      bloodGroup, 
      requiredUnits, 
      date, 
      urgency, 
      isThalassemia, 
      frequency, 
      hospitalName, 
      notes, 
      pincode, 
      city, 
      state 
    } = req.body;
    
    if (!phoneNumber) {
      return res.status(400).json({ success: false, error: 'Phone number is required' });
    }
    
    // Find patient by phone number (optional - for reference only)
    let patient = await Patient.findOne({ 
      $or: [
        { phoneNumber: phoneNumber },
        { phone: phoneNumber }
      ]
    });
    
    const bloodRequest = new BloodRequest({
      patient: patient ? patient._id : undefined,
      patientName,
      phoneNumber, // Store phone number directly
      bloodGroup,
      urgency,
      city,
      pincode,
      state,
      status: 'pending',
      requiredUnits,
      dateNeeded: date,
      date: date, // Store both fields for compatibility
      isThalassemia,
      frequency,
      hospitalName,
      notes
    });
    
    await bloodRequest.save();
    console.log('Blood request saved:', bloodRequest); // Log saved document
    res.json({ success: true, request: bloodRequest });
  } catch (err) {
    console.error('Blood request error:', err); // Log any error
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get all requests for a patient (by phone number)
router.get('/mine', async (req, res) => {
  try {
    const { phoneNumber } = req.query;
    console.log('Getting requests for phone number:', phoneNumber);
    
    if (!phoneNumber) {
      return res.status(400).json({ error: 'Phone number is required' });
    }
    
    // Find requests by phone number directly
    const requests = await BloodRequest.find({ 
      phoneNumber: phoneNumber 
    }).sort({ createdAt: -1 });
    
    console.log(`Found ${requests.length} requests for phone ${phoneNumber}`);
    res.json({ requests });
  } catch (err) {
    console.error('Error fetching user requests:', err);
    res.status(500).json({ error: 'Failed to fetch requests' });
  }
});

// Get nearby requests for donors by pincode/city
router.get('/nearby', async (req, res) => {
  try {
    const { pincode, city } = req.query;
    
    if (!pincode && !city) {
      return res.status(400).json({ error: 'Pincode or city is required' });
    }
    
    console.log(`🔍 Searching for blood requests in pincode: ${pincode}, city: ${city}`);
    
    // Build search query - prioritize exact pincode match, then city
    let searchQuery = { status: 'pending' };
    
    if (pincode) {
      // First try exact pincode match
      searchQuery.pincode = pincode;
    } else if (city) {
      // Fallback to city match if no pincode provided
      searchQuery.city = new RegExp(city, 'i'); // Case-insensitive city search
    }
    
    let requests = await BloodRequest.find(searchQuery).populate('patient').sort({ createdAt: -1 });
    
    // If no exact pincode match and we have both pincode and city, try city search as fallback
    if (requests.length === 0 && pincode && city) {
      console.log(`No requests found for pincode ${pincode}, trying city ${city}`);
      searchQuery = {
        city: new RegExp(city, 'i'),
        status: 'pending'
      };
      requests = await BloodRequest.find(searchQuery).populate('patient').sort({ createdAt: -1 });
    }
    
    console.log(`✅ Found ${requests.length} blood requests`);
    
    res.json({ 
      requests: requests,
      searchCriteria: { pincode, city },
      total: requests.length
    });
  } catch (err) {
    console.error('❌ Error fetching nearby requests:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
