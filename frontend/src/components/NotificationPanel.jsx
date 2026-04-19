import React from 'react';
import { Bell, CheckCircle2, AlertTriangle, Info } from 'lucide-react';

const notifications = [
  { id: 1, title: 'Gate Pass Approved', time: '10 mins ago', type: 'success', message: 'Your weekend gate pass has been approved by the warden.' },
  { id: 2, title: 'Maintenance Update', time: '1 hour ago', type: 'info', message: 'Water supply will be affected in Block B from 2 PM to 4 PM.' },
  { id: 3, title: 'Complaint Assigned', time: 'Yesterday', type: 'warning', message: 'Your electricity complaint has been assigned to staff.' },
];

const getIcon = (type) => {
  switch (type) {
    case 'success': return <CheckCircle2 className="text-green-500" size={20} />;
    case 'warning': return <AlertTriangle className="text-amber-500" size={20} />;
    case 'info':
    default: return <Info className="text-blue-500" size={20} />;
  }
};

const NotificationPanel = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-transparent z-40" onClick={onClose}></div>
      <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-transparent rounded-2xl shadow-2xl border border-white/10 overflow-hidden z-50 animate-fade-in origin-top-right">
        <div className="px-4 py-3 border-b border-white/10 flex justify-between items-center bg-white/5">
          <h3 className="font-semibold text-white flex items-center">
            <Bell size={16} className="mr-2 text-purple-400" /> Notifications
          </h3>
          <span className="text-xs bg-primary-100 text-purple-300 px-2 py-0.5 rounded-full font-medium">
            {notifications.length} New
          </span>
        </div>
        
        <div className="max-h-96 overflow-y-auto">
          {notifications.map((notif) => (
            <div key={notif.id} className="p-4 border-b border-slate-50 hover:bg-white/5 transition-colors cursor-pointer group flex items-start space-x-3">
              <div className="mt-1 flex-shrink-0 bg-transparent p-1 rounded-full shadow-sm border border-white/10 group-hover:scale-110 transition-transform">
                {getIcon(notif.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-baseline mb-0.5">
                  <p className="text-sm font-semibold text-white truncate">{notif.title}</p>
                  <span className="text-xs text-slate-400 whitespace-nowrap ml-2">{notif.time}</span>
                </div>
                <p className="text-sm text-slate-400 line-clamp-2">{notif.message}</p>
              </div>
            </div>
          ))}
        </div>
        
        <div className="p-3 border-t border-white/10 text-center bg-white/5 hover:bg-slate-100 transition-colors cursor-pointer">
          <p className="text-sm font-medium text-purple-400">View All Notifications</p>
        </div>
      </div>
    </>
  );
};

export default NotificationPanel;
