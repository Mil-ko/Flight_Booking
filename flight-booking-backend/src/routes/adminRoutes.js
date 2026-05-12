// src/routes/adminRoutes.js
const express = require('express');
const adminController = require('../controllers/adminController');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// All admin routes require authentication AND admin role
router.use(authenticate);
router.use(requireAdmin);

// Admin endpoints
router.post('/flights',authenticate, requireAdmin,adminController.addFlight);
router.put('/flights/:id', authenticate, requireAdmin, adminController.updateFlight);
router.get('/airplanes', authenticate, requireAdmin, adminController.getAllAirplanes);
router.get('/flights', authenticate, requireAdmin, adminController.getAllFlights);
router.get('/flight/:id',authenticate,requireAdmin, adminController.getSingleFlight)
router.get('/bookings', authenticate,requireAdmin, adminController.getAllBookings)
router.put('/flights/:flightId/gate', adminController.changeGate);

module.exports = router;