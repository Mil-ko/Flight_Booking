import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plane, ChevronRight, Check } from 'lucide-react';
import { API_BASE_URL, LOCAL_STORAGE_KEYS } from "../constants";
import './Booking.css';
import './SeatMap.css'
import { connectSocket, joinFlightRoom, leaveFlightRoom} from '../services/socket';
import { useAuth } from '../context/AuthContext';



const SeatMap = () => {
  const { flightId } = useParams();
  const navigate = useNavigate();
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [selectedClass, setSelectedClass] = useState('economy');
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState(null);
  const [reservedSeats, setReservedSeats] = useState({});
  const { user } = useAuth();
  const lockedSeatRef = useRef(null);
  

  // Initialize socket once
  useEffect(() => {
    const newSocket = connectSocket();
    setSocket(newSocket);
    
    return () => {
      if (newSocket) {
        newSocket.disconnect();
      }
    };
  }, []);

  // Fetch seats from backend
  useEffect(() => {
    const token = localStorage.getItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN);
    
    const fetchSeats = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/flights/${flightId}/seats`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await response.json();
        
        const formattedSeats = data.seats.map(seat => ({
          ...seat,
          status: seat.isBooked ? "confirmed" : "available"
        }));
        
        setSeats(formattedSeats);
      } catch (error) {
        console.error('Failed to load seats:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchSeats();
  }, [flightId]);

  // Socket events: real-time seat reservation and booking updates
  useEffect(() => {
    if (!socket) return;

    // Another user reserved a seat
    socket.on("seatReserved", ({ seatId, userId }) => {
      if (userId !== user?.id) {
        setSeats(prev =>
          prev.map(seat =>
            seat.seatId === seatId
              ? { ...seat, status: "reserved" }
              : seat
          )
        );
      }
    });

    // Seat was successfully confirmed/booked
    socket.on("seatBooked", ({ seatId }) => {
      setSeats(prev =>
        prev.map(seat =>
          seat.seatId === seatId
            ? { ...seat, status: "confirmed", isBooked: true }
            : seat
        )
      );
    });

    // Seat reservation was released (timeout or cancellation)
    socket.on("seatReleased", ({ seatId }) => {
      setSeats(prev =>
        prev.map(seat =>
          seat.seatId === seatId
            ? { ...seat, status: "available" }
            : seat
        )
      );
    });

    // Fallback for seat_updated event
    socket.on("seat_updated", (updatedSeat) => {
      setSeats(prev =>
        prev.map(seat =>
          seat.seatNumber === updatedSeat.seatNumber
            ? { ...seat, isBooked: updatedSeat.isBooked, status: updatedSeat.isBooked ? "confirmed" : "available" }
            : seat
        )
      );
    });

    return () => {
      socket.off("seatReserved");
      socket.off("seatBooked");
      socket.off("seatReleased");
      socket.off("seat_updated");
    };
  }, [socket, user?.id]);

  // Socket events: seat locking/unlocking for current user
  useEffect(() => {
    if (!socket) return;

    // Current user successfully locked a seat
    socket.on("seat_locked", ({ seatId }) => {
      lockedSeatRef.current = seatId;
      setReservedSeats(prev => ({
        ...prev,
        [seatId]: true
      }));
      
      setSeats(prev =>
        prev.map(seat =>
          seat.seatId === seatId
            ? { ...seat, status: "reserved" }
            : seat
        )
      );
      
      // Update selectedSeat for UI feedback
      const lockedSeat = seats.find(seat => seat.seatId === seatId);
      if (lockedSeat) {
        setSelectedSeat(lockedSeat.seatNumber);
      }
    });

    // Seat was unlocked (timeout or cancelled)
    socket.on("seat_unlocked", ({ seatId }) => {
      setReservedSeats(prev => {
        const updated = { ...prev };
        delete updated[seatId];
        return updated;
      });
      
      setSeats(prev =>
        prev.map(seat =>
          seat.seatId === seatId
            ? { ...seat, status: "available" }
            : seat
        )
      );
      
      // Clear selected seat if current user's lock was released
      if (lockedSeatRef.current === seatId) {
        lockedSeatRef.current = null;
        setSelectedSeat(null);
      }
    });

    // Seat lock/reservation failed
    socket.on("seat_lock_failed", ({ seatId, message }) => {
      alert(`Unable to reserve seat: ${message}`);
      setSelectedSeat(null);
    });

    return () => {
      socket.off("seat_locked");
      socket.off("seat_unlocked");
      socket.off("seat_lock_failed");
    };
  }, [socket, seats, user?.id]);  

  // Join flight room on component mount
  useEffect(() => {
    if (!socket) return;
    
    joinFlightRoom(flightId);

    return () => {
      if (flightId) {
        leaveFlightRoom(flightId);
      }
    };
  }, [socket, flightId]);

  // Clean up reserved seat on unmount or navigation
  useEffect(() => {
    return () => {
      if (lockedSeatRef.current && socket) {
        socket.emit("release_seat", {
          flightId,
          seatId: lockedSeatRef.current,
          userId: user?.id
        });
      }
    };
  }, [socket, flightId, user?.id]);

  const filteredSeats = seats.filter(
    (seat) => seat.seatClass === selectedClass
  );

  const handleSeatClick = (seatNumber) => {
    if (!socket || !user?.id) return;
    
    const clickedSeat = seats.find(
      seat => seat.seatNumber === seatNumber
    );

    if (!clickedSeat) return;

    // Prevent selection of already booked or reserved seats
    if (
      clickedSeat.status === "confirmed" ||
      clickedSeat.status === "reserved"
    ) {
      return;
    }

    // Emit seatSelected event for real-time notification
    socket.emit("seatSelected", {
      flightId,
      seatId: clickedSeat.seatId,
      seatNumber: clickedSeat.seatNumber,
      userId: user.id
    });

    // Emit lock_seat event to reserve the seat
    socket.emit("lock_seat", {
      flightId,
      seatId: clickedSeat.seatId,
      userId: user.id
    });
  };

  const handleContinue = () => {
    if (selectedSeat) {
      navigate('/checkout', { state: { flightId, seat: selectedSeat } });
    }
  };

  // Loading screen
  if (loading) {
    return (
      <div className="booking-flow animate-in">
        <div className="text-center py-12 text-white">Loading seats...</div>
      </div>
    );
  }

  return (
    <div className="booking-flow animate-in">
      <div className="mb-8">
        <h1 className="page-title">Choose Your Seat</h1>
        <p className="page-subtitle">Select your preferred spot on flight SF-{flightId || '102'}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="glass-effect frosted-card p-6 h-fit">
          <h3 className="text-lg font-bold text-white mb-6">
            Seat Classes
          </h3>
          <div className="space-y-3">
            {['first', 'business', 'premium', 'economy'].map((seatClass) => (
              <button
                key={seatClass}
                onClick={() => setSelectedClass(seatClass)}
                className={`seatclass w-full p-4 rounded-2xl text-left capitalize transition-all duration-300 font-bold ${
                  selectedClass === seatClass
                    ? 'bg-primary text-white'
                    : 'bg-white/5 text-secondary hover:bg-white/10'
                }`}
              >
                {seatClass}
              </button>
            ))}
          </div>
        </div>
        
        <div className="lg:col-span-2 glass-effect frosted-card seat-map-container p-0">
          <div className="w-full h-12 bg-white/5 rounded-t-3xl flex items-center justify-center text-[10px] font-bold tracking-widest text-secondary border-b border-white/5">
            FRONT OF AIRCRAFT
          </div>
          <br />
          
          <div className="seat-grid my-8">
            {filteredSeats.map((seat) => {
              const isUnavailable = seat.status === "confirmed" || seat.status === "reserved";
              const isSelected = selectedSeat === seat.seatNumber;

              return (
                <div
                  key={seat.seatNumber}
                  className={`seat 
                    ${isUnavailable ? 'seat-occupied' : 'seat-available'}
                    ${isSelected ? 'seat-selected' : ''}
                    ${seat.status === "reserved" ? 'seat-reserved' : ''}
                  `}
                  onClick={() => !isUnavailable && handleSeatClick(seat.seatNumber)}
                  title={
                    isUnavailable 
                      ? `Seat ${seat.seatNumber} is ${seat.status}` 
                      : `Select seat ${seat.seatNumber}`
                  }
                >
                  {seat.seatNumber}
                </div>
              );
            })}
          </div>
          <br />
          
          <div className="flex gap-8 mb-8">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-sm border-2 border-white/10"></div>
              <span className="text-xs text-secondary font-bold">Available</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-sm bg-primary"></div>
              <span className="text-xs text-secondary font-bold">Selected</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-sm bg-yellow-500/60"></div>
              <span className="text-xs text-secondary font-bold">Reserved</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-sm bg-white/5"></div>
              <span className="text-xs text-secondary font-bold">Booked</span>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-effect frosted-card p-8">
            <h3 className="text-lg font-bold text-white mb-6">Trip Summary</h3>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-sm text-secondary font-medium">Flight</span>
                <span className="text-sm text-white font-bold">SF-102</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-secondary font-medium">Route</span>
                <span className="text-sm text-white font-bold">PAR → NYC</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-secondary font-medium">Seat</span>
                <span className="text-sm text-primary font-black">{selectedSeat || 'Not selected'}</span>
              </div>
              <div className="h-px bg-white/5 my-4"></div>
              <div className="flex justify-between items-end">
                <span className="text-sm text-secondary font-medium">Base Fare</span>
                <span className="text-xl font-black text-white">$450.00</span>
              </div>
            </div>

            <button 
              className="auth-btn w-full mt-8" 
              disabled={!selectedSeat}
              onClick={handleContinue}
            >
              Continue to Payment
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="glass-effect frosted-card p-6 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center text-green-400">
              <Check size={20} />
            </div>
            <div>
              <div className="text-xs font-bold text-white uppercase tracking-wider">Free Cancellation</div>
              <div className="text-[10px] text-secondary mt-0.5">Until 24h before departure</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeatMap;