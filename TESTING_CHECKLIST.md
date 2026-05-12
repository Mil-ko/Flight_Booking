# ✅ Implementation Checklist & Testing Guide

## Pre-Deployment Checklist

### Database Setup
- [ ] MySQL database `flight_booking` created and populated
- [ ] Migration `001_add_seat_reservations.sql` applied successfully
- [ ] `seat_reservations` table exists with proper schema
- [ ] Foreign key constraints in place
- [ ] Indexes created on `expires_at` and `flight_id, status`

### Backend Setup
- [ ] Node.js and npm installed
- [ ] Backend dependencies installed: `npm install`
- [ ] `.env` file created with correct values:
  - [ ] `CLIENT_URL=http://localhost:5173`
  - [ ] `DB_HOST=localhost`
  - [ ] `DB_USER=root`
  - [ ] `DB_PASSWORD=<your_password>`
  - [ ] `DB_NAME=flight_booking`
  - [ ] `PORT=3000`
- [ ] Database connection tested: `GET /api/health` returns 200
- [ ] No console errors on startup

### Backend Code
- [ ] `app.js` - Socket.io setup with correct CORS
- [ ] `seatsController.js` - 3 endpoints implemented
- [ ] `seatService.js` - All methods implemented
- [ ] `seatRoutes.js` - Routes configured with auth middleware
- [ ] Auth middleware properly checking tokens

### Frontend Setup
- [ ] Node.js and npm installed
- [ ] Frontend dependencies installed: `npm install`
- [ ] `.env.local` created (optional, auto-detects by default)
- [ ] Vite dev server can start: `npm run dev`

### Frontend Code
- [ ] `SeatMap.jsx` - Completely rewritten (220+ lines)
- [ ] `socket.js` - Enhanced with reconnection logic
- [ ] `Booking.css` - Styles for all seat states
- [ ] Constants defined correctly
- [ ] No console errors on component load

### Socket.io
- [ ] Backend Socket.io listening on port 3000
- [ ] CORS configured: `"http://localhost:5173"` or use env var
- [ ] Room management working: `flight_${flightId}`
- [ ] Event handlers defined for all events

---

## Testing Checklist

### Unit Tests

#### Backend - Seat Service
```bash
# Test: getSeatsByFlightId
- [ ] Returns correct status for available seats
- [ ] Returns correct status for pending seats (reservation exists)
- [ ] Returns correct status for confirmed seats (booking exists)
- [ ] Filters by flight_id correctly
- [ ] Handles non-existent flights gracefully
```

#### Backend - Seat Controller
```bash
# Test: reserveSeat endpoint
- [ ] Create reservation successfully
- [ ] Return 409 if seat already reserved
- [ ] Return 409 if seat already booked
- [ ] Return 401 if not authenticated
- [ ] Return 400 for invalid flightId/seatId

# Test: releaseSeat endpoint
- [ ] Delete reservation successfully
- [ ] Only owner can delete their reservation
- [ ] Return 0 affected if reservation doesn't exist
```

#### Frontend - SeatMap Component
```bash
# Test: Mounting
- [ ] Fetches seats on mount
- [ ] Joins socket room on mount
- [ ] Shows loading spinner while fetching
- [ ] Displays error message if fetch fails

# Test: Seat Selection
- [ ] Can select available seat
- [ ] Cannot select booked seat
- [ ] Cannot select pending seat (other user)
- [ ] Can deselect own selected seat
- [ ] Emits socket events on select/deselect
```

### Integration Tests

#### Real-Time Synchronization
```bash
# Test 1: Single User Selection
[ ] Open browser, select Seat 1A
[ ] SeatMap shows blue highlight
[ ] Console shows socket emit 'seat_selected'
[ ] Toast shows "Seat reserved for 15 minutes"
[ ] Refresh page - seat still selected (reservation exists)

# Test 2: Two Users Simultaneously
[ ] User A: Open browser, go to seat selection (flight 1)
[ ] User B: Open DIFFERENT browser, go to seat selection (flight 1)
[ ] User A: Click Seat 1A → Shows blue
[ ] User B: See Seat 1A turn ORANGE in real-time
[ ] User B: Try clicking Seat 1A → Should fail with toast
[ ] User A: Click Seat 1B
[ ] User B: See Seat 1A become white again
[ ] User B: Now able to click Seat 1A

# Test 3: Deselection
[ ] User A: Select Seat 2A (shows blue)
[ ] User B: See Seat 2A turn orange
[ ] User A: Click Seat 2A again (deselect)
[ ] User B: Immediately see Seat 2A turn white

# Test 4: Timeout
[ ] User A: Select any seat
[ ] User A: Wait 15+ minutes WITHOUT proceeding to checkout
[ ] (Or check database: SELECT FROM seat_reservations)
[ ] Database: Manually run cleanup query
[ ] User B: Refresh page → See seat is available
[ ] Other users: See seat become white again
```

