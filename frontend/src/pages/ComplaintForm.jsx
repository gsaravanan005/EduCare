import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { AlertTriangle, Send } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { complaintService } from '../services/complaintService';

const ComplaintForm = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    category: '',
    location: '',
    description: '',
  });
  const [attachment, setAttachment] = useState(null);

  const categories = user?.role === 'hostelstudent' 
    ? ['Water', 'Electricity', 'Food', 'Cleaning', 'Internet', 'Room Issues']
    : ['Classroom', 'Transport', 'Infrastructure', 'Internet', 'Cafeteria'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const submitData = new FormData();
      submitData.append('category', formData.category);
      submitData.append('location', formData.location);
      submitData.append('description', formData.description);
      submitData.append('student_type', user?.student_type || (user?.role === 'hostelstudent' ? 'hostel' : 'day_scholar'));
      submitData.append('priority', 'Medium'); // Default priority
      
      if (attachment) {
        submitData.append('attachment', attachment);
      }

      await complaintService.createComplaint(submitData);
      navigate('/history');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit complaint');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center">
          <AlertTriangle className="mr-3 text-purple-400" size={28} /> 
          Report an Issue
        </h1>
        <p className="text-slate-400 mt-1">Submit a new complaint to the maintenance team.</p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm font-medium">
          {error}
        </div>
      )}

      <div className="glass-card p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-1">
            <label className="block text-sm font-semibold text-slate-200">Issue Category</label>
            <select 
              required
              className="input-field"
              value={formData.category}
              onChange={(e) => setFormData({...formData, category: e.target.value})}
            >
              <option value="" disabled>Select a category</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-semibold text-slate-200">Location</label>
            <input 
              type="text" 
              required
              placeholder={user?.role === 'hostelstudent' ? "e.g., Room 204, Block B" : "e.g., specific classroom or area"}
              className="input-field"
              value={formData.location}
              onChange={(e) => setFormData({...formData, location: e.target.value})}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-semibold text-slate-200">Description</label>
            <textarea 
              required
              rows="4"
              placeholder="Please provide details about the issue..."
              className="input-field resize-none"
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
            ></textarea>
          </div>

          {/* Photo attach UI */}
          <div className="space-y-1">
            <label className="block text-sm font-semibold text-slate-200">Attach Photo (Optional)</label>
            <div className="relative border-2 border-dashed border-white/10 rounded-xl p-6 text-center hover:bg-white/5 hover:border-primary-400 transition-colors cursor-pointer block">
              <input 
                type="file" 
                accept="image/*"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    setAttachment(e.target.files[0]);
                  }
                }}
              />
              <p className="text-slate-400 text-sm">
                {attachment ? attachment.name : "Click to upload or drag & drop files here."}
              </p>
            </div>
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
                <span>Submit Complaint</span>
                <Send size={18} />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ComplaintForm;
