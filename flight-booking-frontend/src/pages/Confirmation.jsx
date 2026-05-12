import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle, Plane, Calendar, MapPin, ArrowRight, Download, Share2 } from 'lucide-react';
import './Booking.css';

const Confirmation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const booking = location.state || { flightId: '102', seat: '4C' };

  return (
    <div className="booking-flow animate-in flex flex-col items-center">
      <div className="text-center mb-12">
        <div className="w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center text-green-400 mx-auto mb-6 scale-animate">
          <CheckCircle size={56} />
        </div>
        <h1 className="text-4xl font-black text-white mb-3">Booking Confirmed!</h1>
        <p className="text-secondary text-lg">Your itinerary has been sent to your email.</p>
        <div className="mt-4 text-xs font-bold text-primary tracking-widest uppercase">Booking Ref: #SF-{Math.random().toString(36).substring(7).toUpperCase()}</div>
      </div>

      <div className="w-full max-w-2xl glass-effect frosted-card p-0 overflow-hidden relative">
        <div className="bg-primary p-8 flex justify-between items-center text-white">
          <div className="flex items-center gap-3">
            <Plane />
            <span className="font-black tracking-tighter text-2xl">SkyFlow</span>
          </div>
          <div className="text-right">
            <div className="text-[10px] font-black opacity-60 uppercase tracking-widest">Boarding Pass</div>
            <div className="font-bold">First Class</div>
          </div>
        </div>

        <div className="p-10 space-y-10">
          <div className="grid grid-cols-2 gap-10">
            <div>
              <div className="text-[10px] font-bold text-secondary uppercase tracking-widest mb-1">Departure</div>
              <div className="text-2xl font-black text-white">PARIS</div>
              <div className="text-xs text-secondary mt-1">Oct 24, 2023 • 10:30 AM</div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-bold text-secondary uppercase tracking-widest mb-1">Arrival</div>
              <div className="text-2xl font-black text-white">NEW YORK</div>
              <div className="text-xs text-secondary mt-1">Oct 24, 2023 • 01:45 PM</div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6 pt-10 border-t border-white/5">
            <div>
              <div className="text-[10px] font-bold text-secondary uppercase tracking-widest mb-1">Flight</div>
              <div className="text-lg font-bold text-white">SF-{booking.flightId}</div>
            </div>
            <div className="text-center">
              <div className="text-[10px] font-bold text-secondary uppercase tracking-widest mb-1">Gate</div>
              <div className="text-lg font-bold text-white">B24</div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-bold text-secondary uppercase tracking-widest mb-1">Seat</div>
              <div className="text-lg font-bold text-primary">{booking.seat}</div>
            </div>
          </div>
        </div>

        <div className="bg-white/3 border-t border-dashed border-white/10 p-6 flex justify-around">
          <div className="h-10 w-full max-w-[200px] bg-white opacity-10 rounded-sm"></div>
          <div className="h-10 w-24 bg-white opacity-5 rounded-sm"></div>
        </div>
      </div>

      <div className="flex gap-4 mt-12">
        <button className="px-8 py-4 bg-white/5 border border-white/10 rounded-2xl text-white font-bold flex items-center gap-2 hover:bg-white/10 transition-all">
          <Download size={18} />
          Download PDF
        </button>
        <button className="px-8 py-4 bg-white/5 border border-white/10 rounded-2xl text-white font-bold flex items-center gap-2 hover:bg-white/10 transition-all">
          <Share2 size={18} />
          Share Ticket
        </button>
        <button className="px-8 py-4 bg-primary rounded-2xl text-white font-black flex items-center gap-3 hover:translate-y-[-2px] transition-all shadow-lg" onClick={() => navigate('/')}>
          Go to Dashboard
          <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
};

export default Confirmation;