#### Class Filtering
```bash
# Test: Filter Seats by Class
[ ] Default class is 'economy'
[ ] Click 'Business' button
[ ] Only business seats visible
[ ] Click 'First' button
[ ] Only first seats visible
[ ] Can select seats from different classes independently
[ ] Selected seat remembers across class changes (?)
```

#### Error Scenarios
```bash
# Test: Network Errors
[ ] Stop backend server
[ ] Frontend tries to fetch seats
[ ] Shows error message with retry button
[ ] Click retry after restarting backend
[ ] Seats load successfully

# Test: Auth Errors
[ ] Clear localStorage (remove auth token)
[ ] Try to select seat
[ ] Should get 401 error
[ ] Show login prompt toast

# Test: Double Booking Prevention
[ ] User A: Selects Seat 1A, immediately clicks checkout
[ ] User B: Also selects Seat 1A at same time
[ ] One user gets: "Seat already booked" error
[ ] Other user proceeds successfully
[ ] Only one booking created in database
```

---

## Performance Testing

### Load Testing (Recommended)
```bash
[ ] Simulate 50 concurrent users
[ ] Monitor memory usage
[ ] Check socket connections
[ ] Verify database queries under load
[ ] Monitor response times

Tools:
- Apache JMeter for API load testing
- Artillery for socket.io load testing
```

### Database Performance
```bash
[ ] Query time for getSeatsByFlightId < 100ms
[ ] Insert reservation < 50ms
[ ] Delete reservation < 50ms
[ ] Cleanup expired reservations < 5 seconds
```

### Socket.io Performance
```bash
[ ] Broadcast to 50 users < 500ms latency
[ ] Connection time < 1 second
[ ] Message delivery rate 99.9%+
```

---

## Browser Compatibility

```bash
[ ] Chrome (latest)
[ ] Firefox (latest)
[ ] Safari (latest)
[ ] Edge (latest)
[ ] Mobile Chrome
[ ] Mobile Safari
```

---

## Deployment Checklist

### Before Going Live

#### Backend
```bash
[ ] Set NODE_ENV=production
[ ] Enable request logging
[ ] Add rate limiting
[ ] Set up error monitoring (Sentry)
[ ] Configure CORS for production domain
[ ] Use environment variables for all secrets
[ ] Test with production database
[ ] Set up backup strategy
[ ] Set up monitoring/alerts
[ ] Configure auto-cleanup job (cron)
```

#### Frontend
```bash
[ ] Build for production: npm run build
[ ] Test production build locally
[ ] Verify API_BASE_URL correct
[ ] Verify VITE_SOCKET_URL correct
[ ] Enable error tracking
[ ] Set up analytics
[ ] Test in production-like environment
```

#### Infrastructure
```bash
[ ] SSL/TLS certificates configured
[ ] Database backups scheduled
[ ] Monitoring and alerting set up
[ ] Log aggregation configured
[ ] Load balancer configured (if needed)
[ ] Redis cache (optional) set up
```

---

## Manual Testing Scenarios

### Scenario 1: Happy Path
```
1. User logs in ✓
2. Searches for flights ✓
3. Clicks "Select Seats" ✓
4. Chooses Economy class ✓
5. Sees available seats ✓
6. Clicks Seat 10A ✓
7. Seat highlights in blue ✓
8. Toast: "Reserved for 15 minutes" ✓
9. Clicks "Continue to Payment" ✓
10. Completes payment ✓
11. Booking confirmed ✓
12. Seat locked (gray with icon) for all users ✓
```

### Scenario 2: Conflict Resolution
```
1. User A and B both viewing Seat Selection
2. Both click same Seat (1A)
3. User A's request processed first → Success
4. User B's request processed → 409 Conflict
5. User B sees error toast ✓
6. User B refreshes → Sees 1A is taken
7. User B selects different seat (1B) ✓
8. Can proceed to checkout ✓
```

### Scenario 3: Timeout Scenario
```
1. User selects Seat 2A
2. Seat locked (blue highlight)
3. User closes browser (15-min timer running)
4. Wait 15+ minutes
5. Backend cleanup job runs
6. Reservation deleted from database
7. New user can now select Seat 2A ✓
```

### Scenario 4: Network Disruption
```
1. User selecting seats (connected)
2. Network goes down
3. Socket disconnects
4. Socket auto-reconnects (should retry)
5. User stays on page
6. Once reconnected, can continue ✓
```

---

## Database Verification

### Queries to Run

