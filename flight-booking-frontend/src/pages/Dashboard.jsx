import React,{useState,useEffect}from 'react';
import { useAuth } from '../context/AuthContext';
import { Plane, Calendar, CreditCard, MapPin, Search, ArrowRight, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';
import toast from "react-hot-toast";
import axios from'axios'
import { API_BASE_URL } from '../constants';


const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [flights, setFlights] = useState([]);
  const [bookings, setbookings] = useState([]);



useEffect(() => {
  const token = localStorage.getItem("skyway_token");


  axios
    .get(`${API_BASE_URL}/admin/flights`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
    .then((res) => {
      console.log("FLIGHTS:", res.data.flights);

      setFlights(res.data.flights);
    })
    .catch((err) => {
      console.log(err.response?.data || err.message);
    });
}, []);


  useEffect(() => {
  const token = localStorage.getItem("skyway_token");
  axios.get(`${API_BASE_URL}/admin/bookings`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
    .then((res) => {
      console.log("bookings:", res.data.bookings);

      setbookings(res.data.bookings);
    })
    .catch((err) => {
      console.log(err.response?.data || err.message);
    });
}, []);

console.log("heyyyyyyyy", flights.length);
  const stats = [
    { label: 'Upcoming Flights', value:flights.length, icon: Plane, color: 'var(--primary)' },
    { label: 'Total Bookings', value: bookings.length, icon: Calendar, color: '#10b981' },
    { label: 'Cloud Points', value: '4,250', icon: TrendingUp, color: '#f59e0b' },
  ];

  const recentBookings = [
    { id: '1', flightNo: 'SF-102', from: 'London', to: 'Paris', date: 'Oct 15, 2023', status: 'confirmed' },
    { id: '2', flightNo: 'SF-442', from: 'New York', to: 'Tokyo', date: 'Nov 02, 2023', status: 'pending' },
    { id: '3', flightNo: 'SF-089', from: 'Berlin', to: 'Rome', date: 'Sep 28, 2023', status: 'confirmed' },
  ];

  return (
    <div className="dashboard-content animate-in">
      <div className="welcome-section">
        <h1 className="page-title">Bonjour, {user?.name?.split(' ')[0]}!</h1>
        <p className="page-subtitle">Where would you like to fly today?</p>
      </div>

      <div className="dashboard-grid">
        {stats.map((stat, i) => (
          <div key={i} className="stat-card glass-effect frosted-card">
            <div className="stat-header">
              <div className="stat-icon" style={{ color: stat.color }}>
                <stat.icon size={24} />
              </div>
              <span className="stat-label">{stat.label}</span>
            </div>
            <div className="stat-value">{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="quick-actions">
        <div className="action-card glass-effect frosted-card" onClick={() => navigate('/search')}>
          <div className="action-icon">
            <Search size={28} />
          </div>
          <div className="action-details">
            <h3>Book a New Flight</h3>
            <p>Explore over 500+ global destinations</p>
          </div>
          <ArrowRight className="ml-auto opacity-40" />
        </div>
        
        <div className="action-card glass-effect frosted-card" onClick={() => navigate('/bookings')}>
          <div className="action-icon" style={{ background: '#10b981' }}>
            <Calendar size={28} />
          </div>
          <div className="action-details">
            <h3>Manage Bookings</h3>
            <p>View, change or cancel your trips</p>
          </div>
          <ArrowRight className="ml-auto opacity-40" />
        </div>
      </div>

      <div className="recent-bookings glass-effect frosted-card">
        <div className="section-header">
          <h2>Recent Activity</h2>
          <button className="view-all" onClick={() => navigate('/bookings')}>View All Activity</button>
        </div>
        
        <div className="booking-list">
          {recentBookings.map((booking) => (
            <div key={booking.id} className="booking-item">
              <div className="flight-info">
                <div className="flight-code">{booking.flightNo}</div>
                <div className="route">
                  <span>{booking.from}</span>
                  <ArrowRight size={14} className="opacity-40" />
                  <span>{booking.to}</span>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <span className="text-sm opacity-60 font-medium">{booking.date}</span>
                <span className={`status-badge status-${booking.status}`}>
                  {booking.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
