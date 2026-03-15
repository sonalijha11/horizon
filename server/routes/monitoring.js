const express = require('express');
const router = express.Router();
const {
  getStations, createStation,
  getAirData, getWaterData, getNoiseData, getMapData,
  uploadMonitoring, getStats,
} = require('../controllers/monitoringController');
const { protect, operatorOnly } = require('../middleware/auth');

router.get('/stations', getStations);
router.post('/stations', protect, operatorOnly, createStation);
router.get('/pollution/air', getAirData);
router.get('/pollution/water', getWaterData);
router.get('/pollution/noise', getNoiseData);
router.get('/pollution/map', getMapData);
router.post('/monitoring', protect, operatorOnly, uploadMonitoring);
router.get('/monitoring/stats', getStats);

module.exports = router;
