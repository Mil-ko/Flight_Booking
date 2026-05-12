// src/routes/seatRoutes.js
const express = require('express');
const seatController = require('../controllers/seatsController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Get all seats for a flight
router.get('/:flightId/seats', seatController.getSeatsByFlightId.bind(seatController));

// Reserve a seat (temporarily lock it)
router.post('/:flightId/seats/:seatId/reserve', authenticate, seatController.reserveSeat.bind(seatController));

// Release a seat reservation (unlock it)
router.delete('/:flightId/seats/:seatId/release', authenticate, seatController.releaseSeat.bind(seatController));

module.exports = router;