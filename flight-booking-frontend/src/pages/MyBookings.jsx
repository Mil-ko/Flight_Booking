import React, { useState } from 'react';
import { Plane, Calendar, MapPin, ArrowRight, MoreVertical, Ticket, ChevronRight, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import './MyBookings.css';

const MyBookings = () => {
  const [filter, setFilter] = useState('all');
  
  const bookings = [
    { id: '1', flightNo: 'SF-102', from: 'CDG', fromName: 'Paris', to: 'JFK', toName: 'New York', date: 'Oct 24, 2023', time: '10:30 AM', seat: '4C', status: 'confirmed', price: 450 },
    { id: '2', flightNo: 'SF-442', from: 'LHR', fromName: 'London', to: 'CDG', toName: 'Paris', date: 'Nov 12, 2023', time: '02:15 PM', seat: '12A', status: 'pending', price: 120 },
    { id: '3', flightNo: 'SF-089', from: 'BER', fromName: 'Berlin', to: 'FCO', toName: 'Rome', date: 'Sep 15, 2023', time: '08:00 PM', seat: '22F', status: 'canceled', price: 95 },
    { id: '4', flightNo: 'SF-211', from: 'DXB', fromName: 'Dubai', to: 'HND', toName: 'Tokyo', date: 'Dec 05, 2023', time: '11:45 PM', seat: '8D', status: 'confirmed', price: 820 },
  ];

  const filteredBookings = filter === 'all' 
    ? bookings 
    : bookings.filter(b => b.status === filter);

  return (
    <div className="bookings-page">
      <div className="bookings-header">
        <h1 className="text-4xl font-black text-white mb-2">My Journeys</h1>
        <p className="text-secondary font-medium">Manage your flight reservations and travel history</p>
      </div>

      <div className="bookings-filters">
        <button 
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All Flights
        </button>
        <button 
          className={`filter-btn ${filter === 'confirmed' ? 'active' : ''}`}
          onClick={() => setFilter('confirmed')}
        >
          Confirmed
        </button>
        <button 
          className={`filter-btn ${filter === 'pending' ? 'active' : ''}`}
          onClick={() => setFilter('pending')}
        >
          Pending
        </button>
        <button 
          className={`filter-btn ${filter === 'canceled' ? 'active' : ''}`}
          onClick={() => setFilter('canceled')}
        >
          Canceled
        </button>
      </div>

      <motion.div 
        layout
        className="bookings-grid"
      >
        <AnimatePresence mode="popLayout">
          {filteredBookings.map((booking) => (
            <motion.div
              layout
              key={booking.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
              className="booking-card"
            >
              <div className="card-accent" />
              
              <div className="booking-top">
                <div className="flight-header">
                  <div className="flight-number">{booking.flightNo}</div>
                  <div className={`status-indicator ${booking.status}`}>
                    <div className="w-1.5 h-1.5 rounded-full bg-current" />
                    {booking.status}
                  </div>
                </div>

                <div className="route-display">
                  <div className="airport">
                    <span className="code">{booking.from}</span>
                    <span className="city">{booking.fromName}</span>
                  </div>
                  
                  <div className="flight-path">
                    <Plane size={18} className="rotate-90 text-primary" />
                    <div className="path-line" />
                  </div>

                  <div className="airport text-right">
                    <span className="code">{booking.to}</span>
                    <span className="city">{booking.toName}</span>
                  </div>
                </div>
              </div>

              <div className="booking-bottom">
                <div className="info-item">
                  <span className="info-label">Date</span>
                  <span className="info-value">{booking.date}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Time</span>
                  <span className="info-value">{booking.time}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Seat</span>
                  <span className="info-value">{booking.seat}</span>
                </div>
              </div>

              <div className="booking-actions">
                <div className="price-tag">${booking.price}</div>
                <button className="details-link group">
                  VIEW DETAILS
                  <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {filteredBookings.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 opacity-40">
          <Plane size={64} className="mb-4" />
          <p className="font-bold text-xl uppercase tracking-widest">No flights found</p>
        </div>
      )}
    </div>
  );
};

export default MyBookings;
