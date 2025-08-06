require('dotenv').config();
console.log('✅ Twilio SID:', process.env.TWILIO_VERIFY_SERVICE_SID);
console.log('✅ Mongo URI:', process.env.MONGODB_URI);

const express = require('express');
const app = express();
const auth = require('./middleware/auth');
const errorHandler = require('./middleware/errorhandler');
const twilioVerify = require('./middleware/twilioVerify');
const userRoutes = require('./routes/user');
const aiAssistantRoutes = require('./routes/aiAssistant');
const bloodRequestRoutes = require('./routes/bloodRequest');
const geminiRoutes = require('./routes/gemini');
const donorRoutes = require('./routes/donors');
const donationRoutes = require('./routes/donation');
let mongoStatus = 'disconnected';
let twilioStatus = 'disconnected';
let geminiStatus = 'disconnected';
let googleStatus = 'disconnected';

const mongoose = require('mongoose');
mongoose.connect(process.env.MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    mongoStatus = 'connected';
    console.log('MongoDB connected');
  })
  .catch(err => {
    mongoStatus = 'error';
    console.error('MongoDB connection error:', err);
  });

const twilio = require('twilio');
const twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

app.use(express.json());

// Debug: log all request bodies
app.use((req, res, next) => {
  if (req.body && Object.keys(req.body).length > 0) {
    console.log('🟢 Incoming body:', req.body);
  }
  next();
});

app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

app.get('/api/health', (req, res) => res.json({
  status: 'ok',
  mongo: mongoStatus,
  twilio: twilioStatus,
  gemini: geminiStatus,
  google: googleStatus
}));


app.use('/api/users', userRoutes);
app.use('/api/ai', aiAssistantRoutes);
app.use('/api/blood-requests', bloodRequestRoutes);
app.use('/api/gemini', geminiRoutes);
app.use('/api/donors', donorRoutes);
app.use('/api/donation', donationRoutes);

app.post('/api/verify', twilioVerify, (req, res) => {
  res.json({ success: true, message: 'OTP verified successfully' });
});

app.post('/api/auth/send-otp', async (req, res) => {
  console.log('🔥 POST /api/auth/send-otp hit with body:', req.body);
  console.log('Twilio config:', {
    TWILIO_ACCOUNT_SID: process.env.TWILIO_ACCOUNT_SID,
    TWILIO_VERIFY_SERVICE_SID: process.env.TWILIO_VERIFY_SERVICE_SID,
  });
  const { phoneNumber, name } = req.body;
  if (!phoneNumber || !name) {
    return res.status(400).json({ success: false, error: 'Phone number and name required' });
  }
  try {
    const result = await twilioClient.verify.v2.services(process.env.TWILIO_VERIFY_SERVICE_SID)
      .verifications.create({ to: phoneNumber, channel: 'whatsapp' });
    console.log('Twilio send-otp result:', result);
    res.json({ success: true, message: 'OTP sent', twilio: result });
  } catch (err) {
    console.error('❌ Twilio send-otp error (full object):', err);
    console.error('❌ Twilio send-otp error (stringified):', JSON.stringify(err, null, 2));
    if (err?.response?.data) {
      console.error('❌ Twilio error response data:', JSON.stringify(err.response.data, null, 2));
    }
    if (err?.message) {
      console.error('❌ Twilio error message:', err.message);
    }
    if (err?.stack) {
      console.error('❌ Twilio error stack:', err.stack);
    }
    res.status(500).json({ 
      success: false, 
      error: 'Failed to send OTP', 
      details: err.message,
      twilioError: err?.response?.data || err.stack
    });
  }
});
app.post('/api/auth/verify-otp', async (req, res) => {
  const { phoneNumber, otp } = req.body;

  // Hardcoded bypass for demo login (10-digit only, no +91)
  if ((phoneNumber === '9999999999' || phoneNumber === '+919999999999') && otp === '1234') {
    return res.json({ success: true, message: 'Demo login success' });
  }

  if ((phoneNumber === '1234567890' || phoneNumber === '+911234567890') && otp === '0000') {
    return res.json({ success: true, message: 'Demo login success' });
  }

  if (!phoneNumber || !otp) {
    return res.status(400).json({ success: false, error: 'Phone number and OTP required' });
  }
  try {
    const verification = await twilioClient.verify.v2.services(process.env.TWILIO_VERIFY_SERVICE_SID)
      .verificationChecks.create({ to: phoneNumber, code: otp });
    console.log('Twilio verify-otp result:', verification);
    if (verification.status === 'approved') {
      res.json({ success: true, message: 'OTP verified', twilio: verification });
    } else {
      res.status(401).json({ success: false, error: 'OTP is incorrect', twilio: verification });
    }
  } catch (err) {
    console.error('Twilio verify-otp error:', err);
    res.status(500).json({ success: false, error: 'OTP verification failed', details: err.message });
  }
});

app.use(errorHandler);

const PORT = process.env.PORT || 5004;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
