import React, { useState } from 'react';
import { Ticket, Send } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { gatepassService } from '../services/gatepassService';

const GatePassRequest = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    type: 'Weekend Event',
    outDate: '',
    inDate: '',
    reason: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      await gatepassService.requestPass({
        type: formData.type,
        reason: formData.reason,
        request_time: new Date(formData.outDate).toISOString(),
        expiry_time: new Date(formData.inDate).toISOString()
      });
      navigate('/hostel-dashboard'); // Back to dashboard
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit gate pass request');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center">
          <Ticket className="mr-3 text-purple-400" size={28} /> 
          Request Gate Pass
        </h1>
        <p className="text-slate-400 mt-1">Submit a leave or outage request for warden approval.</p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm font-medium">
          {error}
        </div>
      )}

      <div className="glass-card p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div className="space-y-1">
            <label className="block text-sm font-semibold text-slate-200">Pass Type</label>
            <select 
              required
              className="input-field"
              value={formData.type}
              onChange={(e) => setFormData({...formData, type: e.target.value})}
            >
              <option>Weekend Event</option>
              <option>Home Town Visit</option>
              <option>Medical Emergency</option>
              <option>Local Outing</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1">
              <label className="block text-sm font-semibold text-slate-200">Out Date & Time</label>
              <input 
                type="datetime-local" 
                required
                className="input-field"
                value={formData.outDate}
                onChange={(e) => setFormData({...formData, outDate: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-sm font-semibold text-slate-200">In Date & Time</label>
              <input 
                type="datetime-local" 
                required
                className="input-field"
                value={formData.inDate}
                onChange={(e) => setFormData({...formData, inDate: e.target.value})}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-semibold text-slate-200">Reason / Details</label>
            <textarea 
              required
              rows="3"
              placeholder="State your clear reason for the gate pass..."
              className="input-field resize-none"
              value={formData.reason}
              onChange={(e) => setFormData({...formData, reason: e.target.value})}
            ></textarea>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full flex justify-center items-center space-x-2 btn-primary py-3"
          >
            {loading ? (
              <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <span>Submit Request</span>
                <Send size={18} />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default GatePassRequest;
