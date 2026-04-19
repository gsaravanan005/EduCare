import React, { useState, useEffect } from 'react';
import { gatepassService } from '../services/gatepassService';
import { History, Search, Calendar, Filter, CheckCircle, XCircle, Clock, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0 }
};

const PassApprovalHistory = () => {
  const [passes, setPasses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [filterDate, setFilterDate] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await gatepassService.getRequests();
        // Filter out purely pending ones for a 'History' view, 
        // or show all but label clearly. User asked for 'History'.
        const historyData = data.filter(p => p.approval_status !== 'Pending');
        setPasses(historyData);
      } catch (error) {
        console.error('Failed to fetch pass history', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const filteredPasses = passes.filter(pass => {
    const matchesSearch = 
      pass.student_id?.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      pass.passId?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || pass.approval_status === filterStatus;
    
    let matchesDate = true;
    if (filterDate) {
      const approvalDate = new Date(pass.updatedAt).toISOString().split('T')[0];
      matchesDate = approvalDate === filterDate;
    }
    
    return matchesSearch && matchesStatus && matchesDate;
  });

  const stats = {
    total: filteredPasses.length,
    approved: filteredPasses.filter(p => p.approval_status === 'Approved').length,
    rejected: filteredPasses.filter(p => p.approval_status === 'Rejected').length
  };

  return (
    <motion.div 
      className="space-y-6"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 border-b border-white/10 pb-4" variants={itemVariants}>
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center">
            <History className="mr-3 text-blue-400" size={28} /> Pass Approval History
          </h1>
          <p className="text-slate-400 mt-1">Review historical decisions on gate pass requests.</p>
        </div>
        
        <div className="flex flex-wrap gap-3 w-full sm:w-auto">
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="date"
              className="input-field pl-10 h-10 py-1 text-sm bg-white/5 w-40"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
            />
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              className="input-field pl-10 h-10 py-1 text-sm bg-white/5"
              placeholder="Search student or Pass ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </motion.div>

      <motion.div className="grid grid-cols-1 md:grid-cols-3 gap-4" variants={itemVariants}>
        <div className="glass-card p-4 flex items-center justify-between">
           <div>
             <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Total Handled</p>
             <p className="text-2xl font-black text-white">{stats.total}</p>
           </div>
           <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400">
             <Filter size={20} />
           </div>
        </div>
        <div className="glass-card p-4 flex items-center justify-between">
           <div>
             <p className="text-[10px] font-bold text-emerald-500/70 uppercase tracking-widest">Approved</p>
             <p className="text-2xl font-black text-white">{stats.approved}</p>
           </div>
           <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
             <CheckCircle size={20} />
           </div>
        </div>
        <div className="glass-card p-4 flex items-center justify-between">
           <div>
             <p className="text-[10px] font-bold text-rose-500/70 uppercase tracking-widest">Rejected</p>
             <p className="text-2xl font-black text-white">{stats.rejected}</p>
           </div>
           <div className="h-10 w-10 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-400">
             <XCircle size={20} />
           </div>
        </div>
      </motion.div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-white/5 border-b border-white/10 text-slate-300">
              <tr>
                <th className="p-4 text-[11px] font-black uppercase tracking-wider">Student Details</th>
                <th className="p-4 text-[11px] font-black uppercase tracking-wider">Pass Info</th>
                <th className="p-4 text-[11px] font-black uppercase tracking-wider">Action Date</th>
                <th className="p-4 text-[11px] font-black uppercase tracking-wider text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan="4" className="p-12 text-center text-slate-500 italic">Syncing records...</td></tr>
              ) : filteredPasses.length === 0 ? (
                <tr><td colSpan="4" className="p-12 text-center text-slate-500 font-bold uppercase tracking-widest opacity-50 italic">No history found for this selection.</td></tr>
              ) : filteredPasses.map((pass) => (
                <tr key={pass._id} className="border-b border-white/5 hover:bg-white/5 transition-colors group">
                  <td className="p-4">
                    <div className="flex items-center">
                      <div className="h-9 w-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 mr-3 group-hover:border-blue-500/30 transition-colors">
                        <User size={16} />
                      </div>
                      <div>
                        <div className="font-bold text-white text-sm uppercase tracking-tight">{pass.student_id?.name || 'N/A'}</div>
                        <div className="text-[10px] text-slate-500 font-bold uppercase">{pass.student_id?.hostel_block || 'N/A'} • Room {pass.student_id?.room || 'N/A'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="text-xs font-bold text-white uppercase">{pass.type}</div>
                    <div className="text-[10px] text-slate-500 mt-1 line-clamp-1">{pass.reason}</div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center text-xs text-slate-300 font-medium">
                      <Clock size={12} className="mr-2 text-slate-500" />
                      {new Date(pass.updatedAt).toLocaleDateString()}
                      <span className="ml-2 text-[10px] text-slate-500">{new Date(pass.updatedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    </div>
                  </td>
                  <td className="p-4 text-right">
                    <span className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase border shadow-sm ${
                      pass.approval_status === 'Approved' 
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                        : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                    }`}>
                      {pass.approval_status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
};

export default PassApprovalHistory;
