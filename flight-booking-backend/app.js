const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const dotenv = require('dotenv');
const cors = require('cors');



const db = require('./src/models/db');
const flightRoutes = require('./src/routes/flightRoutes');
const bookingRoutes = require('./src/routes/bookingRoutes');
const seatRoutes = require('./src/routes/seatRoutes');
const authRoutes = require('./src/routes/authRoutes')
const adminRoutes = require('./src/routes/adminRoutes')
//////socket services

dotenv.config();
const app = express();
app.use(cors())
app.use(express.urlencoded({ extended: true }));
app.use(express.json());


const server = http.createServer(app);
 const io= socketIO(server,{
    cors: {
       origin: "http://localhost:5173",
        methods:["GET", "POST"],
        credentials: true
    }
 });
 
 //make io availabele to routes
 app.set('io',io);


///Routes
app.use('/api/flights', seatRoutes);
app.use('/api/flights/', flightRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/auth', authRoutes);



// Test endpoint to check if server and DB are working
app.get('/api/health', async (req, res) => {
    try {
        const [result] = await db.query('SELECT NOW() as currentTime');
        res.json({ 
            status: 'OK', 
            serverTime: result[0].currentTime,
            message: 'Server and database are connected!'
        });
    } catch (error) {
        res.status(500).json({ status: 'ERROR', message: error.message });
    }
});

//socket.io connection handling 
io.on('connection',(socket)=>{
    console.log('✅ Client connected:', socket.id)
    //user joins room
socket.on(`join_flight_room`,(flightId)=>{

    const roomName = `flight_${flightId}`

     socket.join(roomName)
    console.log(`📡 Socket ${socket.id} joined room: ${roomName}`);
      // Optional: Send confirmation back
        socket.emit('joined_room', { flightId, room: roomName });
})

// user leaves a flight room 
 socket.on(`leave_flight_room`,(flightId)=>{
    const roomName= `flight_${flightId}`
    socket.leave(roomName)
    console.log(`📡 Socket ${socket.id} left room: ${roomName}`);
 })

   // User disconnects
    socket.on('disconnect', () => {
        console.log('🔌 Client disconnected:', socket.id);
    });

//     io.to(`flight_${flightId}`).emit('seat_updated', {
//    seatNumber: 'A1',
//    isBooked: true
// });
socket.on("lock_seat", async ({ flightId, seatId, userId }) => {

    try {

        // 1. Check if seat already locked/booked
        const [existingBooking] = await db.query(`
            SELECT *
            FROM bookings
            WHERE seat_id = ?
            AND (
                status = 'confirmed'
                OR (
                    status = 'pending'
                    AND expires_at > NOW()
                )
            )
        `, [seatId]);

        // 2. If seat unavailable
        if (existingBooking.length > 0) {

            socket.emit("seat_lock_failed", {
                seatId,
                message: "Seat already taken"
            });

            return;
        }

        // 3. Create pending booking (LOCK)
        await db.query(`
            INSERT INTO bookings (
                user_id,
                flight_id,
                seat_id,
                status,
                expires_at
            )
            VALUES (?, ?, ?, 'pending', DATE_ADD(NOW(), INTERVAL 5 MINUTE))
        `, [userId, flightId, seatId]);

        // 4. Notify everyone in room
        io.to(`flight_${flightId}`).emit("seat_locked", {
            seatId
        });

    } catch (error) {

        console.log(error);

        socket.emit("seat_lock_failed", {
            seatId,
            message: "Server error"
        });

    }

});
});

setInterval(async () => {

    try {

        // find expired pending bookings
        const [expiredBookings] = await db.query(`
            SELECT *
            FROM bookings
            WHERE status = 'pending'
            AND expires_at < NOW()
        `);

        // update them
        await db.query(`
            UPDATE bookings
            SET status = 'expired'
            WHERE status = 'pending'
            AND expires_at < NOW()
        `);

        // notify frontend
        expiredBookings.forEach((booking) => {

            io.to(`flight_${booking.flight_id}`).emit("seat_unlocked", {
                seatId: booking.seat_id
            });

        });

    } catch (error) {
        console.log(error);
    }

}, 10000); // every 10 seconds

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📡 Test endpoint: http://localhost:${PORT}/api/health`);
});

module.exports={app, server, io}