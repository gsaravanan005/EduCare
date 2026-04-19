import React, { useState, useEffect } from 'react';
import { Ticket, Clock, CheckCircle2, XCircle, ChevronRight, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { gatepassService } from '../services/gatepassService';

const GatePassHistory = () => {
  const [passes, setPasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchPasses = async () => {
      try {
        const data = await gatepassService.getRequests();
        setPasses(data);
      } catch (error) {
        console.error('Failed to fetch gate passes', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPasses();
  }, []);

  const filteredPasses = passes.filter(pass => 
    pass.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pass.reason.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (pass.passId || pass._id).toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center">
            <Ticket className="mr-3 text-purple-400" size={28} /> 
            Gate Pass History
          </h1>
          <p className="text-slate-400 mt-1">View and track all your campus leave requests.</p>
        </div>
        <Link to="/gatepass" className="btn-primary flex items-center shadow-lg shadow-primary-500/30">
          Request New Pass
        </Link>
      </div>

      <div className="glass-card p-4 sm:p-6">
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Search by ID, type, or reason..." 
            className="input-field pl-12"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="h-10 w-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : filteredPasses.length === 0 ? (
          <div className="text-center py-20 bg-white/5 rounded-2xl border border-dashed border-white/10">
            <Ticket size={48} className="mx-auto text-slate-500 mb-4 opacity-20" />
            <p className="text-slate-400 font-medium text-lg">No gate pass records found.</p>
            <p className="text-slate-500 text-sm mt-1">Your leave and outage requests will appear here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPasses.map(pass => (
              <div key={pass._id} className="p-5 rounded-2xl border border-white/10 bg-white/5 flex flex-col justify-between hover:shadow-xl hover:bg-white/10 transition-all relative overflow-hidden group">
                {pass.approval_status === 'Approved' && (
                  <div className="absolute -right-10 -top-10 w-32 h-32 bg-green-400 rounded-full opacity-5 group-hover:scale-150 transition-transform duration-500"></div>
                )}
                
                <div className="mb-4 flex justify-between items-start z-10">
                  <div>
                    <h4 className="font-bold text-white text-lg">{pass.type}</h4>
                    <p className="text-xs font-bold text-indigo-400 bg-indigo-500/20 px-2.5 py-1 rounded-md inline-block mt-2 mb-1.5 border border-indigo-500/30 uppercase">
                      ID: {pass.passId || pass._id.substring(18).toUpperCase()}
                    </p>
                    <p className="text-xs text-slate-400 font-medium tracking-wide uppercase mt-1">
                      {new Date(pass.request_time).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase border tracking-widest ${
                    pass.approval_status === 'Approved' ? 'bg-green-500/20 border-green-500/30 text-green-300' :
                    pass.approval_status === 'Rejected' ? 'bg-red-500/20 border-red-500/30 text-red-300' :
                    'bg-amber-500/20 border-amber-500/30 text-amber-300'
                  }`}>
                    {pass.approval_status}
                  </span>
                </div>

                <div className="mb-3 flex items-center space-x-2">
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Parent:</span>
                   <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${pass.parent_approval_status === 'Accepted' ? 'bg-emerald-500/10 text-emerald-400' : pass.parent_approval_status === 'Rejected' ? 'bg-red-500/10 text-red-400' : 'bg-amber-500/10 text-amber-400'}`}>
                      {pass.parent_approval_status || 'Pending'}
                   </span>
                </div>
                
                <div className="mb-4 text-sm text-slate-300 bg-black/20 p-3 rounded-xl border border-white/5 flex-grow z-10">
                  <span className="font-semibold block text-[10px] uppercase tracking-wider text-slate-500 mb-1">Reason:</span>
                  "{pass.reason}"
                </div>
                
                {pass.approval_status === 'Approved' && pass.qr_code && (
                  <div className="mt-2 pt-4 border-t border-white/10 flex flex-col items-center bg-white/5 rounded-xl p-3 z-10">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center">
                      <Ticket size={12} className="mr-1 text-purple-400"/> Digital Pass
                    </p>
                    <img src={pass.qr_code} alt="Gate Pass QR" className="w-24 h-24 rounded-lg shadow-inner border-2 border-white/80 bg-white p-1" />
                    <p className="text-[9px] text-slate-500 mt-2 text-center font-medium">Expires: {new Date(pass.expiry_time).toLocaleString()}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default GatePassHistory;
