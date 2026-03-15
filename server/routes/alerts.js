const express = require('express');
const router = express.Router();
const { getAlerts, createAlert } = require('../controllers/alertController');
const { protect, operatorOnly } = require('../middleware/auth');

router.get('/', protect, getAlerts);
router.post('/', protect, operatorOnly, createAlert);

module.exports = router;
