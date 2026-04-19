import React, { useState, useEffect } from 'react';
import DashboardCard from '../components/DashboardCard';
import { Users, Book, Bell, Plus, X, Megaphone } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Link, useNavigate } from 'react-router-dom';
import { userService } from '../services/userService';
import { noticeService } from '../services/noticeService';
import { systemService } from '../services/systemService';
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
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [systemUsers, setSystemUsers] = useState([]);
  const [notices, setNotices] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // New User Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'hostelstudent',
    student_type: 'hostel',
    department: 'Computer Science',
    hostel_block: 'A',
    parent_email: ''
  });
  const [profileImage, setProfileImage] = useState(null);

  const fetchData = async () => {
    try {
      const users = await userService.getUsers();
      setSystemUsers(users || []);
      
      const noticeData = await noticeService.getAllNotices();
      setNotices(noticeData || []);
    } catch (error) {
      console.error("Failed to fetch admin data", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    if (e.target.files[0]) {
      setProfileImage(e.target.files[0]);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError('');
    setFormSuccess('');

    try {
      const dataToSubmit = new FormData();
      Object.keys(formData).forEach(key => {
        dataToSubmit.append(key, formData[key]);
      });
      if (profileImage) {
        dataToSubmit.append('profile_image', profileImage);
      }

      await userService.createUser(dataToSubmit);
      setFormSuccess('User successfully created!');
      fetchData();
      setTimeout(() => {
        setIsModalOpen(false);
        setFormSuccess('');
        setProfileImage(null);
      }, 2000);
    } catch (error) {
      setFormError(error.response?.data?.message || 'Failed to create user');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSystemReset = async () => {
    const confirm1 = window.confirm("CRITICAL WARNING: This will PERMANENTLY DELETE all gate passes, scan history, and system notifications. Student accounts and official notices will remain. Are you sure?");
    if (!confirm1) return;
    
    const confirm2 = window.confirm("FINAL CONFIRMATION: This action is irreversible. Type 'RESET' to confirm? (Actually, just click OK if you are absolutely sure)");
    if (!confirm2) return;

    try {
      setIsSubmitting(true);
      const response = await systemService.resetSystem();
      alert(response.message);
      fetchData(); // Refresh counts
    } catch (error) {
      console.error("System reset failed", error);
      alert("System reset failed. Please check logs.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const safeUsers = Array.isArray(systemUsers) ? systemUsers : [];
  const totalStudents = safeUsers.filter(u => u.role === 'hostelstudent' || u.role === 'dayscholar').length;
  const staffCount = safeUsers.filter(u => u.role === 'staff' || u.role === 'warden' || u.role === 'security').length;

  const chartData = [
    { name: 'Aug', students: 1200 },
    { name: 'Sep', students: 2100 },
    { name: 'Oct', students: 2150 },
    { name: 'Nov', students: 2180 },
    { name: 'Dec', students: 2200 },
    { name: 'Jan', students: 2350 },
    { name: 'Feb', students: 2410 },
  ];

  return (
    <motion.div 
      className="space-y-6"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.div className="flex justify-between items-end" variants={itemVariants}>
        <div>
          <h1 className="text-2xl font-bold text-white">Campus Administration</h1>
          <p className="text-slate-400 mt-1">Full control over the educational platform and accounts.</p>
        </div>
        <motion.button 
          onClick={() => setIsModalOpen(true)}
          className="btn-primary shadow-lg shadow-primary-500/30 flex items-center"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
           <Plus size={20} className="mr-2" /> Add New User
        </motion.button>
      </motion.div>

      <motion.div 
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        variants={containerVariants}
      >
        <DashboardCard 
          title="Total Students" 
          value={totalStudents > 0 ? totalStudents : 2410} 
          icon={Users} 
          trend={{ value: 4.2, isPositive: true }}
          colorClass="bg-gradient-to-br from-indigo-400 to-purple-600 shadow-lg shadow-indigo-500/20" 
        />
        <DashboardCard 
          title="Faculty & Staff" 
          value={staffCount > 0 ? staffCount : 185} 
          icon={Users} 
          colorClass="bg-gradient-to-br from-emerald-400 to-green-500 shadow-lg shadow-green-500/20" 
        />
        <DashboardCard 
          title="Active Departments" 
          value={12} 
          icon={Book} 
          colorClass="bg-gradient-to-br from-blue-400 to-cyan-500 shadow-lg shadow-blue-500/20" 
        />
        <DashboardCard 
          title="Campus Notices" 
          value={notices.length} 
          icon={Bell} 
          trend={{ value: notices.filter(n => new Date(n.created_at) > new Date(Date.now() - 7*24*60*60*1000)).length, isPositive: true }}
          colorClass="bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-orange-500/20" 
        />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
        <motion.div 
          className="col-span-1 lg:col-span-2 glass-card p-6 min-h-[400px]"
          variants={itemVariants}
        >
          <h2 className="text-lg font-bold text-white mb-6">Enrollment & Admissions Trends</h2>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorStudents" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.1} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#8b5cf6', borderRadius: '12px', color: 'white' }}
                  itemStyle={{ color: '#8b5cf6', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="students" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorStudents)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <div className="col-span-1 space-y-6">
          <motion.div className="glass-card p-6" variants={itemVariants}>
            <h2 className="text-lg font-bold text-white mb-6">Action Hub</h2>
            <div className="space-y-4">
              <Link to="/notices" className="block w-full p-4 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-colors text-left group cursor-pointer">
                <h3 className="font-semibold text-white mb-1 group-hover:text-purple-400 transition-colors">Post Global Announcement</h3>
                <p className="text-sm font-normal text-slate-300">Broadcast messages to all student dashboards</p>
              </Link>
              <motion.button 
                onClick={handleSystemReset}
                disabled={isSubmitting}
                className="w-full p-4 rounded-xl border border-red-500/10 bg-red-500/5 hover:bg-red-500/10 transition-colors text-left group"
                whileHover={{ x: 5 }}
              >
                <h3 className="font-semibold text-red-400 mb-1 transition-colors flex items-center">
                  <X size={16} className="mr-2" /> System Wide Reset
                </h3>
                <p className="text-sm font-normal text-slate-400">Purge all passes, history, and notifications.</p>
              </motion.button>
            </div>
          </motion.div>

          <motion.div className="glass-card p-6 border-t-[3px] border-t-amber-500" variants={itemVariants}>
            <h2 className="text-lg font-bold text-white mb-4 flex items-center">
              <Megaphone size={18} className="mr-2 text-amber-500" /> Recent Notices
            </h2>
            <div className="space-y-4">
              {notices.length === 0 ? (
                <p className="text-sm text-slate-400 italic">No notices posted yet.</p>
              ) : (
                notices.slice(0, 3).map(notice => (
                  <div key={notice._id} className="pb-4 border-b border-white/5 last:border-0 last:pb-0">
                    <h4 className="text-sm font-bold text-amber-400 line-clamp-1">{notice.title}</h4>
                    <p className="text-xs text-slate-300 mt-1 line-clamp-2">{notice.content}</p>
                    <span className="text-[10px] text-slate-500 mt-2 block">{new Date(notice.created_at).toLocaleDateString()}</span>
                  </div>
                ))
              )}
            </div>
            <Link to="/notices" className="block text-center text-xs font-bold text-amber-500 hover:text-amber-400 mt-4 uppercase tracking-wider">
              Go to Notice Board
            </Link>
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <motion.div 
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div 
              className="glass-card ring-1 ring-white/20 shadow-[-10px_10px_40px_rgba(0,0,0,0.8)] w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh] bg-slate-900/90 relative"
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
            >
              <div className="flex justify-between items-center p-6 border-b border-white/10 bg-gradient-to-r from-purple-900/40 to-transparent">
                <h2 className="text-xl font-bold text-white">Add New User</h2>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-300 transition-colors">
                  <X size={24} />
                </button>
              </div>
              
              <div className="p-6 overflow-y-auto">
                {formError && <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200">{formError}</div>}
                {formSuccess && <div className="mb-4 p-3 bg-green-50 text-green-700 text-sm font-semibold rounded-lg border border-green-200">{formSuccess}</div>}
                
                <form onSubmit={handleCreateUser} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-1">Full Name</label>
                    <input type="text" name="name" value={formData.name} onChange={handleInputChange} required className="input-field" placeholder="John Doe" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-1">Email Address</label>
                    <input type="email" name="email" value={formData.email} onChange={handleInputChange} required className="input-field" placeholder="john@educare.com" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-1">Password</label>
                    <input type="password" name="password" value={formData.password} onChange={handleInputChange} required className="input-field" placeholder="••••••••" />
                  </div>
                  {['hostelstudent', 'dayscholar'].includes(formData.role) && (
                    <div>
                      <label className="block text-sm font-medium text-slate-200 mb-1">Parent's Email Address (Optional)</label>
                      <input type="email" name="parent_email" value={formData.parent_email} onChange={handleInputChange} className="input-field" placeholder="parent@educare.com" />
                    </div>
                  )}
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-200 mb-1">Role</label>
                      <select name="role" value={formData.role} onChange={handleInputChange} className="input-field">
                        <option value="hostelstudent">Hostel Student</option>
                        <option value="dayscholar">Day Scholar</option>
                        <option value="warden">Warden</option>
                        <option value="staff">Staff</option>
                        <option value="security">Security</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                    {['hostelstudent', 'dayscholar', 'staff'].includes(formData.role) && (
                      <div>
                        <label className="block text-sm font-medium text-slate-200 mb-1">Department</label>
                        <input type="text" name="department" value={formData.department} onChange={handleInputChange} className="input-field" placeholder="E.g., Computer Science" />
                      </div>
                    )}
                  </div>

                  {formData.role === 'hostelstudent' && (
                    <div>
                      <label className="block text-sm font-medium text-slate-200 mb-1">Hostel Block</label>
                      <select name="hostel_block" value={formData.hostel_block} onChange={handleInputChange} className="input-field">
                        <option value="A">Block A</option>
                        <option value="B">Block B</option>
                        <option value="C">Block C</option>
                        <option value="D">Block D</option>
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-1">Profile Image (Optional)</label>
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleImageChange} 
                      className="w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-purple-500/20 file:text-purple-300 hover:file:bg-purple-500/30 transition-all cursor-pointer bg-black/30 border border-white/10 rounded-2xl p-2" 
                    />
                  </div>
                  
                  <div className="pt-4 border-t border-white/10 flex justify-end space-x-3">
                    <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-300 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg font-medium transition-colors">
                      Cancel
                    </button>
                    <button type="submit" disabled={isSubmitting} className="px-6 py-2 bg-purple-600 text-white hover:bg-purple-700 rounded-lg font-medium transition-colors disabled:opacity-50 shadow-lg shadow-purple-500/20">
                      {isSubmitting ? 'Creating...' : 'Create User'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default AdminDashboard;
