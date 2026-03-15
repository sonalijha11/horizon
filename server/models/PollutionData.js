const mongoose = require('mongoose');

const pollutionDataSchema = new mongoose.Schema({
  stationId: { type: mongoose.Schema.Types.ObjectId, ref: 'MonitoringStation', required: true },
  parameter: { type: String, required: true }, // e.g. AQI, PM2.5, pH, dB
  value: { type: Number, required: true },
  unit: { type: String, default: '' },
  timestamp: { type: Date, default: Date.now },
  type: { type: String, enum: ['air', 'water', 'noise'], required: true },
}, { timestamps: true });

module.exports = mongoose.model('PollutionData', pollutionDataSchema);
