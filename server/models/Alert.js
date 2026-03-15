const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  type: { type: String, required: true }, // air | water | noise
  level: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
  message: { type: String, required: true },
  district: { type: String, default: '' },
  stationId: { type: mongoose.Schema.Types.ObjectId, ref: 'MonitoringStation' },
  timestamp: { type: Date, default: Date.now },
  resolved: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Alert', alertSchema);
