import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import DashboardCard from '../components/DashboardCard';
import { FileText, AlertTriangle, CheckCircle2, ChevronRight, Bus, Megaphone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { complaintService } from '../services/complaintService';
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

const DayScholarDashboard = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [notices, setNotices] = useState([]);
  const [isNoticesLoading, setIsNoticesLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const compData = await complaintService.getComplaints();
        setComplaints(compData);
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

  return (
    <motion.div 
      className="space-y-6"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.div className="flex justify-between items-end" variants={itemVariants}>
        <div>
          <h1 className="text-2xl font-bold text-white uppercase tracking-tight">Welcome, {user?.name || 'Student'}!</h1>
          <p className="text-slate-400 mt-1">Campus overview for Day Scholars.</p>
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
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
        variants={containerVariants}
      >
        <DashboardCard title="Active Complaints" value={activeComplaints} icon={AlertTriangle} colorClass="bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-orange-500/20" />
        <DashboardCard title="Resolved Issues" value={resolvedComplaints} icon={CheckCircle2} colorClass="bg-gradient-to-br from-emerald-400 to-green-500 shadow-lg shadow-green-500/20" />
        <DashboardCard title="Transport Updates" value="Active" icon={Bus} colorClass="bg-gradient-to-br from-blue-400 to-indigo-500 shadow-lg shadow-blue-500/20" />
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
            {complaints.length === 0 && <p className="text-sm text-slate-500 p-4 font-medium italic">No recent complaints.</p>}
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

          <motion.div className="glass-card p-6" variants={itemVariants}>
            <h2 className="text-lg font-bold text-white mb-6">Quick Actions</h2>
            <div className="space-y-3">
              <Link to="/complaint" className="w-full flex items-center justify-between p-4 rounded-2xl bg-white/5 hover:bg-purple-900/30 hover:text-purple-300 transition-colors border border-white/10 group">
                <div className="flex items-center font-bold text-sm">
                  <AlertTriangle size={18} className="mr-3 text-slate-500 group-hover:text-purple-400 transition-colors" />
                  Submit Complaint
                </div>
                <ChevronRight size={16} className="text-slate-500 group-hover:text-purple-400 transform group-hover:translate-x-1 transition-all" />
              </Link>
              <Link to="/history" className="w-full flex items-center justify-between p-4 rounded-2xl bg-white/5 hover:bg-purple-900/30 hover:text-purple-300 transition-colors border border-white/10 group">
                <div className="flex items-center font-bold text-sm">
                  <FileText size={18} className="mr-3 text-slate-500 group-hover:text-purple-400 transition-colors" />
                  Complaint History
                </div>
                <ChevronRight size={16} className="text-slate-500 group-hover:text-purple-400 transform group-hover:translate-x-1 transition-all" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default DayScholarDashboard;
