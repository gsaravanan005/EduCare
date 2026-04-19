import React, { useState, useEffect } from 'react';
import { Megaphone, Plus, Trash2, X } from 'lucide-react';
import { noticeService } from '../services/noticeService';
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
  hidden: { opacity: 0, scale: 0.9, y: 20 },
  visible: { opacity: 1, scale: 1, y: 0 }
};

const NoticeBoard = () => {
  const [notices, setNotices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newNotice, setNewNotice] = useState({ title: '', content: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const loadNotices = async () => {
    try {
      setIsLoading(true);
      let data;
      try {
        data = await noticeService.getAllNotices();
      } catch (err) {
        data = await noticeService.getActiveNotices();
      }
      setNotices(data);
    } catch (error) {
      console.error('Failed to load notices', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadNotices();
  }, []);

  const handlePostNotice = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await noticeService.createNotice(newNotice);
      setIsModalOpen(false);
      setNewNotice({ title: '', content: '' });
      loadNotices();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create notice');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this notice?')) {
      try {
        await noticeService.deleteNotice(id);
        setNotices(notices.filter(n => n._id !== id));
      } catch (err) {
        alert('Failed to delete notice');
      }
    }
  };

  return (
    <motion.div 
      className="space-y-6 relative z-10 w-full"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.div className="flex justify-between items-end border-b border-white/10 pb-4" variants={itemVariants}>
        <div>
          <h1 className="text-2xl font-bold text-white uppercase tracking-tight flex items-center">
            <Megaphone className="mr-3 text-amber-400" size={28} /> Notice Board
          </h1>
          <p className="text-slate-400 mt-1">Global campus announcements and updates.</p>
        </div>
        {isAdmin && (
          <motion.button 
            onClick={() => setIsModalOpen(true)}
            className="bg-amber-500 hover:bg-amber-600 text-white font-black uppercase text-xs py-3 px-6 rounded-xl flex items-center shadow-lg shadow-amber-500/20 transition-all"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Plus size={18} className="mr-2" /> Post Notice
          </motion.button>
        )}
      </motion.div>

      {isLoading ? (
        <div className="text-center text-slate-500 p-20 font-bold uppercase tracking-widest animate-pulse">Loading notices...</div>
      ) : notices.length === 0 ? (
        <motion.div className="glass-card p-20 text-center opacity-80" variants={itemVariants}>
          <Megaphone size={64} className="mx-auto text-slate-800 mb-4" />
          <h2 className="text-xl font-bold text-white mb-2 uppercase tracking-tight">No Active Notices</h2>
          <p className="text-slate-500 font-medium">Campus is quiet. Check back later for updates.</p>
        </motion.div>
      ) : (
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          variants={containerVariants}
        >
          {notices.map((notice) => (
            <motion.div 
              key={notice._id} 
              className="glass-card p-6 relative flex flex-col h-full group border-t-4 border-amber-500 shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
              variants={itemVariants}
              whileHover={{ y: -10, transition: { duration: 0.3 } }}
            >
              <div className="mb-4">
                <h3 className="text-xl font-black text-white hover:text-amber-400 transition-colors line-clamp-2 uppercase tracking-tight">{notice.title}</h3>
                <div className="flex items-center mt-2 space-x-2">
                   <span className="text-[10px] font-black uppercase text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded">Official</span>
                   <span className="text-[10px] text-slate-500 font-bold">{new Date(notice.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
              <p className="text-slate-300 whitespace-pre-wrap flex-grow leading-relaxed font-medium">{notice.content}</p>
              
              {isAdmin && (
                <div className="mt-6 pt-4 border-t border-white/5 flex justify-end">
                  <motion.button
                    onClick={() => handleDelete(notice._id)}
                    className="p-2 text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <Trash2 size={18} />
                  </motion.button>
                </div>
              )}
            </motion.div>
          ))}
        </motion.div>
      )}

      <AnimatePresence>
        {isModalOpen && (
          <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="glass-card w-full max-w-lg bg-slate-900 border border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.8)]" initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}>
              <div className="flex justify-between items-center p-6 border-b border-white/10 bg-gradient-to-r from-amber-900/20 to-transparent">
                <h2 className="text-xl font-black text-white uppercase tracking-tight">Broadcast Notice</h2>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-white transition-colors"><X size={24} /></button>
              </div>
              <form onSubmit={handlePostNotice} className="p-6 space-y-4">
                <input type="text" value={newNotice.title} onChange={(e) => setNewNotice({...newNotice, title: e.target.value})} className="input-field" placeholder="Clear & Impactful Title" required />
                <textarea value={newNotice.content} onChange={(e) => setNewNotice({...newNotice, content: e.target.value})} className="input-field min-h-[200px]" placeholder="Detailed announcement details..." required />
                <div className="flex justify-end gap-3 pt-4">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2 text-slate-500 font-bold uppercase text-xs">Cancel</button>
                  <button type="submit" className="px-8 py-3 bg-amber-500 text-white rounded-xl font-black uppercase text-xs shadow-lg shadow-amber-500/20">{isSubmitting ? 'Posting...' : 'Broadcast Now'}</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default NoticeBoard;
