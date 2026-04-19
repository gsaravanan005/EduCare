import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import DashboardCard from '../components/DashboardCard';
import { FileText, Ticket, AlertTriangle, Clock, CheckCircle2, ChevronRight, Megaphone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { complaintService } from '../services/complaintService';
import { gatepassService } from '../services/gatepassService';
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
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

const HostelStudentDashboard = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [passes, setPasses] = useState([]);
  const [notices, setNotices] = useState([]);
  const [isNoticesLoading, setIsNoticesLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const compData = await complaintService.getComplaints();
        setComplaints(compData);
        const passData = await gatepassService.getRequests();
        setPasses(passData);
        const noticeData = await noticeService.getActiveNotices();
        setNotices(noticeData);
      } catch (error) {
        console.error('Failed to fetch dashboard data', error);
      } finally {
        setIsNoticesLoading(false);
      }
    };
    fetchData();
  }, []);

  const activeComplaints = complaints.filter(c => c.status !== 'Resolved').length;
  const resolvedComplaints = complaints.filter(c => c.status === 'Resolved').length;
  const approvedPassesCount = passes.filter(p => p.approval_status === 'Approved').length;
  const pendingPassesCount = passes.filter(p => p.approval_status === 'Pending').length;

  const activePass = passes
    .filter(p => p.approval_status === 'Approved' && new Date(p.expiry_time) > new Date())
    .sort((a, b) => new Date(b.request_time) - new Date(a.request_time))[0];

  return (
    <motion.div 
      className="space-y-6"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.div className="flex justify-between items-end" variants={itemVariants}>
        <div>
          <h1 className="text-2xl font-bold text-white uppercase tracking-tight">Welcome back, {user?.name || 'Student'}!</h1>
          <p className="text-slate-400 mt-1">Here is your campus overview for today.</p>
        </div>
        <div className="hidden sm:block">
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link to="/complaint" className="btn-primary flex items-center shadow-lg shadow-primary-500/30">
              <AlertTriangle size={18} className="mr-2" /> Report Issue
            </Link>
          </motion.div>
        </div>
      </motion.div>

      <motion.div 
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        variants={containerVariants}
      >
        <DashboardCard title="Active Complaints" value={activeComplaints} icon={AlertTriangle} colorClass="bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-orange-500/20" />
        <DashboardCard title="Resolved Issues" value={resolvedComplaints} icon={CheckCircle2} colorClass="bg-gradient-to-br from-emerald-400 to-green-500 shadow-lg shadow-green-500/20" />
        <DashboardCard title="Active Gate Passes" value={approvedPassesCount} icon={Ticket} colorClass="bg-gradient-to-br from-blue-400 to-indigo-500 shadow-lg shadow-blue-500/20" />
        <DashboardCard title="Pending Requests" value={pendingPassesCount} icon={Clock} colorClass="bg-gradient-to-br from-purple-400 to-fuchsia-500 shadow-lg shadow-purple-500/20" />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
        <motion.div className="col-span-2 glass-card p-6" variants={itemVariants}>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-white">Recent Complaints</h2>
            <Link to="/history" className="text-sm font-medium text-blue-400 hover:text-blue-300 flex items-center">
              View All <ChevronRight size={16} />
            </Link>
          </div>
          <div className="space-y-4">
            {complaints.slice(0, 3).map(complaint => (
              <motion.div 
                key={complaint._id} 
                className="flex items-center justify-between p-4 rounded-2xl border border-white/10 hover:bg-white/5 transition-colors"
                whileHover={{ x: 5 }}
              >
                <div className="flex items-center space-x-4">
                  <div className={`p-2 rounded-xl scale-95 ${complaint.status === 'Resolved' ? 'bg-green-500/20 text-green-400' : 'bg-amber-500/20 text-amber-400'}`}>
                    <FileText size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-white">{complaint.category} Issue</h4>
                    <p className="text-xs text-slate-500">{new Date(complaint.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${complaint.status === 'Resolved' ? 'bg-green-500/20 border-green-500/30 text-green-300' : 'bg-amber-500/20 border-amber-500/30 text-amber-300'}`}>{complaint.status}</span>
              </motion.div>
            ))}
            {complaints.length === 0 && <p className="text-sm text-slate-500 italic p-4">No recent complaints.</p>}
          </div>
        </motion.div>

        <div className="space-y-6">
          <motion.div className="glass-card p-6 border-t-[3px] border-t-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.05)]" variants={itemVariants}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-white flex items-center">
                <Megaphone size={18} className="mr-2 text-amber-500" /> Campus Notices
              </h2>
              <Link to="/notices" className="text-xs font-black text-amber-500 hover:text-amber-400 uppercase tracking-widest">All</Link>
            </div>
            <div className="space-y-3">
              {isNoticesLoading ? (
                <p className="text-xs text-slate-500">Loading notices...</p>
              ) : notices.length === 0 ? (
                <p className="text-xs text-slate-500 italic">No active notices.</p>
              ) : (
                notices.slice(0, 2).map(notice => (
                  <motion.div key={notice._id} className="p-3 rounded-xl bg-white/5 border border-white/10" whileHover={{ scale: 1.02 }}>
                    <h4 className="text-sm font-bold text-amber-400 line-clamp-1">{notice.title}</h4>
                    <p className="text-[10px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">{notice.content}</p>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>

          <AnimatePresence>
            {activePass && (
              <motion.div 
                className="glass-card p-6 border-t-[3px] border-l-[3px] border-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.15)]"
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                variants={itemVariants}
              >
                <div className="flex justify-between items-start mb-4">
                  <h2 className="text-lg font-bold text-white flex items-center">
                    <CheckCircle2 size={20} className="mr-2 text-emerald-400" /> Active Gate Pass
                  </h2>
                  <span className="text-[10px] font-black uppercase text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded">Valid</span>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-white uppercase tracking-wider">{activePass.type}</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5">ID: {activePass.passId || activePass._id.substring(18).toUpperCase()}</p>
                    </div>
                    {activePass.qr_code && <img src={activePass.qr_code} alt="QR" className="w-16 h-16 rounded shadow-lg border border-white bg-white p-0.5" />}
                  </div>
                  <div className="bg-black/40 rounded-xl p-3 border border-white/10">
                     <p className="text-[9px] text-slate-500 font-black uppercase mb-1">Expires On</p>
                     <p className="text-sm font-bold text-emerald-400">{new Date(activePass.expiry_time).toLocaleString()}</p>
                  </div>
                  <Link to="/gatepass-history" className="block text-center text-xs font-black text-emerald-500 hover:text-emerald-400 transition-colors pt-2 uppercase tracking-widest">History</Link>
                </div>
              </motion.div>
            )}
            {!activePass && (
              <motion.div className="glass-card p-6 border-t-[3px] border-slate-700 opacity-80" variants={itemVariants}>
                 <h2 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Gate Pass Status</h2>
                 <div className="text-center py-4">
                   <Ticket size={32} className="mx-auto text-slate-800 mb-2" />
                   <p className="text-xs text-slate-500 italic">No approved pass found.</p>
                   <Link to="/gatepass" className="text-xs font-black text-blue-500 hover:text-blue-400 mt-4 inline-block uppercase tracking-widest hover:underline">Request New</Link>
                 </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};

export default HostelStudentDashboard;
