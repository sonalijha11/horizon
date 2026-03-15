const express = require('express');
const router = express.Router();
const { submitContact, getContacts } = require('../controllers/contactController');
const { protect, operatorOnly } = require('../middleware/auth');

router.post('/', submitContact);
router.get('/', protect, operatorOnly, getContacts);

module.exports = router;
