import React, { useState, useEffect } from 'react';
import { Ticket, CheckCircle, XCircle } from 'lucide-react';
import { gatepassService } from '../services/gatepassService';

const GatePassApproval = () => {
  const [passes, setPasses] = useState([]);

  const fetchPasses = async () => {
    try {
      const data = await gatepassService.getRequests();
      setPasses(data);
    } catch (error) {
      console.error('Failed to fetch gate passes', error);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchPasses();
  }, []);

  const handleAction = async (id, action) => {
    try {
      const status = action === 'approve' ? 'Approved' : 'Rejected';
      await gatepassService.updateStatus(id, status);
      fetchPasses();
    } catch (error) {
      console.error('Failed to update pass', error);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center">
          <Ticket className="mr-3 text-purple-400" size={28} /> 
          Gate Pass Approvals
        </h1>
        <p className="text-slate-400 mt-1">Review and manage student leave requests.</p>
      </div>

      <div className="space-y-4">
        {passes
          .filter((pass) => pass.approval_status === 'Pending')
          .map((pass) => (
            <div key={pass._id} className="glass-card p-6 flex flex-col lg:flex-row justify-between gap-6 transition-all hover:shadow-lg">
              <div className="flex-1 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center space-x-3 mb-1">
                      <h3 className="text-lg font-bold text-white">{pass.student_id?.name || 'Student'}</h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-300 text-xs font-semibold">{pass.student_id?.room || 'Any Room'}</span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-700">
                        {pass.approval_status}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-purple-400">{pass.type}</p>
                    <div className="mt-2 flex items-center space-x-2">
                      <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Parent Status:</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${pass.parent_approval_status === 'Accepted' ? 'bg-emerald-500/10 text-emerald-400' : pass.parent_approval_status === 'Rejected' ? 'bg-red-500/10 text-red-400' : 'bg-amber-500/10 text-amber-400'}`}>
                        {pass.parent_approval_status}
                      </span>
                    </div>
                  </div>
                  <div className="text-right bg-indigo-500/20 px-3 py-1.5 rounded-xl border border-indigo-500/30 shadow-sm">
                    <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider mb-0.5">Pass ID</p>
                    <p className="text-sm font-black text-indigo-700 tracking-wide">{pass.passId || pass._id.substring(18).toUpperCase()}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white/5 p-4 rounded-xl border border-white/10">
                  <div>
                    <p className="text-xs text-slate-400 font-medium mb-1 uppercase tracking-wider">Out Date & Time</p>
                    <p className="text-sm font-semibold text-slate-200">{new Date(pass.request_time).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 font-medium mb-1 uppercase tracking-wider">In Date & Time</p>
                    <p className="text-sm font-semibold text-slate-200">{new Date(pass.expiry_time).toLocaleString()}</p>
                  </div>
                </div>
                
                <div>
                  <p className="text-xs text-slate-400 font-medium mb-1 uppercase tracking-wider">Reason</p>
                  <p className="text-sm text-slate-200">{pass.reason}</p>
                </div>
              </div>
              
              <div className="flex lg:flex-col justify-end gap-3 lg:w-40 border-t lg:border-t-0 lg:border-l border-white/10 pt-4 lg:pt-0 lg:pl-6">
                <button 
                  onClick={() => handleAction(pass._id, 'approve')}
                  className="flex-1 flex items-center justify-center py-2.5 px-4 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 hover:shadow-md border border-emerald-200 rounded-xl transition-all font-semibold"
                >
                  <CheckCircle size={18} className="mr-2" /> Approve
                </button>
                <button 
                  onClick={() => handleAction(pass._id, 'reject')}
                  className="flex-1 flex items-center justify-center py-2.5 px-4 bg-red-50 text-red-700 hover:bg-red-100 hover:shadow-md border border-red-200 rounded-xl transition-all font-semibold"
                >
                  <XCircle size={18} className="mr-2" /> Reject
                </button>
              </div>
            </div>
          ))}
        
        {passes.filter(p => p.approval_status === 'Pending').length === 0 && (
          <div className="text-center p-12 glass-card">
            <p className="text-slate-400 font-medium">No pending gate pass requests.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default GatePassApproval;
