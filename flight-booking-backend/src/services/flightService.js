// src/services/flightService.js
const db = require('../models/db');

class FlightService {
    async searchFlights({ origin, destination, date }) {
        // Business logic: search for flights matching criteria
        const query = `
            SELECT 
                f.id AS flightId,
                f.flight_number AS flightNumber,
                f.origin,
                f.destination,
                f.departure_time AS departureTime,
                f.arrival_time AS arrivalTime,
                a.model AS airplane,
                COUNT(b.id) AS bookedSeats,
                a.total_seats - COUNT(b.id) AS availableSeats
            FROM flights f
            JOIN airplanes a ON f.airplane_id = a.id
            LEFT JOIN bookings b ON f.id = b.flight_id AND b.status != 'expired'
            WHERE f.origin = ? 
                AND f.destination = ? 
                AND DATE(f.departure_time) = ?
            GROUP BY f.id
        `;
        
        const [flights] = await db.query(query, [origin, destination, date]);
        return flights;
    }
   async getFlightById(flightId) {
    const query = `
        SELECT 
            f.id AS flightId,
            f.flight_number AS flightNumber,
            f.origin,
            f.destination,
            f.departure_time AS departureTime,
            f.arrival_time AS arrivalTime,
            f.gate,
            a.model AS airplane,
            a.total_seats
        FROM flights f
        JOIN airplanes a ON f.airplane_id = a.id
        WHERE f.id = ?
    `;
    
    const [flights] = await db.query(query, [flightId]);
    
    // Return the first flight or null
    return flights.length > 0 ? flights[0] : null;
         }
 
    
}

module.exports = new FlightService();