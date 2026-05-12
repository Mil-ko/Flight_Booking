const db = require('../models/db');

class adminService{

    async addFlight(flightData){
        const { flightNumber, origin, destination, departureTime, arrivalTime, gate, airplaneId } = flightData;
        
         const connection = await db.getConnection()
          try {
              await connection.beginTransaction();
            //   1. check fligh number exists?

            const [existing] = await connection.query('SELECT id FROM flights WHERE flight_number = ?',[flightNumber]);

            if(existing.length>0){
                throw new Error('Flight number already exists');
            }
    //    2. Get airplanes details
       const [airplanes] = await connection.query('SELECT id, model, total_seats FROM   airplanes WHERE id = ?',[airplaneId]);

       if(airplanes.length=== 0 ){
         throw new Error('Airplane not found');
       } 
       const airplane = airplanes[0];
        
    //    3. insert flight 
      const [flightResult] = await connection.query (
        `INSERT INTO flights (flight_number, origin , destination, departure_time, arrival_time, gate, airplane_id) VALUES (?,?,?,?,?,?,?)`,[flightNumber, origin, destination, departureTime,arrivalTime,gate, airplaneId]
      );
      const flightId = flightResult.insertId
               // 4. Generate seats based on airplane configuration
            // Default seat configuration for Boeing 737-800 (180 seats)
            // First class: rows 1-2, seats A-F (12 seats)
            // Business: rows 3-8, seats A-F (36 seats)
            // Economy: rows 9-30, seats A-F (132 seats)

            const seatsToInsert = [];
            const seatLetters = ['A', 'B', 'C', 'D', 'E', 'F'];
               // First Class (rows 1-2)
            for (let row = 1; row <= 2; row++) {
                for (let letter of seatLetters) {
                    seatsToInsert.push([`${row}${letter}`, 'first', flightId]);
                }
            }      
              // Economy Class (rows 9-30)
            for (let row = 9; row <= 30; row++) {
                for (let letter of seatLetters) {
                    seatsToInsert.push([`${row}${letter}`, 'economy', flightId]);
                }
            }
             // Business Class (rows 3-8)

            for (let row = 3; row <= 8; row++) {
                for (let letter of seatLetters) {
                    seatsToInsert.push([`${row}${letter}`, 'business', flightId]);
                }
              }
                 // Bulk insert all seats
            if (seatsToInsert.length > 0) {
                await connection.query(
                    'INSERT INTO seats (seat_number, seat_class, flight_id) VALUES ?',
                    [seatsToInsert]
                );
            }
            await connection.commit();
              return {
                success: true,
                flightId: flightId,
                flightNumber: flightNumber,
                seatsCreated: seatsToInsert.length,
                message: `Flight ${flightNumber} created with ${seatsToInsert.length} seats`
            };
            
          } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    async updateFlight(flightId, flightData) {
        const { flightNumber, origin, destination, departureTime, arrivalTime, gate, airplaneId } = flightData;

        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            // Check if flight exists
            const [existingFlight] = await connection.query('SELECT id FROM flights WHERE id = ?', [flightId]);
            if (existingFlight.length === 0) {
                throw new Error('Flight not found');
            }

            // Check if flight number already exists for another flight
            const [existingFlightNumber] = await connection.query(
                'SELECT id FROM flights WHERE flight_number = ? AND id != ?',
                [flightNumber, flightId]
            );
            if (existingFlightNumber.length > 0) {
                throw new Error('Flight number already exists');
            }

            // Check if airplane exists
            const [airplanes] = await connection.query('SELECT id FROM airplanes WHERE id = ?', [airplaneId]);
            if (airplanes.length === 0) {
                throw new Error('Airplane not found');
            }

            // Update flight
            await connection.query(
                `UPDATE flights SET
                    flight_number = ?,
                    origin = ?,
                    destination = ?,
                    departure_time = ?,
                    arrival_time = ?,
                    gate = ?,
                    airplane_id = ?
                WHERE id = ?`,
                [flightNumber, origin, destination, departureTime, arrivalTime, gate, airplaneId, flightId]
            );

            await connection.commit();

            return {
                success: true,
                flightId: flightId,
                flightNumber: flightNumber,
                message: `Flight ${flightNumber} updated successfully`
            };

        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    async getAllFlights() {
        const [flights] = await db.query(`
            SELECT 
                f.id,
                f.flight_number,
                f.origin,
                f.destination,
                f.departure_time,
                f.arrival_time,
                f.gate,
                a.model as airplane_model,
                COUNT(b.id) as total_bookings
            FROM flights f
            JOIN airplanes a ON f.airplane_id = a.id
            LEFT JOIN bookings b ON f.id = b.flight_id AND b.status IN ('confirmed', 'pending')
            GROUP BY f.id
            ORDER BY f.departure_time DESC
        `);
        return flights;
    }

    async getAllAirplanes (){
        const[planes]= await db.query(`SELECT * from airplanes`)
        return planes
    }

   async getSingleFlight(fligtId){
       
         const [flight]= await db.query('select * from flights Where id = ?', [fligtId])
           return flight;
            
   }
 async getAllBookings(){
     const[bookings] = await db.query('SELECT * FROM bookings')
      return bookings
 }
    }    



module.exports = new adminService()