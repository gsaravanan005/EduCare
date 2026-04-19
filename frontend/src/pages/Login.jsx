import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, LogIn, KeyRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const containerVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      staggerChildren: 0.1,
      ease: "easeOut"
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0 }
};

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      await login(email, password);
    } catch (err) {
      if (err.includes('maintenance')) {
        setError('The system is currently under maintenance. Access is restricted to administrators.');
      } else {
        setError(err);
      }
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-transparent px-4 sm:px-6 lg:px-8 relative z-10">
      <motion.div 
        className="w-full max-w-md"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        <div className="glass-card p-10">
          
          <motion.div className="text-center mb-10" variants={itemVariants}>
            <motion.div 
              className="inline-flex items-center justify-center w-16 h-16 icon-3d mb-4 cursor-pointer"
              whileHover={{ scale: 1.1, rotate: 5 }}
              whileTap={{ scale: 0.95 }}
            >
              <KeyRound size={32} className="text-purple-400 drop-shadow-[0_0_10px_rgba(168,85,247,0.5)]" />
            </motion.div>
            <h1 className="text-4xl font-black bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent drop-shadow-md pb-1 text-glow">
              EduCare
            </h1>
            <p className="mt-2 text-sm text-slate-300 font-medium">Smart Campus Management System</p>
          </motion.div>

          {error && (
            <motion.div 
              className="mb-6 p-4 rounded-xl bg-red-500/20 border border-red-500/50 backdrop-blur-md text-red-100 text-sm font-medium"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              {error}
            </motion.div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <motion.div className="space-y-2" variants={itemVariants}>
              <label className="block text-sm font-semibold text-slate-200 ml-1 tracking-wide">Email Address / Student ID</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-slate-400 group-focus-within:text-purple-400 transition-colors drop-shadow-sm" />
                </div>
                <input
                  type="text"
                  required
                  className="input-field pl-12"
                  placeholder="Enter your email or ID"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </motion.div>

            <motion.div className="space-y-2" variants={itemVariants}>
              <label className="block text-sm font-semibold text-slate-200 ml-1 tracking-wide">Password</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-400 group-focus-within:text-purple-400 transition-colors drop-shadow-sm" />
                </div>
                <input
                  type="password"
                  required
                  className="input-field pl-12"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div className="flex justify-end pt-2">
                <Link to="/forgot-password" disableanchor="true" className="text-sm font-medium text-cyan-400 hover:text-cyan-300 hover:text-glow transition-all">
                  Forgot password?
                </Link>
              </div>
            </motion.div>

            <motion.button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center space-x-2 btn-primary py-3.5 mt-8 text-lg tracking-wider"
              variants={itemVariants}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {loading ? (
                <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Sign In</span>
                  <LogIn className="h-5 w-5 drop-shadow-md ml-2" />
                </>
              )}
            </motion.button>
          </form>

          <motion.div className="mt-8 pt-6 border-t border-white/10 text-center" variants={itemVariants}>
            <p className="text-sm text-slate-400 font-medium">
              New Parent?{' '}
              <Link to="/register" disableanchor="true" className="text-cyan-400 hover:text-cyan-300 transition-all font-bold">
                Register Here
              </Link>
            </p>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
