# Real-Time Seat Selection System - API Reference

## Backend REST API Endpoints

### 1. Get All Seats for a Flight

**Endpoint:** `GET /api/flights/:flightId/seats`

**Authentication:** Not required (public view)

**Response (200 OK):**
```json
{
  "success": true,
  "flightId": 1,
  "flightNumber": "AA123",
  "seats": [
    {
      "seatId": 1,
      "seatNumber": "1A",
      "seatClass": "first",
      "status": "available"
    },
    {
      "seatId": 2,
      "seatNumber": "1B",
      "seatClass": "first",
      "status": "pending",
      "reservedBy": "socket-id-xyz"
    },
    {
      "seatId": 3,
      "seatNumber": "2A",
      "seatClass": "business",
      "status": "confirmed"
    },
    {
      "seatId": 10,
      "seatNumber": "10A",
      "seatClass": "economy",
      "status": "available"
    }
  ]
}
```

**Status Values:**
- `available` - Free to book
- `pending` - Locked by user (15-min reservation)
- `confirmed` - Booked and paid

**Error Response (400):**
```json
{
  "success": false,
  "error": "Valid flight ID is required"
}
```

---

### 2. Reserve a Seat (Lock it)

**Endpoint:** `POST /api/flights/:flightId/seats/:seatId/reserve`

**Authentication:** Required (Bearer token)

**Headers:**
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "durationMinutes": 15
}
```
Note: `durationMinutes` is optional, defaults to 15

**Response (200 OK):**
```json
{
  "success": true,
  "reservationId": 42,
  "expiresAt": "2026-05-11T14:30:00Z"
}
```

**Error Response (409 Conflict):**
```json
{
  "success": false,
  "error": "Seat is already reserved or booked"
}
```

**Error Response (401 Unauthorized):**
```json
{
  "success": false,
  "error": "User not authenticated"
}
```

**Error Response (400 Bad Request):**
```json
{
  "success": false,
  "error": "Valid flight ID and seat ID are required"
}
```

---

### 3. Release a Seat (Unlock it)

**Endpoint:** `DELETE /api/flights/:flightId/seats/:seatId/release`

**Authentication:** Required (Bearer token)

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "affected": 1
}
```

**Error Response (401 Unauthorized):**
```json
{
  "success": false,
  "error": "User not authenticated"
}
```

---

## Socket.io Events

### Client → Server

#### 1. Join Flight Room

**Event:** `join_flight_room`

**Data:**
```javascript
socket.emit('join_flight_room', flightId);
// Example: socket.emit('join_flight_room', 1);
```

**Server Response:**
```javascript
socket.on('joined_room', (data) => {
  console.log(data);
  // { flightId: 1, room: 'flight_1' }
});
```

---

#### 2. Leave Flight Room

**Event:** `leave_flight_room`

**Data:**
```javascript
socket.emit('leave_flight_room', flightId);
// Example: socket.emit('leave_flight_room', 1);
```

---

#### 3. Notify Seat Selection

**Event:** `seat_selected`

**Data:**
```javascript
socket.emit('seat_selected', {
  flightId: 1,
  seatId: 5,
  seatNumber: '3A'
});
```

---

#### 4. Notify Seat Deselection

**Event:** `seat_deselected`

**Data:**
```javascript
socket.emit('seat_deselected', {
  flightId: 1,
  seatId: 5,
  seatNumber: '3A'
});
```

---

#### 5. Confirm Seat Booking

**Event:** `seat_confirmed`

**Data:**
```javascript
socket.emit('seat_confirmed', {
  flightId: 1,
  seatId: 5,
  seatNumber: '3A'
});
```

---

### Server → Client (Broadcasts)

#### 1. Seat is Pending (Locked)

**Event:** `seat_pending`

**Data Received:**
```javascript
socket.on('seat_pending', (data) => {
  console.log(data);
  /* {
    seatId: 5,
    seatNumber: '3A',
    userId: 'socket-id-xyz'
  } */
});
```

---

#### 2. Seat is Available (Released)

**Event:** `seat_available`

**Data Received:**
```javascript
socket.on('seat_available', (data) => {
  console.log(data);
  /* {
    seatId: 5,
    seatNumber: '3A'
  } */
});
```

---

#### 3. Seat is Booked (Confirmed)

**Event:** `seat_booked`

**Data Received:**
```javascript
socket.on('seat_booked', (data) => {
  console.log(data);
  /* {
    seatId: 5,
    seatNumber: '3A'
  } */
});
```

---

## Socket.io Rooms

**Room Name Format:** `flight_${flightId}`

**Example:**
- Flight 1 → Room name: `flight_1`
- Flight 42 → Room name: `flight_42`

**Room Purpose:**
- Only users viewing the same flight see each other's updates
- Broadcasts are scoped to prevent spam
- Efficient filtering of events

