import React, { useState, useEffect } from 'react';
import DashboardCard from '../components/DashboardCard';
import { Users, Ticket, CheckCircle, XCircle, Clock } from 'lucide-react';
import { gatepassService } from '../services/gatepassService';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 10 },
  visible: { opacity: 1, scale: 1, y: 0 }
};

const ParentDashboard = () => {
  const { user } = useAuth();
  const [passes, setPasses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPasses = async () => {
      try {
        const data = await gatepassService.getRequests();
        setPasses(data);
      } catch (error) {
        console.error('Failed to fetch child passes', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPasses();
  }, []);

  const handleAction = async (id, action) => {
    try {
      const status = action === 'approve' ? 'Approved' : 'Rejected';
      await gatepassService.updateStatus(id, status);
      const data = await gatepassService.getRequests();
      setPasses(data);
    } catch (error) {
      console.error('Failed to update pass', error);
    }
  };

  const pendingCount = passes.filter(p => p.parent_approval_status === 'Pending').length;

  return (
    <motion.div 
      className="space-y-6"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.div className="flex justify-between items-end" variants={itemVariants}>
        <div>
          <h1 className="text-2xl font-bold text-white uppercase tracking-tight">Parent Dashboard</h1>
          <p className="text-slate-400 mt-1">Monitor and authorize your child's gate passes</p>
        </div>
      </motion.div>

      <motion.div 
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        variants={containerVariants}
      >
        <DashboardCard title="Child's Active Passes" value={passes.filter(p => p.approval_status === 'Approved').length} icon={CheckCircle} colorClass="bg-gradient-to-br from-emerald-400 to-green-500 shadow-lg shadow-green-500/20" />
        <DashboardCard title="Pending Your Action" value={pendingCount} icon={Clock} colorClass="bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-orange-500/20" />
        <DashboardCard title="Total Requests" value={passes.length} icon={Ticket} colorClass="bg-gradient-to-br from-purple-400 to-fuchsia-500 shadow-lg shadow-purple-500/20" />
      </motion.div>

      <motion.div className="glass-card p-6 mt-8" variants={itemVariants}>
        <h2 className="text-lg font-bold text-white mb-6">Recent Gate Pass Requests</h2>
        
        {loading ? (
          <p className="text-slate-400 text-center py-10">Loading requests...</p>
        ) : passes.length === 0 ? (
          <p className="text-slate-400 text-center py-10 italic">No gate pass requests found for your child.</p>
        ) : (
          <motion.div className="space-y-4" variants={containerVariants}>
            {passes.map(pass => (
              <motion.div 
                key={pass._id} 
                className="p-4 rounded-2xl border border-white/10 bg-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                variants={itemVariants}
                whileHover={{ scale: 1.01, backgroundColor: 'rgba(255,255,255,0.05)' }}
              >
                <div>
                  <div className="flex items-center space-x-2">
                    <h4 className="font-bold text-white uppercase tracking-tight">{pass.student_id?.name || 'Child'}</h4>
                    <span className="text-[10px] font-black bg-purple-500 text-white px-2 py-0.5 rounded-full uppercase">{pass.type}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 font-medium italic">Reason: {pass.reason}</p>
                  <p className="text-[10px] text-slate-500 mt-1 font-bold">Requested: {new Date(pass.request_time).toLocaleString()}</p>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="text-right mr-4 hidden sm:block">
                    <p className="text-[9px] font-black text-slate-500 uppercase">Warden Status</p>
                    <p className={`text-xs font-black uppercase ${pass.approval_status === 'Approved' ? 'text-emerald-400' : pass.approval_status === 'Rejected' ? 'text-rose-400' : 'text-amber-400'}`}>
                      {pass.approval_status}
                    </p>
                  </div>

                  {pass.parent_approval_status === 'Pending' ? (
                    <div className="flex gap-2">
                      <motion.button 
                        onClick={() => handleAction(pass._id, 'approve')}
                        className="flex items-center space-x-2 px-4 py-2 bg-emerald-500 text-white hover:bg-emerald-600 rounded-xl transition-all text-xs font-black uppercase shadow-lg shadow-emerald-500/20"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <CheckCircle size={16} />
                        <span>Accept</span>
                      </motion.button>
                      <motion.button 
                        onClick={() => handleAction(pass._id, 'reject')}
                        className="flex items-center space-x-2 px-4 py-2 bg-rose-500 text-white hover:bg-rose-600 rounded-xl transition-all text-xs font-black uppercase shadow-lg shadow-rose-500/20"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <XCircle size={16} />
                        <span>Reject</span>
                      </motion.button>
                    </div>
                  ) : (
                    <span className={`px-4 py-2 rounded-xl text-xs font-black uppercase shadow-inner ${pass.parent_approval_status === 'Accepted' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>
                      {pass.parent_approval_status === 'Accepted' ? 'Parent Accepted' : 'Parent Rejected'}
                    </span>
                  )}
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default ParentDashboard;
