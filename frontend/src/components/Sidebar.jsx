import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Home, FileText, History, Ticket, 
  MapPin, Scan, Users, Settings, Wrench, AlertTriangle, ShieldCheck
} from 'lucide-react';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { user } = useAuth();
  const role = user?.role;

  const getLinks = () => {
    switch (role) {
      case 'hostelstudent':
        return [
          { name: 'Dashboard', path: '/hostel-dashboard', icon: Home },
          { name: 'Submit Complaint', path: '/complaint', icon: FileText },
          { name: 'Complaint History', path: '/history', icon: History },
          { name: 'Gate Pass', path: '/gatepass', icon: Ticket },
          { name: 'Pass History', path: '/gatepass-history', icon: History },
        ];
      case 'dayscholar':
        return [
          { name: 'Dashboard', path: '/dayscholar-dashboard', icon: Home },
          { name: 'Notice Board', path: '/notices', icon: FileText },
          { name: 'Campus Complaint', path: '/complaint', icon: AlertTriangle },
          { name: 'History', path: '/history', icon: History },
        ];
      case 'warden':
        return [
          { name: 'Dashboard', path: '/warden-dashboard', icon: Home },
          { name: 'Notice Board', path: '/notices', icon: FileText },
          { name: 'Hostel Issues', path: '/history', icon: AlertTriangle },
          { name: 'Pass Approvals', path: '/approvals', icon: Ticket },
          { name: 'Pass History', path: '/approvals-history', icon: History },
          { name: 'Scan History', path: '/security-history', icon: History },
          { name: 'Students', path: '/students', icon: Users },
        ];
      case 'admin':
        return [
          { name: 'Dashboard', path: '/admin-dashboard', icon: Home },
          { name: 'Notice Board', path: '/notices', icon: FileText },
          { name: 'Departments', path: '/departments', icon: Users },
          { name: 'System Users', path: '/users', icon: ShieldCheck },
          { name: 'Audit History', path: '/security-history', icon: History },
          { name: 'Settings', path: '/settings', icon: Settings },
        ];
      case 'staff':
        return [
          { name: 'Dashboard', path: '/staff-dashboard', icon: Home },
          { name: 'Notice Board', path: '/notices', icon: FileText },
          { name: 'Assigned Tasks', path: '/tasks', icon: Wrench }, 
        ];
      case 'security':
        return [
          { name: 'Dashboard', path: '/security-dashboard', icon: Home },
          { name: 'Notice Board', path: '/notices', icon: FileText },
          { name: 'Scan QR', path: '/scan', icon: Scan },
          { name: 'Scan History', path: '/security-history', icon: History },
        ];
      default:
        return [];
    }
  };

  const links = getLinks();

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-md z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}
      
      {/* Sidebar container */}
      <aside className={`fixed top-0 left-0 z-50 h-full w-64 bg-slate-900/40 border-r border-white/10 backdrop-blur-xl transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:block shadow-[10px_0_30px_-10px_rgba(0,0,0,0.5)] ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-16 flex items-center justify-center border-b border-white/10">
          <span className="text-2xl font-black bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent tracking-widest text-glow drop-shadow-md">
            EDUCARE
          </span>
        </div>
        
        <div className="p-4 space-y-2 mt-4">
          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              onClick={() => { if(window.innerWidth < 1024) toggleSidebar() }}
              className={({ isActive }) => 
                `flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                  isActive 
                    ? 'bg-transparent/10 text-white font-semibold border-l-4 border-purple-400 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1),0_4px_10px_rgba(0,0,0,0.3)] backdrop-blur-md' 
                    : 'text-slate-400 hover:bg-white/5 hover:text-purple-300 group hover:backdrop-blur-sm'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <link.icon size={20} className={isActive ? 'text-purple-400 drop-shadow-[0_0_8px_rgba(168,85,247,0.6)]' : 'text-slate-400 group-hover:text-purple-400 transition-colors'} />
                  <span className="tracking-wide">{link.name}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