---

## Database Schema

### Seat Reservations Table

```sql
CREATE TABLE seat_reservations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  seat_id INT NOT NULL,
  user_id INT NOT NULL,
  flight_id INT NOT NULL,
  status ENUM('pending','confirmed') DEFAULT 'pending',
  reserved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  UNIQUE KEY unique_seat_reservation (flight_id, seat_id, user_id),
  KEY flight_id (flight_id),
  KEY user_id (user_id),
  KEY seat_id (seat_id),
  KEY expires_at (expires_at),
  KEY idx_flight_status (flight_id, status),
  
  CONSTRAINT fk_seat_reservations_flight 
    FOREIGN KEY (flight_id) REFERENCES flights (id),
  CONSTRAINT fk_seat_reservations_user 
    FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT fk_seat_reservations_seat 
    FOREIGN KEY (seat_id) REFERENCES seats (id)
);
```

**Key Columns:**
- `expires_at` - When reservation auto-expires (typically +15 mins from creation)
- `status` - 'pending' = user selecting, 'confirmed' = paid
- `unique_seat_reservation` - Prevents double-reservations

---

## SQL Queries Reference

### Get Seat with Real-Time Status

```sql
SELECT 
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
ORDER BY s.seat_number;
```

### Create Reservation

```sql
INSERT INTO seat_reservations (seat_id, user_id, flight_id, status, expires_at)
VALUES (?, ?, ?, 'pending', DATE_ADD(NOW(), INTERVAL 15 MINUTE));
```

### Release Reservation

```sql
DELETE FROM seat_reservations 
WHERE seat_id = ? AND flight_id = ? AND user_id = ?;
```

### Cleanup Expired Reservations

```sql
DELETE FROM seat_reservations WHERE expires_at <= NOW();
```

---

## Implementation Examples

### JavaScript/React Frontend

```javascript
import { getSocket, joinFlightRoom } from '../services/socket';

// Get socket and join flight
const socket = getSocket();
joinFlightRoom(flightId);

// Listen for other users' selections
socket.on('seat_pending', (data) => {
  console.log(`Seat ${data.seatNumber} is locked by another user`);
  setPendingSeats(prev => new Set([...prev, data.seatId]));
});

// When user selects a seat
const handleSeatClick = async (seat) => {
  // Call reserve endpoint
  const response = await fetch(
    `/api/flights/${flightId}/seats/${seat.seatId}/reserve`,
    { method: 'POST', headers: { 'Authorization': `Bearer ${token}` } }
  );
  
  if (response.ok) {
    // Emit socket event to notify others
    socket.emit('seat_selected', {
      flightId,
      seatId: seat.seatId,
      seatNumber: seat.seatNumber
    });
  }
};
```

### Node.js/Express Backend

```javascript
// POST /reserve endpoint
async reserveSeat(req, res) {
  const { flightId, seatId } = req.params;
  const userId = req.user.id;
  
  // Check availability and create reservation
  const result = await seatService.reserveSeat(
    flightId, 
    seatId, 
    userId,
    15 // minutes
  );
  
  if (result.success) {
    // Broadcast to others in the flight room
    io.to(`flight_${flightId}`).emit('seat_pending', {
      seatId,
      seatNumber: seat.seatNumber,
      userId
    });
    
    res.json({ success: true, expiresAt: result.expiresAt });
  } else {
    res.status(409).json({ success: false, error: result.error });
  }
}
```

---

## Rate Limiting (Recommended)

Add to production deployment:

```javascript
const rateLimit = require('express-rate-limit');

const reserveLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 requests per minute per IP
  message: 'Too many reservation attempts'
});

router.post('/:flightId/seats/:seatId/reserve', reserveLimiter, ...);
```

---

## Error Codes

| Code | Meaning | Action |
|------|---------|--------|
| 200 | Success | Continue |
| 400 | Bad request | Check parameters |
| 401 | Unauthorized | Re-authenticate |
| 409 | Conflict | Seat taken, refresh seats |
| 500 | Server error | Retry after delay |

---

## Performance Tips

1. **Indexing** - `expires_at` column speeds up cleanup queries
2. **Pagination** - If flights have >200 seats, paginate seat fetches
3. **Caching** - Cache seat list for 5 seconds (invalidate on socket events)
4. **Batch Updates** - Use bulk insert for demo seat data
5. **Cleanup Job** - Run cleanup every 5-10 minutes (cron or async job)

---

## Monitoring Metrics

Track these for production:

- `seat_reservations_created` - How many per minute
- `seat_reservations_expired` - How many auto-released
- `seat_reservations_timeout` - Failed to clean up
- `socket_connections_active` - Current connected users
- `conflict_rate` - Double-booking attempts (should be 0)
