// src/routes/bookingRoutes.js
const express = require('express');
const bookingController = require(`../controllers/bookingController`)
const {authenticate} = require('../middleware/auth')
const router = express.Router();

router.post('/', authenticate, bookingController.createBooking);
router.get('/user/:userId', authenticate, (req, res, next) => {
    // Optional: Check if user is requesting their own bookings
    if (req.params.userId != req.userId && req.userRole !== 'admin') {
        return res.status(403).json({
            success: false,
            error: 'You can only view your own bookings'
        });
    }
    next();
}, bookingController.getUserBookings)

module.exports = router;