```sql
-- Verify table structure
DESCRIBE seat_reservations;

-- Check constraints
SHOW CREATE TABLE seat_reservations;

-- View active reservations
SELECT * FROM seat_reservations WHERE expires_at > NOW();

-- Check seat status for specific flight
SELECT s.id, s.seat_number, s.seat_class,
  CASE 
    WHEN b.id IS NOT NULL THEN 'confirmed'
    WHEN sr.id IS NOT NULL AND sr.expires_at > NOW() THEN 'pending'
    ELSE 'available'
  END as status
FROM seats s
LEFT JOIN bookings b ON s.id = b.seat_id AND b.flight_id = 1 AND b.status = 'confirmed'
LEFT JOIN seat_reservations sr ON s.id = sr.seat_id AND sr.flight_id = 1 AND sr.expires_at > NOW()
WHERE s.flight_id = 1;

-- Check for orphaned reservations
DELETE FROM seat_reservations WHERE expires_at <= NOW();
```

---

## Monitoring & Alerts

### Metrics to Monitor
```bash
[ ] Active socket connections
[ ] Average response time (GET /seats)
[ ] 99th percentile response time
[ ] Reservation creation rate
[ ] Reservation expiration rate
[ ] Error rate (4xx, 5xx)
[ ] Database connection pool usage
[ ] Memory usage (Node.js process)
[ ] CPU usage (database)
```

### Alert Thresholds
```bash
Response time > 500ms → Alert
Error rate > 1% → Alert
Expired reservations not cleaned → Alert
Socket connections > 1000 → Investigate
Memory usage > 80% → Restart recommended
Database query time > 1s → Optimize
```

---

## Troubleshooting Guide

### Issue: Seats Not Loading
```
Check:
1. Backend running? curl http://localhost:3000/api/health
2. Database connected? Check backend logs
3. Auth token valid? Check localStorage
4. API_BASE_URL correct? Check constants.js
5. Flight has seats? SELECT * FROM seats WHERE flight_id = ?
```

### Issue: Socket Not Updating
```
Check:
1. Backend socket listening? Check port 3000
2. Client connected? Check browser console
3. Room joined? Check socket events
4. CORS configured? Check app.js
5. Events fired? Check backend logs
```

### Issue: Seat Reserved But Not Showing Blue
```
Check:
1. POST /reserve returned 200? Check network tab
2. State updated? Check React DevTools
3. Socket event emitted? Check browser console
4. Room broadcast? Check backend console
```

### Issue: Double Booking Still Happening
```
Check:
1. Reservation table exists? DESCRIBE seat_reservations
2. Query includes reservations? Check seatService.js
3. Unique constraint working? Try duplicate insert
4. Cleanup deleting wrong records? Check expiry time
```

---

## Sign-Off Checklist

### QA Sign-Off
- [ ] All unit tests pass
- [ ] All integration tests pass
- [ ] Manual testing scenarios complete
- [ ] No critical bugs found
- [ ] Performance acceptable
- [ ] Browser compatibility verified
- [ ] Error handling tested
- [ ] Security review passed

### DevOps Sign-Off
- [ ] Deployment process documented
- [ ] Rollback plan in place
- [ ] Monitoring configured
- [ ] Backups tested
- [ ] Load balancer configured
- [ ] SSL certificates valid
- [ ] Database backups working

### Product Sign-Off
- [ ] Feature meets requirements
- [ ] UX acceptable
- [ ] Performance acceptable
- [ ] No known critical issues
- [ ] Documentation complete
- [ ] Release notes prepared

---

## Post-Deployment

### Immediate (First Hour)
- [ ] Monitor error rates
- [ ] Check database performance
- [ ] Monitor socket connections
- [ ] Test with real users

### First Day
- [ ] Review logs for issues
- [ ] Monitor performance metrics
- [ ] Gather user feedback
- [ ] Be ready for hotfixes

### First Week
- [ ] Analyze usage patterns
- [ ] Optimize if needed
- [ ] Plan for scale improvements
- [ ] Collect lessons learned

---

## Success Criteria

✅ **System is successful when:**
1. Two users cannot book the same seat
2. Real-time updates visible in < 500ms
3. 0% failed seat reservations (except legitimate conflicts)
4. Uptime > 99.5%
5. No data corruption
6. User satisfaction > 4.5/5 stars
7. Load time < 2 seconds
8. Response time < 200ms

---

## Emergency Procedures

### If Double Booking Detected
```sql
-- Find duplicates
SELECT seat_id, COUNT(*) as count FROM bookings 
WHERE status = 'confirmed' GROUP BY seat_id HAVING count > 1;

-- Contact affected users
-- Offer refund or rebooking
```

### If Socket.io Disconnected
- Restart socket server
- Clear old connections
- Check CORS configuration
- Monitor reconnection attempts

### If Database Corrupted
- Restore from backup
- Verify data integrity
- Check transaction logs
- Prevent future issues

---

This checklist ensures comprehensive testing and deployment readiness! ✅
