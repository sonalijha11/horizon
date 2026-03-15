const SensorReading = require('../models/SensorReading');
const aiService = require('../services/aiService');

/**
 * POST /api/sensors/data
 * Accepts IoT sensor data and stores it in MongoDB.
 * Triggers a background AI cache refresh.
 */
const postSensorData = async (req, res) => {
  try {
    const { station_id, district, pm25, pm10, aqi, noise, ph, dissolved_oxygen, timestamp } = req.body;

    if (!station_id || !district) {
      return res.status(400).json({ message: 'station_id and district are required' });
    }

    const reading = await SensorReading.create({
      station_id,
      district,
      pm25: pm25 || null,
      pm10: pm10 || null,
      aqi: aqi || null,
      noise: noise || null,
      ph: ph || null,
      dissolved_oxygen: dissolved_oxygen || null,
      timestamp: timestamp ? new Date(timestamp) : new Date(),
    });

    // Clear AI cache to force re-analysis with new data
    aiService.clearCache();

    res.status(201).json({
      message: 'Sensor data recorded successfully',
      reading,
      ai_refresh: true,
    });
  } catch (err) {
    console.error('[Sensor Controller] Error:', err.message);
    res.status(400).json({ message: 'Failed to store sensor data', error: err.message });
  }
};

/**
 * GET /api/sensors/recent?district=Raipur&limit=50
 */
const getRecentReadings = async (req, res) => {
  try {
    const { district, limit = 50 } = req.query;
    const filter = district ? { district } : {};
    const readings = await SensorReading.find(filter)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .lean();
    res.json(readings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { postSensorData, getRecentReadings };
