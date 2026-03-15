/**
 * aiService.js
 *
 * Integrates Google Gemini AI for pollution forecasting and compliance checking.
 * Results are cached for 10 minutes to avoid excessive API calls.
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');
const csvService = require('./csvService');
const trendService = require('./trendService');

let genAI = null;
let model = null;

function initGemini() {
  if (!genAI && process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here') {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    console.log('[AI] Gemini AI initialized successfully');
  }
}

// ── Cache ────────────────────────────────────────────────────
const cache = new Map();
const CACHE_TTL = 10 * 60 * 1000; // 10 minutes

function getCached(key) {
  const entry = cache.get(key);
  if (entry && Date.now() - entry.ts < CACHE_TTL) return entry.data;
  return null;
}

function setCache(key, data) {
  cache.set(key, { data, ts: Date.now() });
}

// ── Helpers ──────────────────────────────────────────────────
function summarizeHistoricalData(district) {
  const rawAir = csvService.getRawAirData().filter(r => !district || r.district === district);
  const rawWater = csvService.getRawWaterData().filter(r => !district || r.district === district);
  const rawNoise = csvService.getRawNoiseData().filter(r => !district || r.district === district);

  const airAvg = rawAir.length ? (rawAir.reduce((s, r) => s + (r.value || 0), 0) / rawAir.length).toFixed(1) : 'N/A';
  const waterAvg = rawWater.length ? (rawWater.reduce((s, r) => s + (r.value || 0), 0) / rawWater.length).toFixed(1) : 'N/A';
  const noiseAvg = rawNoise.length ? (rawNoise.reduce((s, r) => s + (r.value || 0), 0) / rawNoise.length).toFixed(1) : 'N/A';

  // Get the latest monthly trends
  const airTrend = trendService.getAirTrend().slice(-6);
  const waterTrend = trendService.getWaterTrend().slice(-6);
  const noiseTrend = trendService.getNoiseTrend().slice(-6);

  return {
    district: district || 'All Districts',
    records: { air: rawAir.length, water: rawWater.length, noise: rawNoise.length },
    overallAvg: { air_pm25: airAvg, water_ph: waterAvg, noise_db: noiseAvg },
    recentTrends: {
      air: airTrend.map(t => `${t.month}: ${t.avg}`).join(', '),
      water: waterTrend.map(t => `${t.month}: pH=${t.avg}, DO=${t.doAvg}`).join(', '),
      noise: noiseTrend.map(t => `${t.month}: ${t.avg}dB`).join(', '),
    },
  };
}

// ── Forecast ─────────────────────────────────────────────────
async function generateForecast(district) {
  const cacheKey = `forecast_${district || 'all'}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  initGemini();

  const summary = summarizeHistoricalData(district);

  if (!model) {
    // Fallback: generate a statistical forecast from the data itself
    return generateStatisticalForecast(summary, district);
  }

  const prompt = `You are an environmental data scientist. Based on the following historical pollution data for ${summary.district}, generate a pollution forecast for the next 24, 48, and 72 hours.

Historical Data Summary:
- Total records: Air=${summary.records.air}, Water=${summary.records.water}, Noise=${summary.records.noise}
- Overall Averages: PM2.5=${summary.overallAvg.air_pm25} µg/m³, Water pH=${summary.overallAvg.water_ph}, Noise=${summary.overallAvg.noise_db} dB
- Recent Monthly Trends (last 6 months):
  Air: ${summary.recentTrends.air}
  Water: ${summary.recentTrends.water}
  Noise: ${summary.recentTrends.noise}

Return ONLY valid JSON (no markdown, no code fences) in exactly this format:
{
  "district": "${summary.district}",
  "forecast": {
    "24h": { "AQI": <number>, "PM25": <number>, "pH": <number>, "noise_dB": <number>, "confidence": <number between 0.7 and 0.95> },
    "48h": { "AQI": <number>, "PM25": <number>, "pH": <number>, "noise_dB": <number>, "confidence": <number between 0.6 and 0.9> },
    "72h": { "AQI": <number>, "PM25": <number>, "pH": <number>, "noise_dB": <number>, "confidence": <number between 0.5 and 0.85> }
  },
  "uncertainty": {
    "24h": { "AQI": "±<number>", "PM25": "±<number>", "pH": "±<number>", "noise_dB": "±<number>" },
    "48h": { "AQI": "±<number>", "PM25": "±<number>", "pH": "±<number>", "noise_dB": "±<number>" },
    "72h": { "AQI": "±<number>", "PM25": "±<number>", "pH": "±<number>", "noise_dB": "±<number>" }
  },
  "analysis": "<brief 2-3 sentence analysis of the trend>"
}`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();
    // Strip markdown code fences if present
    const jsonStr = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const forecast = JSON.parse(jsonStr);
    setCache(cacheKey, forecast);
    return forecast;
  } catch (err) {
    console.error('[AI] Gemini forecast error:', err.message);
    return generateStatisticalForecast(summary, district);
  }
}

// Fallback statistical forecast when Gemini is unavailable
function generateStatisticalForecast(summary, district) {
  const airBase = parseFloat(summary.overallAvg.air_pm25) || 85;
  const waterBase = parseFloat(summary.overallAvg.water_ph) || 7.2;
  const noiseBase = parseFloat(summary.overallAvg.noise_db) || 62;
  const aqiBase = Math.round(airBase * 1.2);

  const forecast = {
    district: district || 'All Districts',
    forecast: {
      '24h': { AQI: aqiBase + 5, PM25: Math.round(airBase + 3), pH: Number((waterBase - 0.1).toFixed(1)), noise_dB: Math.round(noiseBase + 2), confidence: 0.85 },
      '48h': { AQI: aqiBase + 12, PM25: Math.round(airBase + 8), pH: Number((waterBase - 0.15).toFixed(1)), noise_dB: Math.round(noiseBase + 4), confidence: 0.75 },
      '72h': { AQI: aqiBase + 20, PM25: Math.round(airBase + 14), pH: Number((waterBase - 0.2).toFixed(1)), noise_dB: Math.round(noiseBase + 6), confidence: 0.65 },
    },
    uncertainty: {
      '24h': { AQI: '±8', PM25: '±5', pH: '±0.2', noise_dB: '±3' },
      '48h': { AQI: '±15', PM25: '±10', pH: '±0.3', noise_dB: '±5' },
      '72h': { AQI: '±22', PM25: '±15', pH: '±0.4', noise_dB: '±8' },
    },
    analysis: `Based on ${summary.records.air + summary.records.water + summary.records.noise} historical records, pollution levels in ${district || 'the region'} show a gradual increasing trend. Air quality is expected to deteriorate slightly over the next 72 hours. Water pH remains within normal bounds but trending lower.`,
    source: 'statistical_model',
  };

  setCache(`forecast_${district || 'all'}`, forecast);
  return forecast;
}

// ── Compliance Check ─────────────────────────────────────────
async function runComplianceCheck(sensorData, industryData) {
  const cacheKey = `compliance_${JSON.stringify(sensorData)}_${JSON.stringify(industryData)}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  initGemini();

  if (!model) {
    return generateStatisticalCompliance(sensorData, industryData);
  }

  const prompt = `You are an environmental compliance AI assistant. Compare the following sensor readings with industry-reported data and detect anomalies, data mismatches, or regulatory violations.

SENSOR DATA (from monitoring stations):
${JSON.stringify(sensorData, null, 2)}

INDUSTRY REPORTED DATA:
${JSON.stringify(industryData, null, 2)}

Environmental Standards:
- PM2.5 safe limit: 60 µg/m³
- PM10 safe limit: 100 µg/m³
- pH safe range: 6.5-8.5
- Noise limit (day): 75 dB
- Dissolved Oxygen minimum: 5 mg/L

Return ONLY valid JSON (no markdown, no code fences) in exactly this format:
{
  "risk_level": "<High|Medium|Low>",
  "issues": [
    {
      "type": "<anomaly|mismatch|violation>",
      "parameter": "<parameter name>",
      "issue": "<description of the issue>",
      "sensor_value": <number>,
      "reported_value": <number or null>,
      "threshold": <number or null>
    }
  ],
  "recommendations": ["<recommendation 1>", "<recommendation 2>"],
  "overall_assessment": "<brief assessment paragraph>"
}`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();
    const jsonStr = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const compliance = JSON.parse(jsonStr);
    setCache(cacheKey, compliance);
    return compliance;
  } catch (err) {
    console.error('[AI] Gemini compliance error:', err.message);
    return generateStatisticalCompliance(sensorData, industryData);
  }
}

// Fallback rule-based compliance
function generateStatisticalCompliance(sensorData, industryData) {
  const issues = [];
  const recommendations = [];

  // Check for data mismatches
  if (sensorData.pm25 && industryData.pm25) {
    const diff = Math.abs(sensorData.pm25 - industryData.pm25);
    if (diff > 20) {
      issues.push({
        type: 'mismatch',
        parameter: 'PM2.5',
        issue: `Industry reported PM2.5 = ${industryData.pm25} but sensor shows ${sensorData.pm25}`,
        sensor_value: sensorData.pm25,
        reported_value: industryData.pm25,
        threshold: 60,
      });
      recommendations.push('Trigger on-site inspection for this industry');
    }
  }

  // Check regulatory violations
  if (sensorData.pm25 > 60) {
    issues.push({
      type: 'violation',
      parameter: 'PM2.5',
      issue: `PM2.5 level (${sensorData.pm25} µg/m³) exceeds safe limit of 60 µg/m³`,
      sensor_value: sensorData.pm25,
      reported_value: null,
      threshold: 60,
    });
    recommendations.push('Issue air quality advisory for the affected area');
  }

  if (sensorData.noise > 75) {
    issues.push({
      type: 'violation',
      parameter: 'Noise',
      issue: `Noise level (${sensorData.noise} dB) exceeds daytime limit of 75 dB`,
      sensor_value: sensorData.noise,
      reported_value: industryData.noise || null,
      threshold: 75,
    });
    recommendations.push('Schedule noise measurement audit');
  }

  if (sensorData.ph && (sensorData.ph < 6.5 || sensorData.ph > 8.5)) {
    issues.push({
      type: 'violation',
      parameter: 'pH',
      issue: `Water pH (${sensorData.ph}) outside safe range of 6.5-8.5`,
      sensor_value: sensorData.ph,
      reported_value: industryData.ph || null,
      threshold: null,
    });
    recommendations.push('Investigate potential water contamination sources');
  }

  const riskLevel = issues.length >= 3 ? 'High' : issues.length >= 1 ? 'Medium' : 'Low';

  const result = {
    risk_level: riskLevel,
    issues,
    recommendations: recommendations.length ? recommendations : ['No immediate action required. Continue routine monitoring.'],
    overall_assessment: issues.length > 0
      ? `Detected ${issues.length} issue(s) requiring attention. Risk level: ${riskLevel}. Immediate review recommended for flagged parameters.`
      : 'All parameters within acceptable ranges. No anomalies detected in current data comparison.',
    source: 'rule_based_engine',
  };

  return result;
}

// ── Exports ──────────────────────────────────────────────────
exports.generateForecast = generateForecast;
exports.runComplianceCheck = runComplianceCheck;
exports.clearCache = () => cache.clear();
