const MonitoringStation = require('../models/MonitoringStation');
const PollutionData = require('../models/PollutionData');
const csvService = require('../services/csvService');
const mapProcessor = require('../services/mapDataProcessor');

// GET /api/stations
const getStations = async (req, res) => {
  try {
    const { type } = req.query;
    let stations = csvService.getStations();
    if (type) {
      stations = stations.filter(s => s.type === type);
    }
    res.json(stations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/stations
const createStation = async (req, res) => {
  try {
    const station = await MonitoringStation.create(req.body);
    res.status(201).json(station);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const formatMemoryData = (data) => {
  return data.map(d => ({
    district: d.district,
    station_name: d.station_name,
    latitude: d.latitude,
    longitude: d.longitude,
    pollution_type: d.type,
    pollution_value: d.value,
    timestamp: d.timestamp,
    observations: d.observations // pass through the count for UI info
  }));
};

const getAirData = async (req, res) => res.json(formatMemoryData(csvService.getAirData()));
const getWaterData = async (req, res) => res.json(formatMemoryData(csvService.getWaterData()));
const getNoiseData = async (req, res) => res.json(formatMemoryData(csvService.getNoiseData()));

// GET /api/pollution/map — one marker per location + demo signals
const getMapData = async (req, res) => {
  const { type } = req.query;
  const data = mapProcessor.getMapData(type);
  res.json(data.map(d => ({
    district: d.district,
    station_name: d.station_name,
    latitude: d.latitude,
    longitude: d.longitude,
    pollution_type: d.type,
    pollution_value: d.value,
    parameter: d.parameter || '',
    unit: d.unit || '',
    timestamp: d.timestamp,
    observations: d.observations,
    demoSignal: d.demoSignal || null
  })));
};

// POST /api/monitoring
const uploadMonitoring = async (req, res) => {
  try {
    const reading = await PollutionData.create(req.body);
    res.status(201).json(reading);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// GET /api/monitoring/stats
const getStats = async (req, res) => {
  try {
    const stations = csvService.getStations();
    const airCount = stations.filter(s => s.type === 'air').length;
    const waterCount = stations.filter(s => s.type === 'water').length;
    const noiseCount = stations.filter(s => s.type === 'noise').length;
    const districts = [...new Set(stations.map(s => s.district))];
    res.json({
      totalStations: stations.length,
      airStations: airCount,
      waterStations: waterCount,
      noiseStations: noiseCount,
      regionsMonitored: districts.length,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getStations, createStation, getAirData, getWaterData, getNoiseData, getMapData, uploadMonitoring, getStats };
