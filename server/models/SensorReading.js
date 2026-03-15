const mongoose = require('mongoose');

const sensorReadingSchema = new mongoose.Schema({
  station_id: { type: String, required: true },
  district: { type: String, required: true },
  pm25: { type: Number, default: null },
  pm10: { type: Number, default: null },
  aqi: { type: Number, default: null },
  noise: { type: Number, default: null },
  ph: { type: Number, default: null },
  dissolved_oxygen: { type: Number, default: null },
  timestamp: { type: Date, default: Date.now },
}, { timestamps: true });

sensorReadingSchema.index({ station_id: 1, timestamp: -1 });
sensorReadingSchema.index({ district: 1, timestamp: -1 });

module.exports = mongoose.model('SensorReading', sensorReadingSchema);
