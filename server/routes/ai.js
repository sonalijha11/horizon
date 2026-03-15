const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');

// GET /api/ai/pollution-forecast?district=Raipur
router.get('/pollution-forecast', aiController.getPollutionForecast);

// POST /api/ai/compliance-check
router.post('/compliance-check', aiController.postComplianceCheck);

// GET /api/ai/district-risk
router.get('/district-risk', aiController.getDistrictRisk);

module.exports = router;
