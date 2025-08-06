const express = require('express');
const router = express.Router();

// Find nearby donors/patients
router.get('/nearby', (req, res) => {
  const { lat, lng, role } = req.query;
  // TODO: Query DB for users within radius
  res.json({ users: [] });
});

module.exports = router;
