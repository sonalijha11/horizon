/**
 * trendService.js
 *
 * Provides monthly aggregated trend data and data-driven alerts
 * computed from the raw in-memory CSV datasets. Results are cached
 * after first build for fast API responses.
 */

const csvService = require('./csvService');

// In-memory cache for trend APIs (built once after CSV load)
const cache = {
  air: null,
  water: null,
  noise: null,
  combined: null,
  districtAir: null,
  districtWater: null,
  districtNoise: null,
  alerts: null,
};

// ── Thresholds ──────────────────────────────────────────────
const THRESHOLDS = {
  air:   { safe: 50,  moderate: 100 },
  water: { 
    pH: { min: 6.5, max: 8.5 },
    do: { critical: 4, warning: 6 } 
  },
  noise: { normal: 55, elevated: 75 },
};

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Group records by month and return an array:
 * [{ month: 'Jan', avg: 85, min: 40, max: 140 }, ...]
 */
function monthlyTrend(records) {
  const buckets = {};
  records.forEach(r => {
    const d = new Date(r.timestamp);
    if (isNaN(d)) return;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (!buckets[key]) buckets[key] = { sum: 0, doSum: 0, count: 0, min: Infinity, max: -Infinity };
    const v = parseFloat(r.value) || 0;
    const dv = parseFloat(r.do) || 0;
    buckets[key].sum += v;
    buckets[key].doSum += dv;
    buckets[key].count += 1;
    buckets[key].min = Math.min(buckets[key].min, v);
    buckets[key].max = Math.max(buckets[key].max, v);
  });

  return Object.entries(buckets)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, b]) => {
      const m = parseInt(key.split('-')[1], 10) - 1;
      return {
        month: MONTH_NAMES[m],
        yearMonth: key,
        avg: Number((b.sum / b.count).toFixed(1)),
        doAvg: Number((b.doSum / b.count).toFixed(1)),
        min: Number(b.min.toFixed(1)),
        max: Number(b.max.toFixed(1)),
        count: b.count,
      };
    });
}

/**
 * Comparison: average by district for a given type.
 */
function districtComparison(records) {
  const buckets = {};
  records.forEach(r => {
    if (!buckets[r.district]) buckets[r.district] = { sum: 0, count: 0 };
    buckets[r.district].sum += (parseFloat(r.value) || 0);
    buckets[r.district].count += 1;
  });
  return Object.entries(buckets).map(([district, b]) => ({
    district,
    avg: Number((b.sum / b.count).toFixed(1)),
  })).sort((a, b) => b.avg - a.avg);
}

/**
 * Combined monthly comparison data: air, water, noise in one array.
 * Uses raw data for correct monthly aggregation. Returns chart-ready format.
 */
function combinedMonthlyTrend() {
  const air   = monthlyTrend(csvService.getRawAirData());
  const water = monthlyTrend(csvService.getRawWaterData());
  const noise = monthlyTrend(csvService.getRawNoiseData());

  const allMonths = new Set([...air, ...water, ...noise].map(d => d.yearMonth));
  const sorted = Array.from(allMonths).sort();

  return sorted.map(ym => {
    const a = air.find(x => x.yearMonth === ym);
    const w = water.find(x => x.yearMonth === ym);
    const n = noise.find(x => x.yearMonth === ym);
    const m = parseInt(ym.split('-')[1], 10) - 1;
    const airVal = a?.avg ?? 0;
    const waterVal = w?.avg ?? 0;
    const noiseVal = n?.avg ?? 0;
    return {
      month: MONTH_NAMES[m],
      name: MONTH_NAMES[m],
      air: airVal,
      water: waterVal, // This is pH
      do: w?.doAvg ?? 0,
      noise: noiseVal,
      air_avg: airVal,
      water_avg: waterVal,
      noise_avg: noiseVal,
    };
  });
}

/**
 * Generate alerts ONLY from real dataset values that cross thresholds.
 */
