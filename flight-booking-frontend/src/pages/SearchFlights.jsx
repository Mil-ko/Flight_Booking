import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plane, MapPin, Calendar, Users, Search, ArrowRight, Filter } from 'lucide-react';
import './Booking.css';
import axios from 'axios'
import { API_BASE_URL, LOCAL_STORAGE_KEYS } from "../constants";
import { useEffect } from 'react';

const SearchFlights = () => {
  const navigate = useNavigate();
  const [searching, setSearching] = useState(false);
  const [search, setSearch]= useState([])
  const [origin, setOrigin]=useState()
  const [destination, setDestination]=useState()
  const [date, setDate]=useState()


  const mockFlights = [
    { id: '1', airline: 'SkyFlow Airways', flightNo: 'SF-102', from: 'CDG', to: 'JFK', departure: '10:30 AM', arrival: '01:45 PM', duration: '7h 15m', price: 450 },
    { id: '2', airline: 'SkyFlow Airways', flightNo: 'SF-442', from: 'CDG', to: 'JFK', departure: '02:15 PM', arrival: '05:30 PM', duration: '7h 15m', price: 520 },
    { id: '3', airline: 'SkyFlow Airways', flightNo: 'SF-089', from: 'CDG', to: 'JFK', departure: '08:00 PM', arrival: '11:15 PM', duration: '7h 15m', price: 380 },
  ];




  const handleSearch = (e) => {
    e.preventDefault();
    
  const token = localStorage.getItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN); // or whatever key you used

  axios.get(`${API_BASE_URL}/flights/search`, {
    params: {
      origin,
      destination,
      date
    },
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
  .then((res) => {
    setSearch(res.data.flights);
    console.log(search,'heyyysearchh')
  })
  .catch((err) => {
    console.log(err.response?.data || err.message);
  });

   
  };

  const handleSelect = (flightId) => {
    navigate(`/seat-map/${flightId}`);
  };

  return (
    <div className="booking-flow animate-in">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="page-title">Find Your Next Flight</h1>
          <p className="page-subtitle">Search through hundreds of routes worldwide</p>
        </div>
      </div>

      <div className="search-section glass-effect frosted-card">
        <form className="search-form" onSubmit={handleSearch}>
          <div className="search-input-group">
            <label>Origin</label>
            <div className="relative">
              <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary" size={18} />
              <input type="text" className="search-input pl-12" placeholder="Origin City"  onChange={(e) => setOrigin(e.target.value)}/>
            </div>
          </div>
          
          <div className="search-input-group">
            <label>Destination</label>
            <div className="relative">
              <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary" size={18} />
              <input type="text" className="search-input pl-12" placeholder="Destination"  onChange={(e) => setDestination(e.target.value)}/>
            </div>
          </div>

          <div className="search-input-group">
            <label>Departure Date</label>
            <div className="relative">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary" size={18} />
              <input type="date" className="search-input pl-12" placeholder="Select Date" defaultValue="Oct 24, 2023"  onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>

          <button className="search-submit" type="submit">
            <Search size={20} />
            {searching ? 'Searching...' : 'Explore Flights'}
          </button>
        </form>
      </div>

      <div className="section-header">
        <h2 className="flex items-center gap-2">
          Available Flights
          <span className="text-xs bg-white/10 px-2 py-1 rounded-md text-secondary ml-2">{search.length} results</span>
        </h2>
        <button className="view-all flex items-center gap-2">
          <Filter size={14} />
          Filter Results
        </button>
      </div>

      <div className="flight-results">
        {search.map((flight) => {
          const departure = new Date(flight.departureTime);
          const arrival = new Date(flight.arrivalTime);
          const duration = flight.duration || `${Math.max(0, arrival.getHours() - departure.getHours())}h ${Math.abs(arrival.getMinutes() - departure.getMinutes())}m`;

          return (
            <div key={flight.flightId} className="flight-card glass-effect frosted-card">
              <div className="airline-info">
                <div className="airline-logo"><Plane size={24} /></div>
                <div>
                  <div className="font-bold text-white">{flight.flightNumber}</div>
                  {flight.airline && <div className="text-xs text-white">{flight.airline}</div>}
                  <div className="text-xs text-secondary">{flight.origin} → {flight.destination}</div>
                  {flight.aircraft && <div className="text-[10px] text-secondary">{flight.aircraft}</div>}
                </div>
              </div>

              <div className="time-route">
                <div className="time-point">
                  <span className="time">{flight.origin}</span>
                  <span className="code">{flight.destination}</span>
                </div>
                <div className="flight-line">
                  <span className="duration">{duration}</span>
                  <div className="line"></div>
                  <span className="text-[10px] text-secondary font-bold">NON-STOP</span>
                </div>
                <div className="time-point">
                  <span className="time">
                    {departure.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </span>
                  <span className="code">{flight.origin}</span>
                  <span className="time">
                    {arrival.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </span>
                  <span className="code">{flight.destination}</span>
                </div>
              </div>

              <div className="price-select">
                <div>
                  <div className="price">${flight.price}</div>
                  {flight.availableSeats != null && <div className="text-xs text-secondary">Seats available: {flight.availableSeats}</div>}
                </div>
                <button className="select-btn" onClick={() => handleSelect(flight.flightId)}>
                  Select Flight
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SearchFlights;
