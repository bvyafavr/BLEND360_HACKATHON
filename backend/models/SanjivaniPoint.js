const mongoose = require('mongoose');

const sanjivaniPointSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, refPath: 'onModel' },
  onModel: { type: String, enum: ['Patient', 'Donor'] },
  points: Number,
  reason: String,
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('SanjivaniPoint', sanjivaniPointSchema);
