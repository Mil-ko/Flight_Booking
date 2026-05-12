const bookingService = require('../services/bookingService');
/// you will continue from here 
class BookingController {
 
    async createBooking(req, res) {
              try {
            const { flightId, seatId, passengerFullName } = req.body;
            const userId = req.userId;
            const idempotencyKey = req.headers['idempotency-key'];
            const io = req.app.get('io');

            // Validation
            if (!flightId || !seatId || !passengerFullName) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields: flightId, seatId, passengerFullName'
                });
            }

            if (!idempotencyKey) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing Idempotency-Key header'
                });
            }

            const result = await bookingService.createBooking({
                flightId, seatId, userId, passengerFullName, idempotencyKey
            });

            // 🔥 EMIT REAL-TIME UPDATE TO ROOM
            io.to(`flight_${flightId}`).emit('seat_taken', {
                flightId: parseInt(flightId),
                seatId: parseInt(seatId),
                seatNumber: result.seatNumber,
                userId: userId,
                timestamp: new Date().toISOString()
            });

            console.log(`📡 Emitted seat_taken to flight_${flightId}: Seat ${result.seatNumber}`);

            res.status(201).json(result);

        } catch (error) {
            console.error('Booking error:', error.message);

            if (error.message === 'Seat already booked') {
                return res.status(409).json({ success: false, error: 'Seat already booked' });
            }
            if (error.message === 'Duplicate request') {
                return res.status(409).json({ success: false, error: 'Duplicate request' });
            }
            if (error.message === 'Seat not found') {
                return res.status(404).json({ success: false, error: 'Seat not found' });
            }

            res.status(500).json({ success: false, error: 'Internal server error' });
        }
    }

     // Add this method inside the BookingController class

    async getUserBookings(req, res) {
     try {
        const { userId } = req.params;
        
        // Validation
        if (!userId || isNaN(userId)) {
            return res.status(400).json({
                success: false,
                error: 'Valid user ID is required'
            });
        }
        
        const bookings = await bookingService.getUserBookings(userId);
        
        res.json({
            success: true,
            userId: parseInt(userId),
            totalBookings: bookings.length,
            bookings: bookings
        });
        
    } catch (error) {
        console.error('Get user bookings error:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
}

async getMyBookings(req, res) {
    try {
        const userId = req.userId;
        const bookings = await bookingService.getUserBookings(userId);
        res.json({
            success: true,
            userId: userId,
            totalBookings: bookings.length,
            bookings: bookings
        });
    } catch (error) {
        console.error('Get my bookings error:', error);
        res.status(500).json({ success: false, error: 'Internal server error' });
    }
}
}

module.exports = new BookingController();