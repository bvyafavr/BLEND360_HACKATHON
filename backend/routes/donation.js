


const express = require('express');
const router = express.Router();
const user = require('../routes/user');
const DonationRecord = require('../models/DonationRecord');
const mongoose = require('mongoose');

// Generate QR code data for a donor - FEATURE REMOVED
router.get('/qr/:donorId', async (req, res) => {
  return res.status(410).json({ 
    success: false, 
    error: 'QR Code functionality has been removed from this application' 
  });
});

// Verify donation and award points
router.post('/verify-donation', async (req, res) => {
  try {
    const { 
      donorId, 
      donorPhone, 
      hospitalId, 
      hospitalName, 
      location, 
      units = 1, 
      timeSlot,
      bloodGroup,
      notes 
    } = req.body;

    // Find the donor
    let donor = null;
    if (donorId) {
      donor = await User.findById(donorId);
    } else if (donorPhone) {
      donor = await User.findOne({ phoneNumber: donorPhone });
    }

    if (!donor) {
      return res.status(404).json({ 
        success: false, 
        message: 'Donor not found' 
      });
    }

    // Check if this is first time donation
    const previousDonations = await DonationRecord.find({
      $or: [
        { donor: donor._id },
        { donorPhone: donor.phoneNumber }
      ]
    });

    const isFirstTime = previousDonations.length === 0;
    
    // Check for rare blood groups
    const rareBloodGroups = ['AB-', 'O-', 'B-', 'A-'];
    const isRareBlood = rareBloodGroups.includes(donor.bloodGroup || bloodGroup);

    // Calculate consistency streak
    const recentDonations = previousDonations
      .filter(d => new Date(d.date) > new Date(Date.now() - 365 * 24 * 60 * 60 * 1000))
      .length;
    const consistencyStreak = recentDonations + 1;

    // Calculate points
    let pointsEarned = 500; // Base points
    if (isRareBlood) pointsEarned += 200; // Rare blood bonus
    if (isFirstTime) pointsEarned += 100; // First time bonus
    if (consistencyStreak >= 3) pointsEarned += 150; // Consistency bonus

    // Create donation record
    const donationRecord = new DonationRecord({
      donor: donor._id,
      donorPhone: donor.phoneNumber,
      verifiedBy: hospitalId,
      hospitalName: hospitalName || 'Hospital',
      location: location || 'Not specified',
      date: new Date(),
      units: units,
      timeSlot: timeSlot || 'Not specified',
      pointsEarned: pointsEarned,
      isRareBlood: isRareBlood,
      isFirstTime: isFirstTime,
      consistencyStreak: consistencyStreak,
      bloodGroup: donor.bloodGroup || bloodGroup,
      notes: notes
    });

    await donationRecord.save();

    // Update donor's total points
    const currentPoints = donor.sanjivaniPoints || 0;
    donor.sanjivaniPoints = currentPoints + pointsEarned;
    donor.lastDonationDate = new Date();
    await donor.save();

    res.json({
      success: true,
      message: `Donation verified! ${pointsEarned} Sanjivani points awarded.`,
      donation: donationRecord,
      totalPoints: donor.sanjivaniPoints,
      pointsEarned: pointsEarned
    });

  } catch (error) {
    console.error('Error verifying donation:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to verify donation: ' + error.message 
    });
  }
});

// Get donation history for a donor
router.get('/history/:donorId', async (req, res) => {
  try {
    const { donorId } = req.params;
    
    // Find donations by donor ID or phone number
    const donations = await DonationRecord.find({
      $or: [
        { donor: donorId },
        { donorPhone: donorId }
      ]
    }).sort({ date: -1 }).populate('verifiedBy', 'hospitalName');

    // Calculate total points
    const totalPoints = donations.reduce((sum, donation) => sum + (donation.pointsEarned || 0), 0);

    // Format donations for frontend
    const formattedDonations = donations.map(donation => ({
      _id: donation._id,
      date: donation.date,
      hospitalName: donation.verifiedBy?.hospitalName || donation.hospitalName,
      location: donation.location,
      units: donation.units,
      timeSlot: donation.timeSlot,
      pointsEarned: donation.pointsEarned,
      isRareBlood: donation.isRareBlood,
      isFirstTime: donation.isFirstTime,
      consistencyStreak: donation.consistencyStreak,
      verifiedBy: donation.verifiedBy?.hospitalName || 'Hospital'
    }));

    res.json({
      success: true,
      donations: formattedDonations,
      totalPoints,
      donationCount: donations.length
    });
  } catch (error) {
    console.error('Error fetching donation history:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch donation history' 
    });
  }
});

// Create demo donation history for testing
router.post('/create-demo-history/:donorPhone', async (req, res) => {
  try {
    const { donorPhone } = req.params;
    
    // Find or create demo donor
    let donor = await User.findOne({ phoneNumber: donorPhone });
    if (!donor) {
      // Create demo donor if doesn't exist
      donor = new User({
        phoneNumber: donorPhone,
        fullName: 'Demo Donor',
        role: 'donor',
        bloodGroup: 'B+',
        city: 'Vellore',
        pincode: '632014',
        sanjivaniPoints: 0
      });
      await donor.save();
    }

    // Clear existing demo donations
    await DonationRecord.deleteMany({ donorPhone: donorPhone });

    // Create demo donation records
    const demoDonations = [
      {
        donor: donor._id,
        donorPhone: donor.phoneNumber,
        hospitalName: 'City General Hospital',
        location: 'Vellore, Tamil Nadu',
        date: new Date('2024-01-15'),
        units: 1,
        timeSlot: '10:00 AM - 11:00 AM',
        pointsEarned: 600,
        isRareBlood: false,
        isFirstTime: true,
        consistencyStreak: 1,
        bloodGroup: donor.bloodGroup
      },
      {
        donor: donor._id,
        donorPhone: donor.phoneNumber,
        hospitalName: 'Regional Blood Center',
        location: 'Chennai, Tamil Nadu',
        date: new Date('2024-06-20'),
        units: 1,
        timeSlot: '2:00 PM - 3:00 PM',
        pointsEarned: 500,
        isRareBlood: false,
        isFirstTime: false,
        consistencyStreak: 2,
        bloodGroup: donor.bloodGroup
      },
      {
        donor: donor._id,
        donorPhone: donor.phoneNumber,
        hospitalName: 'Emergency Blood Bank',
        location: 'Bangalore, Karnataka',
        date: new Date('2024-12-01'),
        units: 2,
        timeSlot: '9:00 AM - 10:30 AM',
        pointsEarned: 850,
        isRareBlood: true,
        isFirstTime: false,
        consistencyStreak: 3,
        bloodGroup: donor.bloodGroup
      }
    ];

    await DonationRecord.insertMany(demoDonations);
    
    // Update donor's total points
    const totalPoints = demoDonations.reduce((sum, d) => sum + d.pointsEarned, 0);
    donor.sanjivaniPoints = totalPoints;
    donor.lastDonationDate = new Date('2024-12-01');
    await donor.save();

    res.json({ 
      success: true, 
      message: 'Demo donation history created successfully',
      totalPoints: totalPoints,
      donationsCreated: demoDonations.length
    });
  } catch (error) {
    console.error('Error creating demo history:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});

module.exports = router;