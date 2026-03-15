const mongoose = require('mongoose');

const monitoringStationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  district: { type: String, required: true },
  state: { type: String, default: 'India' },
  type: { type: String, enum: ['air', 'water', 'noise'], required: true },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
}, { timestamps: true });

module.exports = mongoose.model('MonitoringStation', monitoringStationSchema);
