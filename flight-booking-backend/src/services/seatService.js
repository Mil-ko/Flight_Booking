const db = require('../models/db');

class SeatService {
    /**
     * Get all seats for a flight with their real-time status
     * Status: 'available', 'pending', 'confirmed'
     */
    async getSeatsByFlightId(flightId) {
        // Get seats with booking and reservation status
        const [seats] = await db.query(
            `SELECT 
                s.id AS seatId, 
                s.seat_number AS seatNumber, 
                s.seat_class AS seatClass,
                CASE 
                    WHEN b.id IS NOT NULL AND b.status IN ('confirmed') THEN 'confirmed'
                    WHEN sr.id IS NOT NULL AND sr.expires_at > NOW() THEN 'pending'
                    ELSE 'available'
                END AS status,
                b.id AS bookingId,
                sr.user_id AS reservedBy
             FROM seats s
             LEFT JOIN bookings b ON s.id = b.seat_id 
                 AND b.flight_id = ? 
                 AND b.status IN ('confirmed', 'pending')
             LEFT JOIN seat_reservations sr ON s.id = sr.seat_id 
                 AND sr.flight_id = ?
                 AND sr.expires_at > NOW()
             WHERE s.flight_id = ?
             ORDER BY s.seat_number`,
            [flightId, flightId, flightId]
        );
        
        // Get flight number
        const [flightInfo] = await db.query(
            `SELECT flight_number FROM flights WHERE id = ?`,
            [flightId]
        );
        
        const flightNumber = flightInfo.length > 0 ? flightInfo[0].flight_number : null;
        
        return {
            seats,
            flightNumber
        };
    }

    /**
     * Create a temporary seat reservation (pending lock)
     */
    async reserveSeat(flightId, seatId, userId, durationMinutes = 15) {
        try {
            // Check if seat is already reserved or booked
            const [existing] = await db.query(
                `SELECT sr.id FROM seat_reservations sr 
                 WHERE sr.seat_id = ? AND sr.flight_id = ? AND sr.expires_at > NOW()
                 UNION
                 SELECT b.id FROM bookings b 
                 WHERE b.seat_id = ? AND b.flight_id = ? AND b.status IN ('confirmed', 'pending')`,
                [seatId, flightId, seatId, flightId]
            );

            if (existing.length > 0) {
                return { success: false, error: 'Seat is already reserved or booked' };
            }

            // Create reservation
            const expiresAt = new Date(Date.now() + durationMinutes * 60 * 1000);
            
            const [result] = await db.query(
                `INSERT INTO seat_reservations (seat_id, user_id, flight_id, status, expires_at)
                 VALUES (?, ?, ?, 'pending', ?)`,
                [seatId, userId, flightId, expiresAt]
            );

            return {
                success: true,
                reservationId: result.insertId,
                expiresAt: expiresAt
            };
        } catch (error) {
            console.error('Error reserving seat:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Release a temporary seat reservation
     */
    async releaseSeat(flightId, seatId, userId) {
        try {
            const [result] = await db.query(
                `DELETE FROM seat_reservations 
                 WHERE seat_id = ? AND flight_id = ? AND user_id = ?`,
                [seatId, flightId, userId]
            );

            return {
                success: true,
                affected: result.affectedRows
            };
        } catch (error) {
            console.error('Error releasing seat:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Clean up expired reservations
     */
    async cleanupExpiredReservations() {
        try {
            const [result] = await db.query(
                `DELETE FROM seat_reservations WHERE expires_at <= NOW()`
            );
            
            console.log(`🧹 Cleaned up ${result.affectedRows} expired seat reservations`);
            return result.affectedRows;
        } catch (error) {
            console.error('Error cleaning up expired reservations:', error);
            return 0;
        }
    }
}

module.exports = new SeatService();