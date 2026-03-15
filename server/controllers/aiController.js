const aiService = require('../services/aiService');
const csvService = require('../services/csvService');
const SensorReading = require('../models/SensorReading');

/**
 * GET /api/ai/pollution-forecast?district=Raipur
 */
const getPollutionForecast = async (req, res) => {
  try {
    const { district } = req.query;
    const forecast = await aiService.generateForecast(district || null);
    res.json(forecast);
  } catch (err) {
    console.error('[AI Controller] Forecast error:', err.message);
    res.status(500).json({ message: 'Failed to generate forecast', error: err.message });
  }
};

/**
 * POST /api/ai/compliance-check
 * Body: { sensorData: {...}, industryData: {...} }
 */
const postComplianceCheck = async (req, res) => {
  try {
    const { sensorData, industryData } = req.body;

    if (!sensorData || !industryData) {
      return res.status(400).json({ message: 'Both sensorData and industryData are required' });
    }

    const result = await aiService.runComplianceCheck(sensorData, industryData);
    res.json(result);
  } catch (err) {
    console.error('[AI Controller] Compliance error:', err.message);
    res.status(500).json({ message: 'Failed to run compliance check', error: err.message });
  }
};

/**
 * GET /api/ai/district-risk
 * Returns risk assessment for all districts based on current data
 */
const getDistrictRisk = async (req, res) => {
  try {
    const rawAir = csvService.getRawAirData();
    const rawWater = csvService.getRawWaterData();
    const rawNoise = csvService.getRawNoiseData();

    const districts = [...new Set([
      ...rawAir.map(r => r.district),
      ...rawWater.map(r => r.district),
      ...rawNoise.map(r => r.district),
    ])];

    const riskData = districts.map(district => {
      const airRecords = rawAir.filter(r => r.district === district);
      const waterRecords = rawWater.filter(r => r.district === district);
      const noiseRecords = rawNoise.filter(r => r.district === district);

      const airAvg = airRecords.length ? airRecords.reduce((s, r) => s + (r.value || 0), 0) / airRecords.length : 0;
      const waterAvg = waterRecords.length ? waterRecords.reduce((s, r) => s + (r.value || 0), 0) / waterRecords.length : 0;
      const noiseAvg = noiseRecords.length ? noiseRecords.reduce((s, r) => s + (r.value || 0), 0) / noiseRecords.length : 0;

      // Risk scoring
      let riskScore = 0;
      if (airAvg > 100) riskScore += 3; else if (airAvg > 50) riskScore += 1;
      if (waterAvg < 6.5 || waterAvg > 8.5) riskScore += 3; else if (waterAvg < 6.8 || waterAvg > 8.2) riskScore += 1;
      if (noiseAvg > 75) riskScore += 3; else if (noiseAvg > 55) riskScore += 1;

      const riskLevel = riskScore >= 5 ? 'High' : riskScore >= 2 ? 'Medium' : 'Low';

      return {
        district,
        airAvg: Number(airAvg.toFixed(1)),
        waterAvg: Number(waterAvg.toFixed(1)),
        noiseAvg: Number(noiseAvg.toFixed(1)),
        riskScore,
        riskLevel,
        latitude: airRecords[0]?.latitude || waterRecords[0]?.latitude || noiseRecords[0]?.latitude || 21.25,
        longitude: airRecords[0]?.longitude || waterRecords[0]?.longitude || noiseRecords[0]?.longitude || 81.63,
      };
    });

    res.json(riskData.sort((a, b) => b.riskScore - a.riskScore));
  } catch (err) {
    console.error('[AI Controller] District risk error:', err.message);
    res.status(500).json({ message: 'Failed to assess district risk', error: err.message });
  }
};

module.exports = { getPollutionForecast, postComplianceCheck, getDistrictRisk };
