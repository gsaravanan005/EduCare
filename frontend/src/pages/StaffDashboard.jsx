import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import DashboardCard from '../components/DashboardCard';
import { CheckSquare, Clock, AlertCircle, MessageSquare, Megaphone, ChevronRight } from 'lucide-react';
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

const StaffDashboard = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [notices, setNotices] = useState([]);
  const [isNoticesLoading, setIsNoticesLoading] = useState(true);

  const fetchTasks = async () => {
    try {
      const taskData = await complaintService.getComplaints();
      setTasks(taskData);
    } catch (error) {
      console.error('Failed to fetch tasks', error);
    }
  };

  const fetchData = async () => {
    try {
      await fetchTasks();
      const noticeData = await noticeService.getActiveNotices();
      setNotices(noticeData);
    } catch (error) {
      console.error('Failed to fetch dashboard data', error);
    } finally {
      setIsNoticesLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpdateStatus = async (id, status) => {
    try {
      await complaintService.updateComplaint(id, { status });
      fetchTasks();
    } catch (error) {
      console.error('Failed to update status', error);
    }
  };

  const assignedTasksCount = tasks.filter(t => t.status === 'Pending' || t.status === 'Assigned').length;
  const inProgressTasksCount = tasks.filter(t => t.status === 'In Progress').length;
  const resolvedTasksCount = tasks.filter(t => t.status === 'Resolved').length;

  return (
    <motion.div 
      className="space-y-6"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.div className="flex justify-between items-end" variants={itemVariants}>
        <div>
          <h1 className="text-2xl font-bold text-white uppercase tracking-tight">Task Command Center</h1>
          <p className="text-slate-400 mt-1">Hello, {user?.name || 'Staff'}. Review your active maintenance queue.</p>
        </div>
      </motion.div>

      <motion.div 
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
        variants={containerVariants}
      >
        <DashboardCard title="Assigned Queue" value={assignedTasksCount} icon={AlertCircle} colorClass="bg-gradient-to-br from-blue-400 to-indigo-500 shadow-lg shadow-blue-500/20" />
        <DashboardCard title="Active Work" value={inProgressTasksCount} icon={Clock} colorClass="bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-orange-500/20" />
        <DashboardCard title="Completed" value={resolvedTasksCount} icon={CheckSquare} colorClass="bg-gradient-to-br from-emerald-400 to-green-500 shadow-lg shadow-green-500/20" />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
        <motion.div className="col-span-2 glass-card p-6" variants={itemVariants}>
          <h2 className="text-lg font-bold text-white mb-6">Service Assignments</h2>
          <div className="space-y-4">
            {tasks.filter(t => t.status !== 'Resolved').map(task => (
              <motion.div 
                key={task._id} 
                className="p-5 rounded-2xl border border-white/10 bg-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4 group"
                whileHover={{ x: 5, backgroundColor: 'rgba(255,255,255,0.08)' }}
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-white text-lg uppercase tracking-tight">{task.category} issue</h3>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${task.priority === 'High' ? 'bg-rose-500 text-white' : 'bg-amber-500 text-white'}`}>{task.priority || 'Medium'}</span>
                    <span className="text-[10px] font-black uppercase text-slate-500 bg-white/5 px-2 py-0.5 rounded-full border border-white/10">{task.status}</span>
                  </div>
                  <div className="flex items-center text-xs font-bold text-slate-400">
                    <span className="text-purple-400">{task.student_id?.name}</span>
                    <span className="mx-2 opacity-30">•</span>
                    <span className="text-blue-400">{task.location}</span>
                    <span className="mx-2 opacity-30">•</span>
                    <span>{new Date(task.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm text-slate-300 font-medium line-clamp-2">{task.description}</p>
                </div>
                
                <div className="flex items-center">
                  {(task.status === 'Pending' || task.status === 'Assigned') ? (
                    <motion.button 
                      onClick={() => handleUpdateStatus(task._id, 'In Progress')}
                      className="w-full md:w-auto px-6 py-2.5 bg-blue-600 text-white hover:bg-blue-500 rounded-xl font-black uppercase text-[10px] shadow-lg shadow-blue-500/20"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      Initialize Work
                    </motion.button>
                  ) : (
                    <motion.button 
                      onClick={() => handleUpdateStatus(task._id, 'Resolved')}
                      className="w-full md:w-auto px-6 py-2.5 bg-emerald-600 text-white hover:bg-emerald-500 rounded-xl font-black uppercase text-[10px] shadow-lg shadow-emerald-500/20 flex items-center justify-center"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <CheckSquare size={14} className="mr-2" /> Complete Task
                    </motion.button>
                  )}
                </div>
              </motion.div>
            ))}
            {tasks.filter(t => t.status !== 'Resolved').length === 0 && <p className="text-slate-500 text-sm font-bold uppercase tracking-widest text-center py-10 italic">No pending assignments.</p>}
          </div>
        </motion.div>

        <div className="space-y-6">
          <motion.div className="glass-card p-6 border-t-[3px] border-t-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.05)]" variants={itemVariants}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-white flex items-center">
                <Megaphone size={18} className="mr-2 text-amber-500" /> Announcements
              </h2>
              <Link to="/notices" className="text-xs font-black text-amber-500 hover:text-amber-400 uppercase">View All</Link>
            </div>
            <div className="space-y-3">
              {isNoticesLoading ? (
                <p className="text-xs text-slate-500 animate-pulse">Synchronizing...</p>
              ) : notices.length === 0 ? (
                <p className="text-xs text-slate-500 italic">No active notices.</p>
              ) : (
                notices.slice(0, 3).map(notice => (
                  <motion.div key={notice._id} className="p-3 rounded-xl bg-white/5 border border-white/10" whileHover={{ scale: 1.02 }}>
                    <h4 className="text-sm font-bold text-amber-400 line-clamp-1 uppercase tracking-tight">{notice.title}</h4>
                    <p className="text-[10px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">{notice.content}</p>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default StaffDashboard;
