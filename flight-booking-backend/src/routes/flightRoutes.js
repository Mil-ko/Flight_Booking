// src/routes/flightRoutes.js
const express = require('express');
const { authenticate, requireAdmin } = require('../middleware/auth');
const flightController = require('../controllers/flightsController');

const router = express.Router();

router.get('/search',authenticate, flightController.searchFlights);
router.get('/:flightId', authenticate, flightController.getFlightById);

module.exports = router;