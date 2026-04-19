import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import ThreeBackground from './ThreeBackground';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4 sm:p-6 lg:p-8 font-sans overflow-hidden bg-[#020617]">
      {/* Background is handled globally in App.jsx */}
      {/* Centered Floating Container */}
      <div className="flex w-full max-w-[1400px] h-[90vh] glass-container shadow-[0_0_50px_rgba(0,0,0,0.8)] ring-1 ring-white/20">
        <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
        
        <div className="flex-1 flex flex-col h-full overflow-hidden relative">
          <Navbar toggleSidebar={toggleSidebar} />
          
          <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto animate-fade-in relative z-10">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default Layout;
