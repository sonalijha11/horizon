const express = require('express');
const router = express.Router();
const sensorController = require('../controllers/sensorController');

// POST /api/sensors/data
router.post('/data', sensorController.postSensorData);

// GET /api/sensors/recent?district=Raipur&limit=50
router.get('/recent', sensorController.getRecentReadings);

module.exports = router;
