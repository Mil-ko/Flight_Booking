const seatService = require('../services/seatService');

class SeatController {
    /**
     * GET /flights/:flightId/seats
     * Get all seats for a flight with their real-time status
     */
    async getSeatsByFlightId(req, res) {
        try {
            const { flightId } = req.params;
            
            // Validation
            if (!flightId || isNaN(flightId)) {
                return res.status(400).json({
                    success: false,
                    error: 'Valid flight ID is required'
                });
            }
            
            const { seats, flightNumber } = await seatService.getSeatsByFlightId(flightId);
            
            res.json({
                success: true,
                flightId: parseInt(flightId),
                flightNumber: flightNumber,
                seats: seats
            });
            
        } catch (error) {
            console.error('Get seats by flight ID error:', error);
            res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    /**
     * POST /flights/:flightId/seats/:seatId/reserve
     * Reserve a seat temporarily (lock it)
     */
    async reserveSeat(req, res) {
        try {
            const { flightId, seatId } = req.params;
            const userId = req.user?.id;
            const durationMinutes = req.body?.durationMinutes || 15;

            if (!userId) {
                return res.status(401).json({
                    success: false,
                    error: 'User not authenticated'
                });
            }

            if (!flightId || !seatId || isNaN(flightId) || isNaN(seatId)) {
                return res.status(400).json({
                    success: false,
                    error: 'Valid flight ID and seat ID are required'
                });
            }

            const result = await seatService.reserveSeat(flightId, seatId, userId, durationMinutes);

            if (!result.success) {
                return res.status(409).json({
                    success: false,
                    error: result.error
                });
            }

            res.json({
                success: true,
                reservationId: result.reservationId,
                expiresAt: result.expiresAt
            });

        } catch (error) {
            console.error('Reserve seat error:', error);
            res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    /**
     * DELETE /flights/:flightId/seats/:seatId/release
     * Release a seat reservation (unlock it)
     */
    async releaseSeat(req, res) {
        try {
            const { flightId, seatId } = req.params;
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({
                    success: false,
                    error: 'User not authenticated'
                });
            }

            if (!flightId || !seatId || isNaN(flightId) || isNaN(seatId)) {
                return res.status(400).json({
                    success: false,
                    error: 'Valid flight ID and seat ID are required'
                });
            }

            const result = await seatService.releaseSeat(flightId, seatId, userId);

            res.json({
                success: true,
                affected: result.affected
            });

        } catch (error) {
            console.error('Release seat error:', error);
            res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }
}

module.exports = new SeatController();