import React, { useState, useEffect } from 'react';
import { History, Search, Filter, Calendar, CheckCircle2, XCircle, Clock, Smartphone, Keyboard, Trash2 } from 'lucide-react';
import { gatepassService } from '../services/gatepassService';
import { systemService } from '../services/systemService';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const rowVariants = {
  hidden: { opacity: 0, x: -10 },
  visible: { opacity: 1, x: 0 }
};

const SecurityHistory = () => {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [filterType, setFilterType] = useState('all');
  const [isClearing, setIsClearing] = useState(false);

  const fetchHistory = async () => {
    try {
      setIsLoading(true);
      const data = await gatepassService.getScanHistory();
      setHistory(data);
    } catch (error) {
      console.error('Failed to fetch scan history', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = async () => {
    if (!window.confirm("ARE YOU SURE? This will permanently delete ALL verification logs. This action cannot be undone.")) return;
    
    try {
      setIsClearing(true);
      await systemService.clearHistory();
      setHistory([]);
    } catch (error) {
      console.error('Failed to clear history', error);
      alert("Failed to clear history. Please try again.");
    } finally {
      setIsClearing(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const filteredHistory = history.filter(item => {
    const matchesSearch = 
      item.student_id?.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
      item.gatepass_id?.passId?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || item.scan_type.toLowerCase() === filterType.toLowerCase();
    return matchesSearch && matchesType;
  });

  const stats = {
    total: history.length,
    today: history.filter(item => new Date(item.createdAt).toDateString() === new Date().toDateString()).length,
    qr: history.filter(item => item.scan_type === 'QR').length,
    manual: history.filter(item => item.scan_type === 'Manual').length
  };

  return (
    <motion.div 
      className="space-y-6 relative z-10 w-full"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 border-b border-white/10 pb-4" variants={rowVariants}>
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center">
            <History className="mr-3 text-cyan-400" size={28} /> Verification History
          </h1>
          <p className="text-slate-400 mt-1">Audit log of all gate pass scans and manual entries.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto items-center">
          {user?.role === 'admin' && (
            <button 
              onClick={handleClearHistory}
              disabled={isClearing || history.length === 0}
              className="flex items-center space-x-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-xl text-xs font-bold transition-all disabled:opacity-30"
            >
              <Trash2 size={16} />
              <span>{isClearing ? 'Clearing...' : 'Clear Scan Logs'}</span>
            </button>
          )}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              className="input-field pl-10 h-10 py-1 text-sm bg-white/5"
              placeholder="Search by name or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </motion.div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Scans', value: stats.total, icon: History, color: 'text-blue-400' },
          { label: 'Scans Today', value: stats.today, icon: Calendar, color: 'text-purple-400' },
          { label: 'QR Detection', value: stats.qr, icon: Smartphone, color: 'text-cyan-400' },
          { label: 'Manual Entry', value: stats.manual, icon: Keyboard, color: 'text-emerald-400' }
        ].map((stat, i) => (
          <motion.div key={i} className="glass-card p-4 flex items-center space-x-4" variants={rowVariants}>
            <div className={`p-2 rounded-xl bg-white/5 ${stat.color}`}>
              <stat.icon size={20} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{stat.label}</p>
              <p className="text-xl font-black text-white">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Filter Tabs */}
      <motion.div className="flex gap-2 bg-white/5 p-1.5 rounded-xl border border-white/10 w-fit" variants={rowVariants}>
        {['all', 'QR', 'Manual'].map((type) => (
          <button
            key={type}
            onClick={() => setFilterType(type)}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${filterType === type ? 'bg-cyan-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
          >
            {type.toUpperCase()}
          </button>
        ))}
      </motion.div>

      {/* History Table */}
      <motion.div className="glass-card overflow-hidden" variants={rowVariants}>
        <div className="overflow-x-auto max-h-[600px]">
          <table className="w-full text-left">
            <thead className="sticky top-0 bg-slate-900 border-b border-white/10 text-slate-300 z-20">
              <tr>
                <th className="p-4 text-xs font-bold uppercase tracking-wider">Time & Date</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider">Student Details</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider">Pass ID</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider">Method</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider">Verified By</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                <tr><td colSpan="6" className="p-20 text-center text-slate-500 font-bold animate-pulse">Fetching history from server...</td></tr>
              ) : filteredHistory.length === 0 ? (
                <tr><td colSpan="6" className="p-20 text-center text-slate-500 font-bold italic">No scan records found.</td></tr>
              ) : filteredHistory.map((item) => (
                <motion.tr key={item._id} className="hover:bg-white/5 transition-colors group" variants={rowVariants}>
                  <td className="p-4">
                    <div className="text-sm font-semibold text-white">{new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                    <div className="text-[10px] text-slate-500 font-medium">{new Date(item.createdAt).toLocaleDateString()}</div>
                  </td>
                  <td className="p-4">
                    <div className="font-bold text-white group-hover:text-cyan-400 transition-colors uppercase text-xs">{item.student_id?.name || 'N/A'}</div>
                    <div className="text-[10px] text-slate-500">{item.student_id?.hostel_block ? `Block ${item.student_id.hostel_block}` : 'Day Scholar'}</div>
                  </td>
                  <td className="p-4">
                    <span className="font-mono text-xs text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                      {item.gatepass_id?.passId || 'Manual-ID'}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
                      {item.scan_type === 'QR' ? <Smartphone size={14} className="text-cyan-400" /> : <Keyboard size={14} className="text-emerald-400" />}
                      {item.scan_type}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="text-xs text-slate-300 font-medium">{item.security_id?.name || 'Gate Officer'}</div>
                  </td>
                  <td className="p-4 text-right">
                    <span className="px-2 py-1 rounded-full text-[9px] font-black uppercase bg-green-500/10 text-green-400 border border-green-500/20">
                      Verified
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

export default SecurityHistory;
