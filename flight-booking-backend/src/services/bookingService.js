const db = require('../models/db')

class BookingService {
  
    async createBooking({flightId, seatId ,passengerFullName ,idempotencyKey, userId})
         {
                //start transaction
         const connection =  await db.getConnection();
          try {
                 await connection.beginTransaction();

            //select for update -lock the seat row 

             const [seats]= await connection.query('SELECT * FROM seats WHERE id = ? AND flight_id = ? FOR UPDATE',[seatId,flightId])
             
             if (seats.length ===0){
                  throw new Error('Seat not found')
             }

             //2. start from check seat
              const [existingBookings] = await connection.query(
                `SELECT * FROM bookings WHERE seat_id = ? AND status IN ('confirmed', 'pending')`,
                [seatId]
            );

            if (existingBookings.length > 0) {
                throw new Error('Seat already booked');
            }
             //3 check idempotency key(to prevent duplicate booking)

             const [dupCheck] = await connection.query(
                `SELECT * FROM bookings WHERE idempotency_key = ?`,
                [idempotencyKey]
            );

            if (dupCheck.length > 0) {
                throw new Error('Duplicate request');
            }

            // 4. Get flight and price details
              const [flights] = await connection.query(
                `SELECT f.flight_number, s.seat_class, 
                 CASE s.seat_class 
                    WHEN 'first' THEN 1000
                    WHEN 'business' THEN 500
                    ELSE 200
                 END AS price
                 FROM flights f, seats s
                 WHERE f.id = ? AND s.id = ?`,
                [flightId, seatId]
            );
             const flight = flights[0];
            const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
            
            //5. create booking

            const [bookingResult] = await connection.query(`INSERT INTO bookings (user_id, flight_id, seat_id, status, idempotency_key, expires_at, booking_date) VALUES (?, ?, ?,?, ?, ?, ?)`,   
                [userId, flightId, seatId, 'pending', idempotencyKey, expiresAt, new Date()]
            );
                const bookingId = bookingResult.insertId;
                 
                // 6. Create payment record (pending)
            await connection.query(
                `INSERT INTO payments (booking_id, amount, status)
                 VALUES (?, ?, 'pending')`,
                [bookingId, flight.price]
            );
          // 7. Commit transaction
            await connection.commit();
            
            // Get seat number for response
            const [seatInfo] = await db.query(
                `SELECT seat_number FROM seats WHERE id = ?`,
                [seatId]
            );
            
             return {
                success: true,
                bookingId: bookingId,
                seatNumber: seatInfo[0].seat_number,
                flightNumber: flight.flight_number,
                status: 'pending_payment',
                expiresAt: expiresAt.toISOString(),
                amount: flight.price
            };

            } catch (error) {
                await connection.rollback();
                throw error;
            } finally {
                connection.release();
            }
         }





    // Add this method inside the BookingService class

async getUserBookings(userId) {
    const query = `
        SELECT 
            b.id AS bookingId,
            b.booking_date AS bookingDate,
            b.status AS bookingStatus,
            b.expires_at AS expiresAt,
            f.flight_number AS flightNumber,
            f.origin,
            f.destination,
            f.departure_time AS departureTime,
            f.arrival_time AS arrivalTime,
            f.gate,
            a.model AS airplaneModel,
            s.seat_number AS seatNumber,
            s.seat_class AS seatClass,
            p.amount AS paymentAmount,
            p.status AS paymentStatus,
            p.payment_date AS paymentDate
        FROM bookings b
        JOIN users u ON b.user_id = u.id
        JOIN flights f ON b.flight_id = f.id
        JOIN airplanes a ON f.airplane_id = a.id
        JOIN seats s ON b.seat_id = s.id
        LEFT JOIN payments p ON b.id = p.booking_id
        WHERE u.id = ?
        ORDER BY b.booking_date DESC
    `;
    
    const [bookings] = await db.query(query, [userId]);
    return bookings;
}        }

module.exports = new BookingService()