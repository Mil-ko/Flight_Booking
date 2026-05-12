// src/controllers/adminController.js

const adminService = require('../services/adminService');

class AdminController {

    // =========================
    // ADD FLIGHT
    // =========================
    async addFlight(req, res) {
        try {

            const {
                flightNumber,
                origin,
                destination,
                departureTime,
                arrivalTime,
                gate,
                airplaneId
            } = req.body;

            console.log(
                flightNumber,
                origin,
                destination,
                departureTime,
                arrivalTime,
                gate,
                airplaneId
            );

            // VALIDATION
            if (
                !flightNumber ||
                !origin ||
                !destination ||
                !departureTime ||
                !arrivalTime ||
                !airplaneId
            ) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields'
                });
            }

            // DATE VALIDATION
            const departDate = new Date(departureTime);
            const arriveDate = new Date(arrivalTime);

            if (departDate >= arriveDate) {
                return res.status(400).json({
                    success: false,
                    error: 'Departure time must be before arrival time'
                });
            }

            if (departDate < new Date()) {
                return res.status(400).json({
                    success: false,
                    error: 'Departure time cannot be in the past'
                });
            }

            const result = await adminService.addFlight({
                flightNumber: flightNumber.toUpperCase(),
                origin: origin.toUpperCase(),
                destination: destination.toUpperCase(),
                departureTime,
                arrivalTime,
                gate: gate ? gate.toUpperCase() : null,
                airplaneId
            });

            res.status(201).json(result);

        } catch (error) {

            console.error('Add flight error:', error.message);

            if (error.message === 'Flight number already exists') {
                return res.status(409).json({
                    success: false,
                    error: error.message
                });
            }

            if (error.message === 'Airplane not found') {
                return res.status(404).json({
                    success: false,
                    error: error.message
                });
            }

            res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    // =========================
    // UPDATE FLIGHT
    // =========================
    async updateFlight(req, res) {

        try {

            const { id } = req.params;

            const {
                flightNumber,
                origin,
                destination,
                departureTime,
                arrivalTime,
                gate,
                airplaneId
            } = req.body;

            // VALIDATION
            if (
                !flightNumber ||
                !origin ||
                !destination ||
                !departureTime ||
                !arrivalTime ||
                !airplaneId
            ) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields'
                });
            }

            // DATE VALIDATION
            const departDate = new Date(departureTime);
            const arriveDate = new Date(arrivalTime);

            if (departDate >= arriveDate) {
                return res.status(400).json({
                    success: false,
                    error: 'Departure time must be before arrival time'
                });
            }

            if (departDate < new Date()) {
                return res.status(400).json({
                    success: false,
                    error: 'Departure time cannot be in the past'
                });
            }

            const result = await adminService.updateFlight(id, {
                flightNumber: flightNumber.toUpperCase(),
                origin: origin.toUpperCase(),
                destination: destination.toUpperCase(),
                departureTime,
                arrivalTime,
                gate: gate ? gate.toUpperCase() : null,
                airplaneId
            });

            res.json(result);

        } catch (error) {

            console.error('Update flight error:', error.message);

            if (error.message === 'Flight not found') {
                return res.status(404).json({
                    success: false,
                    error: error.message
                });
            }

            if (error.message === 'Flight number already exists') {
                return res.status(409).json({
                    success: false,
                    error: error.message
                });
            }

            if (error.message === 'Airplane not found') {
                return res.status(404).json({
                    success: false,
                    error: error.message
                });
            }

            res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    // =========================
    // GET AIRPLANES
    // =========================
    async getAllAirplanes(req, res) {

        try {

            const planes = await adminService.getAllAirplanes();

            res.json({
                success: true,
                planes
            });

        } catch (error) {

            console.error('Get airplanes error:', error);

            res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    // =========================
    // GET FLIGHTS
    // =========================
    async getAllFlights(req, res) {

        try {

            const flights = await adminService.getAllFlights();

            res.json({
                success: true,
                flights
            });

        } catch (error) {

            console.error('Get flights error:', error);

            res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }

    async getSingleFlight(req,res){
        const flight = await adminService.getSingleFlight();
           res.json({
            success: true,
             flight
           })
    }
    async getAllBookings(req,res){
        const bookings= await  adminService.getAllBookings();
        res.json({succes : true,
             bookings
        })
    }

    // Add this method to adminController.js
async changeGate(req, res) {
    try {
        const { flightId } = req.params;
        const { newGate, reason } = req.body;
        const io = req.app.get('io');
        
        if (!newGate) {
            return res.status(400).json({ success: false, error: 'New gate is required' });
        }
        
        // Get old gate
        const [flights] = await db.query('SELECT gate, flight_number FROM flights WHERE id = ?', [flightId]);
        if (flights.length === 0) {
            return res.status(404).json({ success: false, error: 'Flight not found' });
        }
        
        const oldGate = flights[0].gate;
        const flightNumber = flights[0].flight_number;
        
        // Update gate
        await db.query('UPDATE flights SET gate = ? WHERE id = ?', [newGate, flightId]);
        
        // 🔥 EMIT GATE CHANGE TO ALL CONNECTED CLIENTS
        io.to(`flight_${flightId}`).emit('gate_changed', {
            flightId: parseInt(flightId),
            flightNumber: flightNumber,
            oldGate: oldGate,
            newGate: newGate,
            reason: reason || 'No reason provided',
            timestamp: new Date().toISOString()
        });
        
        res.json({
            success: true,
            flightId: parseInt(flightId),
            flightNumber: flightNumber,
            oldGate: oldGate,
            newGate: newGate,
            message: `Gate changed from ${oldGate} to ${newGate}`
        });
        
    } catch (error) {
        console.error('Change gate error:', error);
        res.status(500).json({ success: false, error: 'Internal server error' });
    }
}
}

module.exports = new AdminController();




// // src/controllers/adminController.js
// const adminService = require('../services/adminService');

// class AdminController {
//     async addFlight(req, res) {
//         try {
//             const { flightNumber, origin, destination, departureTime, arrivalTime, gate, airplaneId } = req.body;
//             console.log( flightNumber, origin, destination, departureTime, arrivalTime, gate, airplaneId)
//             // Validation
//             if (!flightNumber || !origin || !destination || !departureTime || !arrivalTime || !airplaneId) {
//                 return res.status(400).json({
//                     success: false,
//                     error: 'Missing required fields: flightNumber, origin, destination, departureTime, arrivalTime, airplaneId'
//                 });
//             }
            
//             // Validate dates
//             const departDate = new Date(departureTime);
//             const arriveDate = new Date(arrivalTime);
            
//             if (departDate >= arriveDate) {
//                 console.log('here')
//                 return res.status(400).json({
//                     success: false,
//                     error: 'Departure time must be before arrival time'
//                 });
//             }
            
//             if (departDate < new Date()) {
//                 return res.status(400).json({
//                     success: false,
//                     error: 'Departure time cannot be in the past'
//                 });
//             }
            
//             const result = await adminService.addFlight({
//                 flightNumber: flightNumber.toUpperCase(),
//                 origin: origin.toUpperCase(),
//                 destination: destination.toUpperCase(),
//                 departureTime,
//                 arrivalTime,
//                 gate: gate ? gate.toUpperCase() : null,
//                 airplaneId
//             });
            
//             res.status(201).json(result);
            
//         } catch (error) {
//             console.error('Add flight error:', error.message);
            
//             if (error.message === 'Flight number already exists') {
//                 return res.status(409).json({ success: false, error: error.message });
//             }
//             if (error.message === 'Airplane not found') {
//                 return res.status(404).json({ success: false, error: error.message });
//             }
            
//             res.status(500).json({ success: false, error: 'Internal server error' });
//     async updateFlight(req, res) {
//         try {
//             const { id } = req.params;
//             const { flightNumber, origin, destination, departureTime, arrivalTime, gate, airplaneId } = req.body;

//             // Validation
//             if (!flightNumber || !origin || !destination || !departureTime || !arrivalTime || !airplaneId) {
//                 return res.status(400).json({
//                     success: false,
//                     error: 'Missing required fields: flightNumber, origin, destination, departureTime, arrivalTime, airplaneId'
//                 });
//             }

//             // Validate dates
//             const departDate = new Date(departureTime);
//             const arriveDate = new Date(arrivalTime);

//             if (departDate >= arriveDate) {
//                 return res.status(400).json({
//                     success: false,
//                     error: 'Departure time must be before arrival time'
//                 });
//             }

//             if (departDate < new Date()) {
//                 return res.status(400).json({
//                     success: false,
//                     error: 'Departure time cannot be in the past'
//                 });
//             }

//             const result = await adminService.updateFlight(id, {
//                 flightNumber: flightNumber.toUpperCase(),
//                 origin: origin.toUpperCase(),
//                 destination: destination.toUpperCase(),
//                 departureTime,
//                 arrivalTime,
//                 gate: gate ? gate.toUpperCase() : null,
//                 airplaneId
//             });

//             res.json(result);

//         } catch (error) {
//             console.error('Update flight error:', error.message);

//             if (error.message === 'Flight not found') {
//                 return res.status(404).json({ success: false, error: error.message });
//             }
//             if (error.message === 'Flight number already exists') {
//                 return res.status(409).json({ success: false, error: error.message });
//             }
//             if (error.message === 'Airplane not found') {
//                 return res.status(404).json({ success: false, error: error.message });
//             }

//             res.status(500).json({ success: false, error: 'Internal server error' });
//         }
//     }
//         try {
//             const planes = await adminService.getAllAirplanes();
//             res.json({ success: true, planes });
//         } catch (error) {
//             console.error('Get airplanes error:', error);
//             res.status(500).json({ success: false, error: 'Internal server error' });
//         }
//     }

//     ////// i am trying to do 
    
//     async getAllFlights(req, res) {
//         try {
//             const flights = await adminService.getAllFlights();
//             res.json({ success: true, flights });
//         } catch (error) {
//             console.error('Get flights error:', error);
//             res.status(500).json({ success: false, error: 'Internal server error' });
//         }
//     }

   
// }

// module.exports = new AdminController();