function generateDataAlerts() {
  const alerts = [];
  const rawAir = csvService.getRawAirData();
  const rawWater = csvService.getRawWaterData();
  const rawNoise = csvService.getRawNoiseData();
  const allData = [...rawAir, ...rawWater, ...rawNoise];

  allData.forEach(r => {
    const val = parseFloat(r.value) || 0;
    let level = null;
    let message = '';

    if (r.type === 'air') {
      if (val > THRESHOLDS.air.moderate) {
        level = 'critical';
        message = `PM2.5 at ${val.toFixed(0)} µg/m³ — Hazardous air quality`;
      } else if (val > THRESHOLDS.air.safe) {
        level = 'medium';
        message = `PM2.5 at ${val.toFixed(0)} µg/m³ — Moderate air quality`;
      }
    } else if (r.type === 'water') {
      const ph = val;
      const doVal = parseFloat(r.do) || 0;
      
      if (ph < THRESHOLDS.water.pH.min || ph > THRESHOLDS.water.pH.max) {
        level = 'high';
        message = `pH level at ${ph.toFixed(2)} — Outside safe range (6.5-8.5)`;
      } else if (doVal < THRESHOLDS.water.do.critical) {
        level = 'critical';
        message = `Dissolved Oxygen at ${doVal.toFixed(1)} mg/L — Critical Status`;
      } else if (doVal < THRESHOLDS.water.do.warning) {
        level = 'medium';
        message = `Dissolved Oxygen at ${doVal.toFixed(1)} mg/L — Low Level`;
      }
    } else if (r.type === 'noise') {
      if (val > THRESHOLDS.noise.elevated) {
        level = 'critical';
        message = `Noise at ${val.toFixed(0)} dB — Hazardous level`;
      } else if (val > THRESHOLDS.noise.normal) {
        level = 'medium';
        message = `Noise at ${val.toFixed(0)} dB — Elevated level`;
      }
    }

    if (level) {
      alerts.push({
        _id: `${r.district}-${r.station_name}-${r.type}`,
        type: r.type,
        level,
        district: r.district,
        station: r.station_name,
        message,
        value: val,
        timestamp: r.timestamp,
      });
    }
  });

  // Sort by severity then value
  const order = { critical: 0, high: 1, medium: 2, low: 3 };
  return alerts.sort((a, b) => order[a.level] - order[b.level] || b.value - a.value);
}

// ── Cache build (call after CSV load) ────────────────────────
function buildTrendCache() {
  const rawAir = csvService.getRawAirData();
  const rawWater = csvService.getRawWaterData();
  const rawNoise = csvService.getRawNoiseData();
  cache.air = monthlyTrend(rawAir);
  cache.water = monthlyTrend(rawWater);
  cache.noise = monthlyTrend(rawNoise);
  cache.combined = combinedMonthlyTrend();
  cache.districtAir = districtComparison(rawAir);
  cache.districtWater = districtComparison(rawWater);
  cache.districtNoise = districtComparison(rawNoise);
  cache.alerts = generateDataAlerts();
  
  if (cache.water && cache.water.length > 0) {
    console.log('[Trends] Water Trend Sample:', JSON.stringify(cache.water.slice(0, 3), null, 2));
  } else {
    console.log('[Trends] Water Trend is EMPTY or NULL!');
  }

  console.log(`[Trends] Cache built: ${cache.air.length} air months, ${cache.water.length} water months, ${cache.noise.length} noise months, ${cache.combined.length} combined.`);
}

// ── Exports (use cache when available for fast responses) ─────
exports.buildTrendCache = buildTrendCache;
exports.getAirTrend    = () => cache.air || monthlyTrend(csvService.getRawAirData());
exports.getWaterTrend  = () => cache.water || monthlyTrend(csvService.getRawWaterData());
exports.getNoiseTrend  = () => cache.noise || monthlyTrend(csvService.getRawNoiseData());
exports.getCombinedTrend  = () => cache.combined || combinedMonthlyTrend();
exports.getDistrictComparison = (type) => {
  if (type === 'air')   return cache.districtAir || districtComparison(csvService.getRawAirData());
  if (type === 'water') return cache.districtWater || districtComparison(csvService.getRawWaterData());
  if (type === 'noise') return cache.districtNoise || districtComparison(csvService.getRawNoiseData());
  return [];
};
exports.getDataAlerts = () => cache.alerts || generateDataAlerts();
