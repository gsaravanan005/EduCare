import React from 'react';
import { motion } from 'framer-motion';

const itemVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  visible: { opacity: 1, scale: 1, y: 0 }
};

const DashboardCard = ({ title, value, icon: Icon, colorClass, trend }) => {
  return (
    <motion.div 
      className="glass-card p-6 flex items-start justify-between group cursor-pointer"
      variants={itemVariants}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
    >
      <div>
        <h3 className="text-slate-400 font-medium text-sm mb-1">{title}</h3>
        <p className="text-3xl font-bold text-white tracking-tight">{value}</p>
        
        {trend && (
          <p className={`text-xs mt-2 font-medium flex items-center ${trend.isPositive ? 'text-green-500' : 'text-red-500'}`}>
            <span>{trend.isPositive ? '↑' : '↓'} {trend.value}%</span>
            <span className="text-slate-400 ml-1 font-normal">vs last month</span>
          </p>
        )}
      </div>
      
      <motion.div 
        className={`w-12 h-12 rounded-xl flex items-center justify-center ${colorClass} shadow-lg transition-all duration-300`}
        whileHover={{ scale: 1.1, rotate: 5 }}
      >
        {Icon && <Icon className="text-white drop-shadow-md" size={24} />}
      </motion.div>
    </motion.div>
  );
};

export default DashboardCard;
