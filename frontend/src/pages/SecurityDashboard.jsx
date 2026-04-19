import React, { useState, useEffect } from 'react';
import { History, ShieldCheck, Users, AlertTriangle, Megaphone, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { noticeService } from '../services/noticeService';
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
  hidden: { opacity: 0, scale: 0.95, y: 15 },
  visible: { opacity: 1, scale: 1, y: 0 }
};

const SecurityDashboard = () => {
  const [recentLogs] = useState([
    { id: 1, name: 'John Doe', type: 'Entry', time: '10:45 AM', status: 'Valid', passId: 'GP-A7B8C9' },
    { id: 2, name: 'Jane Smith', type: 'Exit', time: '09:30 AM', status: 'Valid', passId: 'GP-X1Y2Z3' },
    { id: 3, name: 'Mike Ross', type: 'Entry', time: '08:15 AM', status: 'Expired', passId: 'GP-M4N5O6' },
    { id: 4, name: 'Sarah Connor', type: 'Exit', time: '07:20 AM', status: 'Valid', passId: 'GP-P7Q8R9' },
  ]);

  const [notices, setNotices] = useState([]);
  const [isNoticesLoading, setIsNoticesLoading] = useState(true);

  useEffect(() => {
    const fetchNotices = async () => {
      try {
        const data = await noticeService.getActiveNotices();
        setNotices(data);
      } catch (err) {
        console.error('Failed to load notices', err);
      } finally {
        setIsNoticesLoading(false);
      }
    };
    fetchNotices();
  }, []);

  return (
    <motion.div 
      className="space-y-6"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-bold text-white uppercase tracking-tight flex items-center">
           <ShieldCheck className="mr-3 text-blue-400" size={28} /> Security Command Center
        </h1>
        <p className="text-slate-400 mt-1">Real-time campus surveillance and access analytics.</p>
      </motion.div>

      <motion.div 
        className="grid grid-cols-1 lg:grid-cols-4 gap-6"
        variants={containerVariants}
      >
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div 
            className="glass-card p-8 flex flex-col justify-center bg-gradient-to-br from-blue-600/20 to-transparent border-t-4 border-t-blue-500 shadow-[0_10px_30px_rgba(59,130,246,0.1)]"
            variants={itemVariants}
            whileHover={{ scale: 1.02 }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-blue-400 font-black uppercase tracking-widest text-[10px]">Verified Scans</h3>
              <ShieldCheck size={24} className="text-blue-400 opacity-50" />
            </div>
            <p className="text-5xl font-black text-white mt-4 italic">142</p>
          </motion.div>
          
          <motion.div 
            className="glass-card p-8 flex flex-col justify-center bg-gradient-to-br from-purple-600/20 to-transparent border-t-4 border-t-purple-500 shadow-[0_10px_30px_rgba(168,85,247,0.1)]"
            variants={itemVariants}
            whileHover={{ scale: 1.02 }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-purple-400 font-black uppercase tracking-widest text-[10px]">Active Off-Campus</h3>
              <Users size={24} className="text-purple-400 opacity-50" />
            </div>
            <p className="text-5xl font-black text-white mt-4 italic">87</p>
          </motion.div>

          <motion.div 
            className="glass-card p-8 flex flex-col justify-center bg-gradient-to-br from-rose-600/20 to-transparent border-t-4 border-t-rose-500 shadow-[0_10px_30px_rgba(244,63,94,0.1)]"
            variants={itemVariants}
            whileHover={{ scale: 1.02 }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-rose-400 font-black uppercase tracking-widest text-[10px]">Violations</h3>
              <AlertTriangle size={24} className="text-rose-400 opacity-50" />
            </div>
            <p className="text-5xl font-black text-white mt-4 italic text-rose-500">3</p>
          </motion.div>
        </div>

        <motion.div className="glass-card p-6 border-t-[3px] border-t-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.05)]" variants={itemVariants}>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-sm font-black text-white uppercase tracking-widest flex items-center">
              <Megaphone size={16} className="mr-2 text-amber-500" /> Notifications
            </h2>
            <Link to="/notices" className="text-[10px] font-black text-amber-500 uppercase">Vault</Link>
          </div>
          <div className="space-y-3">
            {isNoticesLoading ? (
               <div className="h-20 bg-white/5 rounded-xl animate-pulse" />
            ) : notices.length === 0 ? (
              <p className="text-[10px] text-slate-500 italic text-center py-4">Secure communication link idle.</p>
            ) : (
              notices.slice(0, 3).map(notice => (
                <motion.div key={notice._id} className="p-3 rounded-xl bg-white/5 border border-white/10" whileHover={{ scale: 1.02, backgroundColor: 'rgba(245,158,11,0.05)' }}>
                  <h4 className="text-[11px] font-black text-amber-400 uppercase tracking-tight line-clamp-1">{notice.title}</h4>
                  <p className="text-[10px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">{notice.content}</p>
                </motion.div>
              ))
            )}
          </div>
        </motion.div>
      </motion.div>

      <motion.div className="glass-card p-8 shadow-[0_20px_50px_rgba(0,0,0,0.4)]" variants={itemVariants}>
        <div className="flex justify-between items-center mb-8 border-b border-white/10 pb-6">
          <h2 className="text-lg font-black text-white uppercase tracking-tight flex items-center">
            <History size={20} className="mr-3 text-blue-400" /> Surveillance Feed Activity
          </h2>
          <button className="text-[10px] font-black text-slate-500 uppercase border border-white/10 px-4 py-2 rounded-xl hover:bg-white/5 transition-colors tracking-widest">Download Logs</button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-slate-500 text-[10px] font-black uppercase tracking-widest border-b border-white/5">
                <th className="pb-4 px-4 text-center">Protocol</th>
                <th className="pb-4 px-4">Subject Identifier</th>
                <th className="pb-4 px-4">Clearance ID</th>
                <th className="pb-4 px-4">Timestamp</th>
                <th className="pb-4 px-4 text-right">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {recentLogs.map(log => (
                <motion.tr key={log.id} className="hover:bg-white/5 transition-colors group" whileHover={{ x: 5 }}>
                  <td className="py-5 px-4 text-center">
                    <span className={`px-2 py-1 rounded text-[9px] font-black uppercase ${log.type === 'Entry' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-purple-500/10 text-purple-400'}`}>{log.type}</span>
                  </td>
                  <td className="py-5 px-4 font-bold text-white text-sm uppercase tracking-tight">{log.name}</td>
                  <td className="py-5 px-4">
                     <span className="text-[10px] font-black font-mono text-slate-400 opacity-60 bg-black/40 px-2 py-1 rounded border border-white/5">{log.passId}</span>
                  </td>
                  <td className="py-5 px-4 text-slate-500 text-xs font-bold tracking-widest">{log.time}</td>
                  <td className="py-5 px-4 text-right">
                    <span className={`px-4 py-1.5 text-[9px] font-black uppercase rounded-lg ${
                      log.status === 'Valid' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]' : 
                      'bg-rose-500/10 text-rose-400 border border-rose-500/20 shadow-[0_0_15px_rgba(244,63,94,0.1)]'
                    }`}>
                      {log.status === 'Valid' ? 'Authenticated' : 'Breach/Expired'}
                    </span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default SecurityDashboard;
