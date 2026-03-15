const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const aggregator = require('./dataAggregator');

const dataDir = path.join(__dirname, '../data');

// In-memory data store: raw = all CSV rows (for trends); air/water/noise = deduplicated (for map/stations)
const memData = {
  rawAir: [],
  rawWater: [],
  rawNoise: [],
  air: [],
  water: [],
  noise: []
};

// Standardizes a record so it has: 
// { type, district, station_name, latitude, longitude, value, parameter, timestamp }
function loadAirData() {
  return new Promise((resolve, reject) => {
    const filepath = path.join(dataDir, 'air_pollution.csv');
    if (!fs.existsSync(filepath)) {
      console.log(`[CSV] Missing ${filepath}`);
      return resolve();
    }

    const districtCoords = {
      'Raipur': { lat: 21.2514, lng: 81.6296 },
      'Bilaspur': { lat: 22.0797, lng: 82.1391 },
      'Durg': { lat: 21.1938, lng: 81.2849 },
      'Korba': { lat: 22.3595, lng: 82.7501 },
      'Raigarh': { lat: 21.8974, lng: 83.3950 }
    };

    fs.createReadStream(filepath)
      .pipe(csv())
      .on('data', (row) => {
        if(!row.date || !row.district) return;
        const coords = districtCoords[row.district] || { lat: 21.25, lng: 81.62 };
        memData.rawAir.push({
          type: 'air',
          district: row.district,
          station_name: row.station,
          latitude: coords.lat + (Math.random() * 0.1 - 0.05),
          longitude: coords.lng + (Math.random() * 0.1 - 0.05),
          value: parseFloat(row.pm25) || 50,
          parameter: 'PM2.5',
          unit: 'µg/m³',
          timestamp: new Date(row.date)
        });
      })
      .on('end', () => {
        console.log(`[CSV] Loaded ${memData.rawAir.length} Air records`);
        resolve();
      })
      .on('error', reject);
  });
}

function loadWaterData() {
  return new Promise((resolve, reject) => {
    const filepath = path.join(dataDir, 'water_pollution.csv');
    if (!fs.existsSync(filepath)) {
      console.log(`[CSV] Missing ${filepath}`);
      return resolve();
    }

    fs.createReadStream(filepath)
      .pipe(csv())
      .on('data', (row) => {
        if(!row.Date || !row.District) return;
        memData.rawWater.push({
          type: 'water',
          district: row.District,
          station_name: row.Monitoring_Station,
          latitude: parseFloat(row.Latitude),
          longitude: parseFloat(row.Longitude),
          value: parseFloat(row.pH) || 7.0,
          parameter: 'pH',
          unit: 'pH',
          timestamp: new Date(row.Date),
          do: parseFloat(row.Dissolved_Oxygen_mg_L) || 0
        });
      })
      .on('end', () => {
        console.log(`[CSV] Loaded ${memData.rawWater.length} Water records`);
        resolve();
      })
      .on('error', reject);
  });
}

function loadNoiseData() {
  return new Promise((resolve, reject) => {
    const filepath = path.join(dataDir, 'noise_pollution.csv');
    if (!fs.existsSync(filepath)) {
      console.log(`[CSV] Missing ${filepath}`);
      return resolve();
    }

    const districtCoords = {
      'Raipur': { lat: 21.2514, lng: 81.6296 },
      'Bilaspur': { lat: 22.0797, lng: 82.1391 },
      'Durg': { lat: 21.1938, lng: 81.2849 },
      'Korba': { lat: 22.3595, lng: 82.7501 },
      'Raigarh': { lat: 21.8974, lng: 83.3950 }
    };

    fs.createReadStream(filepath)
      .pipe(csv())
      .on('data', (row) => {
        if(!row.Year || !row.District) return;
        const coords = districtCoords[row.District] || { lat: 21.25, lng: 81.62 };
        const monthStr = String(row.Month || '').padStart(2, '0');
        const dateStr = `${row.Year}-${monthStr}-01`;

        memData.rawNoise.push({
          type: 'noise',
          district: row.District,
          station_name: row.Station,
          latitude: coords.lat + (Math.random() * 0.1 - 0.05),
          longitude: coords.lng + (Math.random() * 0.1 - 0.05),
          value: parseFloat(row.Day_dB) || 55,
          parameter: 'Noise Level',
          unit: 'dB(A)',
          timestamp: new Date(dateStr)
        });
      })
      .on('end', () => {
        console.log(`[CSV] Loaded ${memData.rawNoise.length} Noise records`);
        resolve();
      })
      .on('error', reject);
  });
}

exports.loadAllCSVs = async () => {
  console.log('[CSV] Starting to load datasets into memory...');
  await Promise.all([
    loadAirData(),
    loadWaterData(),
    loadNoiseData()
  ]);
  
  console.log('[CSV] Aggregating raw datasets (removing duplicate station entries)...');
  memData.air = aggregator.aggregateData(memData.rawAir);
  memData.water = aggregator.aggregateData(memData.rawWater);
  memData.noise = aggregator.aggregateData(memData.rawNoise);
  console.log(`[CSV] Dataset loading complete. Raw: ${memData.rawAir.length} air, ${memData.rawWater.length} water, ${memData.rawNoise.length} noise. Deduplicated: ${memData.air.length} air, ${memData.water.length} water, ${memData.noise.length} noise.`);
};

exports.getAirData = () => memData.air;
exports.getWaterData = () => memData.water;
exports.getNoiseData = () => memData.noise;
exports.getRawAirData = () => memData.rawAir;
exports.getRawWaterData = () => memData.rawWater;
exports.getRawNoiseData = () => memData.rawNoise;
exports.getAllData = () => [...exports.getAirData(), ...exports.getWaterData(), ...exports.getNoiseData()];

exports.getStations = () => {
  // Extract unique stations from the loaded datasets
  const all = exports.getAllData();
  const stationsMap = new Map();
  
  all.forEach(record => {
    if (!stationsMap.has(record.station_name)) {
      stationsMap.set(record.station_name, {
        _id: record.station_name.replace(/\s+/g, '-').toLowerCase(),
        name: record.station_name,
        district: record.district,
        location: { lat: record.latitude, lng: record.longitude },
        type: record.type
      });
    }
  });

  return Array.from(stationsMap.values());
};
