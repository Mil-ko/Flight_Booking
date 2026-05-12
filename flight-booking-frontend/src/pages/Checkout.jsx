import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CreditCard, Shield, Lock, ArrowRight, Plane } from 'lucide-react';
import toast from 'react-hot-toast';
import './Booking.css';

const Checkout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);
  const bookingInfo = location.state || { flightId: '102', seat: '4C' };

  const handlePayment = (e) => {
    e.preventDefault();
    setIsProcessing(true);
    
    // Simulate payment
    setTimeout(() => {
      setIsProcessing(false);
      toast.success('Payment successful! Your adventure awaits.');
      navigate('/confirmation', { state: bookingInfo });
    }, 2000);
  };

  return (
    <div className="booking-flow animate-in">
      <div className="mb-8 text-center max-w-lg mx-auto">
        <h1 className="page-title text-3xl">Secure Checkout</h1>
        <p className="page-subtitle text-base">Complete your reservation for flight SF-{bookingInfo.flightId}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-effect frosted-card p-10">
            <h2 className="text-xl font-bold text-white mb-8 flex items-center gap-3">
              <CreditCard className="text-primary" />
              Payment Information
            </h2>
            
            <form className="space-y-6" onSubmit={handlePayment}>
              <div className="form-group">
                <label>Cardholder Name</label>
                <div className="input-icon">
                  <input type="text" placeholder="JOHN DOE" required />
                </div>
              </div>

              <div className="form-group">
                <label>Card Number</label>
                <div className="input-icon">
                  <input type="text" placeholder="•••• •••• •••• ••••" required />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="form-group">
                  <label>Expiry Date</label>
                  <div className="input-icon">
                    <input type="text" placeholder="MM/YY" required />
                  </div>
                </div>
                <div className="form-group">
                  <label>CVV</label>
                  <div className="input-icon">
                    <input type="text" placeholder="•••" required />
                  </div>
                </div>
              </div>

              <div className="bg-white/3 p-6 rounded-2xl border border-white/5 flex items-start gap-4">
                <Shield className="text-primary shrink-0" />
                <div>
                  <div className="text-xs font-bold text-white mb-1">SKYFLOW PROTECTION</div>
                  <p className="text-[11px] text-secondary leading-relaxed">
                    Your booking is protected by SkyFlow's air insurance. Encrypted with 256-bit SSL protocols.
                  </p>
                </div>
              </div>

              <button className="auth-btn w-full h-16" disabled={isProcessing}>
                {isProcessing ? 'Verifying Transaction...' : `Pay $450.00 Now`}
              </button>
            </form>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-effect frosted-card p-8">
            <h3 className="text-lg font-bold text-white mb-6">Reservation Details</h3>
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center text-white">
                  <Plane size={24} />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">Flight SF-{bookingInfo.flightId}</div>
                  <div className="text-xs text-secondary">SkyFlow Airways • First Class</div>
                </div>
              </div>
              
              <div className="space-y-4 pt-4 border-t border-white/5">
                <div className="flex justify-between">
                  <span className="text-sm text-secondary">Seat Selection</span>
                  <span className="text-sm text-white font-bold">{bookingInfo.seat}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-secondary">Taxes & Fees</span>
                  <span className="text-sm text-white font-bold">$28.40</span>
                </div>
                <div className="flex justify-between pt-4 border-t border-white/5">
                  <span className="text-base font-bold text-white">Total Amount</span>
                  <span className="text-xl font-black text-primary">$450.00</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 text-secondary">
            <Lock size={14} />
            <span className="text-[10px] font-bold tracking-widest uppercase">Secure PCI-DSS compliant</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
