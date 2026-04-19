import React, { useState, useEffect } from 'react';
import DashboardCard from '../components/DashboardCard';
import { Users, AlertTriangle, Ticket, Clock, CheckCircle, XCircle, Megaphone, ChevronRight, History } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { complaintService } from '../services/complaintService';
import { gatepassService } from '../services/gatepassService';
import { noticeService } from '../services/noticeService';
import { userService } from '../services/userService';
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

const WardenDashboard = () => {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [passes, setPasses] = useState([]);
  const [notices, setNotices] = useState([]);
  const [isNoticesLoading, setIsNoticesLoading] = useState(true);
  const [residentCount, setResidentCount] = useState(0);
  const [staffList, setStaffList] = useState([]);
  const [assigningId, setAssigningId] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const comps = await complaintService.getComplaints();
        setComplaints(comps);
        const passList = await gatepassService.getRequests();
        setPasses(passList);
        const noticeData = await noticeService.getActiveNotices();
        setNotices(noticeData);
        
        // Fetch users for count and staff list
        const users = await userService.getUsers();
        setResidentCount(users.filter(u => u.role === 'hostelstudent' || u.role === 'dayscholar').length);
        setStaffList(users.filter(u => u.role === 'staff'));
      } catch (error) {
        console.error("Failed to fetch warden data", error);
      } finally {
        setIsNoticesLoading(false);
      }
    };
    fetchData();
  }, []);

  const handlePassAction = async (id, action) => {
    try {
      const status = action === 'approve' ? 'Approved' : 'Rejected';
      await gatepassService.updateStatus(id, status);
      const passList = await gatepassService.getRequests();
      setPasses(passList);
    } catch (error) {
      console.error('Failed to update pass', error);
    }
  };

  const handleAssignStaff = async (complaintId, staffId) => {
    try {
      await complaintService.updateComplaintStatus(complaintId, 'Assigned', staffId);
      const comps = await complaintService.getComplaints();
      setComplaints(comps);
      setAssigningId(null);
    } catch (error) {
      console.error('Failed to assign staff', error);
    }
  };

  const pendingComplaints = complaints.filter(c => c.status === 'Pending').length;
  const pendingPasses = passes.filter(p => p.approval_status === 'Pending').length;

  return (
    <motion.div 
      className="space-y-6"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.div className="flex justify-between items-end" variants={itemVariants}>
        <div>
          <h1 className="text-2xl font-bold text-white uppercase tracking-tight">Warden Operations</h1>
          <p className="text-slate-400 mt-1">Hostel Management & Security Overview</p>
        </div>
      </motion.div>

      <motion.div 
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        variants={containerVariants}
      >
        <Link to="/students" className="block">
          <DashboardCard title="Total Residents" value={residentCount} icon={Users} colorClass="bg-gradient-to-br from-blue-400 to-indigo-500 shadow-lg shadow-blue-500/20" />
        </Link>
        <DashboardCard title="Pending Review" value={pendingComplaints} icon={AlertTriangle} colorClass="bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-orange-500/20" />
        <DashboardCard title="Active Passes" value={pendingPasses} icon={Ticket} colorClass="bg-gradient-to-br from-purple-400 to-fuchsia-500 shadow-lg shadow-purple-500/20" />
        <DashboardCard title="On Leave" value="3" icon={Clock} colorClass="bg-gradient-to-br from-emerald-400 to-green-500 shadow-lg shadow-green-500/20" />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <motion.div className="glass-card p-6" variants={itemVariants}>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-white">Maintenance Queue</h2>
            <Link to="/history" className="text-xs font-black text-purple-400 uppercase tracking-widest hover:text-purple-300">Overview</Link>
          </div>
          <div className="space-y-4">
            {complaints.slice(0, 5).map(comp => (
              <motion.div 
                key={comp._id} 
                className="p-4 rounded-2xl border border-white/10 bg-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                whileHover={{ scale: 1.01, backgroundColor: 'rgba(255,255,255,0.05)' }}
              >
                <div>
                  <div className="flex items-center space-x-2">
                    <h4 className="font-bold text-white uppercase tracking-tight">{comp.category} Issue</h4>
                    <span className="text-[10px] font-black bg-white/5 text-slate-400 px-2 py-0.5 rounded border border-white/10 uppercase">{comp.location || 'N/A'}</span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1 font-bold">{comp.student_id?.name || 'Student'} • {new Date(comp.created_at).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-2">
                  {comp.status === 'Pending' ? (
                    <div className="flex flex-col gap-2">
                      {assigningId === comp._id ? (
                        <select 
                          className="px-2 py-1 bg-slate-800 text-white rounded-lg text-[10px] border border-purple-500/50 outline-none"
                          onChange={(e) => handleAssignStaff(comp._id, e.target.value)}
                          defaultValue=""
                        >
                          <option value="" disabled>Select Staff</option>
                          {staffList.map(staff => (
                            <option key={staff._id} value={staff._id}>{staff.name}</option>
                          ))}
                        </select>
                      ) : (
                        <motion.button 
                          onClick={() => setAssigningId(comp._id)} 
                          className="px-4 py-2 bg-purple-600 text-white rounded-xl font-black uppercase text-[10px] shadow-lg shadow-purple-500/20"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          Assign Staff
                        </motion.button>
                      )}
                    </div>
                  ) : (
                    <span className="px-4 py-2 bg-white/5 text-slate-500 rounded-xl font-black uppercase text-[10px] border border-white/10">
                      {comp.status === 'Assigned' ? `Assigned to: ${staffList.find(s => s._id === comp.assigned_to)?.name || 'Staff'}` : comp.status}
                    </span>
                  )}
                </div>
              </motion.div>
            ))}
            {complaints.length === 0 && <p className="text-slate-500 text-sm font-bold uppercase tracking-widest text-center py-10 italic">No active complaints.</p>}
          </div>
        </motion.div>

        <div className="space-y-6">
          <motion.div className="glass-card p-6 border-t-[3px] border-t-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.05)]" variants={itemVariants}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-white flex items-center">
                <Megaphone size={18} className="mr-2 text-amber-500" /> Announcements
              </h2>
              <Link to="/notices" className="text-xs font-black text-amber-500 uppercase">View All</Link>
            </div>
            <div className="space-y-3">
              {isNoticesLoading ? (
                <p className="text-xs text-slate-500 opacity-50">Syncing...</p>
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

          <motion.div className="glass-card p-6 bg-gradient-to-br from-blue-500/10 to-purple-500/5" variants={itemVariants}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-white">Operations Link</h2>
              <ChevronRight className="text-slate-500" size={20} />
            </div>
            <p className="text-xs text-slate-400 mb-6 leading-relaxed">
              Use the sidebar to access full Approval Portal, Student Records, and Pass History.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <Link to="/approvals" className="p-3 rounded-xl bg-white/5 border border-white/10 text-center hover:bg-white/10 transition-colors">
                <Ticket className="mx-auto mb-2 text-purple-400" size={20} />
                <span className="text-[10px] font-bold text-white uppercase">Approvals</span>
              </Link>
              <Link to="/approvals-history" className="p-3 rounded-xl bg-white/5 border border-white/10 text-center hover:bg-white/10 transition-colors">
                <History className="mx-auto mb-2 text-blue-400" size={20} />
                <span className="text-[10px] font-bold text-white uppercase">History</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default WardenDashboard;
