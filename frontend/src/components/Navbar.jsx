import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, LogOut, Bell, Menu } from 'lucide-react';
import NotificationPanel from './NotificationPanel';

const Navbar = ({ toggleSidebar }) => {
  const { user, logout } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotif, setShowNotif] = useState(false);

  return (
    <nav className="bg-slate-900/40 backdrop-blur-xl border-b border-white/10 h-16 flex items-center justify-between px-4 sm:px-6 lg:px-8 sticky top-0 z-40 transition-all duration-300 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
      <div className="flex items-center">
        <button
          onClick={toggleSidebar}
          className="mr-4 text-slate-400 hover:text-purple-400 focus:outline-none lg:hidden transition-colors"
        >
          <Menu size={24} />
        </button>
        <span className="text-xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent tracking-wide text-glow">
          EduCare
        </span>
      </div>

      <div className="flex items-center space-x-4 relative">
        <div className="relative">
          <button 
            onClick={() => setShowNotif(!showNotif)}
            className="text-slate-400 hover:text-purple-400 transition-colors p-2 rounded-full hover:bg-white/5 relative"
          >
            <Bell size={20} className="drop-shadow-sm" />
            <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border border-slate-900 shadow-[0_0_8px_rgba(239,68,68,0.8)] animate-pulse"></span>
          </button>
          <NotificationPanel isOpen={showNotif} onClose={() => setShowNotif(false)} />
        </div>
        
        <div className="relative">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center space-x-2 focus:outline-none p-1 rounded-full hover:bg-white/5 transition-colors ring-2 ring-transparent hover:ring-white/10"
          >
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-purple-500 to-cyan-500 flex items-center justify-center text-white shadow-[0_0_15px_rgba(168,85,247,0.5)] border border-white/20">
              <User size={18} />
            </div>
          </button>

          {showDropdown && (
            <div className="absolute right-0 mt-3 w-56 bg-slate-800/90 backdrop-blur-xl rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.5)] border border-white/10 py-2 flex flex-col animate-fade-in z-50">
              <div className="px-5 py-3 border-b border-white/10">
                <p className="text-sm font-bold text-white capitalize tracking-wide">{user?.name || 'User'}</p>
                <p className="text-xs text-slate-400 capitalize mt-1">{user?.role || 'Role'}</p>
              </div>
              <button
                onClick={logout}
                className="px-5 py-3 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 flex items-center space-x-3 transition-colors w-full text-left mt-1"
              >
                <LogOut size={16} />
                <span className="font-medium">Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
