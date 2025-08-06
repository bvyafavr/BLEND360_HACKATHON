// // Twilio verification middleware
// const twilio = require('twilio');
// const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

// module.exports = async (req, res, next) => {
//   const { phone, otp } = req.body;
//   if (!phone || !otp) {
//     return res.status(400).json({ error: 'Phone and code required' });
//   }
//   try {
//     const verification = await client.verify.v2.services(process.env.TWILIO_VERIFY_SERVICE_SID)
//       .verificationChecks.create({ to: phoneNumber, code:otp });
//     if (verification.status === 'approved') {
//       next();
//     } else {
//       res.status(401).json({ error: 'Verification failed' });
//     }
//   } catch (err) {
//     next(err);
//   }
// };



// Twilio verification middleware
const twilio = require('twilio');
const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

module.exports = async (req, res, next) => {
  const { phone, otp } = req.body;

  if (!phone || !otp) {
    return res.status(400).json({ error: 'Phone and code required' });
  }

  try {
    const verification = await client.verify.v2.services(process.env.TWILIO_VERIFY_SERVICE_SID)
      .verificationChecks.create({ to: phone, code: otp });

    if (verification.status === 'approved') {
      next();
    } else {
      res.status(401).json({ error: 'Verification failed', twilioStatus: verification.status });
    }
  } catch (err) {
    console.error('🔴 Twilio verification error:', err.message, err.stack);
    res.status(500).json({ error: 'Twilio verification failed', details: err.message });
  }
};
