// src/controllers/flightController.js
const flightService = require('../services/flightService');

class FlightController {
    async searchFlights(req, res) {
        try {
            const { origin, destination, date } = req.query;
            
            // Validation
            if (!origin || !destination || !date) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields: origin, destination, date'
                });
            }
            
            const flights = await flightService.searchFlights({ origin, destination, date });
            
            res.json({
                success: true,
                flights
            });
        } catch (error) {
            console.error('Search flights error:', error);
            res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    async getFlightById(req, res) {
    try {
        const { flightId } = req.params;
        
        // Validation: ensure flightId is a number
        if (!flightId || isNaN(flightId)) {
            return res.status(400).json({
                success: false,
                error: 'Valid flight ID is required'
            });
        }
        
        const flight = await flightService.getFlightById(flightId);
        
        // Service should return null or undefined if not found
        if (!flight) {
            return res.status(404).json({
                success: false,
                error: 'Flight not found'
            });
        }
        
        res.json({
            success: true,
            flight
        });
        
    } catch (error) {
        console.error('Get flight by ID error:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
    }
}
module.exports = new FlightController();