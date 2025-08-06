const express = require('express');
const router = express.Router();
const Donor = require('../models/Donor');

// Get nearby donors by pincode and city
router.get('/nearby', async (req, res) => {
  try {
    console.log('🔍 Nearby donors request:', req.query);
    const { pincode, city } = req.query;
    
    if (!pincode && !city) {
      return res.status(400).json({ error: 'Pincode or city is required' });
    }
    
    console.log(`📍 Searching for donors in pincode: ${pincode}, city: ${city}`);
    
    // Build search query - prioritize exact pincode match, then city
    let searchQuery = { isAvailable: { $ne: false } };
    
    if (pincode) {
      // First try exact pincode match
      searchQuery.pincode = pincode;
    } else if (city) {
      // Fallback to city match if no pincode provided
      searchQuery.city = new RegExp(city, 'i'); // Case-insensitive city search
    }
    
    let donors = await Donor.find(searchQuery).select('-password -__v');
    
    // If no exact pincode match and we have both pincode and city, try city search as fallback
    if (donors.length === 0 && pincode && city) {
      console.log(`No donors found for pincode ${pincode}, trying city ${city}`);
      searchQuery = {
        city: new RegExp(city, 'i'),
        isAvailable: { $ne: false }
      };
      donors = await Donor.find(searchQuery).select('-password -__v');
    }
    
    console.log(`✅ Found ${donors.length} donors`);
    
    res.json({ 
      donors: donors,
      searchCriteria: { pincode, city },
      total: donors.length
    });
    
  } catch (error) {
    console.error('❌ Error fetching nearby donors:', error);
    res.status(500).json({ error: 'Failed to fetch nearby donors' });
  }
});

// Get all donors (backup endpoint)
router.get('/all', async (req, res) => {
  try {
    const donors = await Donor.find({
      isAvailable: { $ne: false }
    }).select('-password -__v').limit(50);
    
    res.json({ donors });
  } catch (error) {
    console.error('Error fetching all donors:', error);
    res.status(500).json({ error: 'Failed to fetch donors' });
  }
});

module.exports = router;
