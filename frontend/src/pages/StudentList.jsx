import React, { useState, useEffect } from 'react';
import { Users, Search, GraduationCap, Phone, Mail, Home } from 'lucide-react';
import { userService } from '../services/userService';
import { motion } from 'framer-motion';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 }
};

const StudentList = () => {
  const [students, setStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [filterBlock, setFilterBlock] = useState('all');

  useEffect(() => {
    const loadStudents = async () => {
      try {
        const data = await userService.getUsers();
        // Filter for students only
        const studentData = data.filter(u => u.role === 'hostelstudent' || u.role === 'dayscholar');
        setStudents(studentData);
      } catch (error) {
        console.error('Failed to fetch students', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadStudents();
  }, []);

  const filteredStudents = students.filter(student => {
    const matchesSearch = 
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      student.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBlock = filterBlock === 'all' || student.hostel_block === filterBlock;
    return matchesSearch && matchesBlock;
  });

  return (
    <motion.div 
      className="space-y-6"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 border-b border-white/10 pb-4" variants={itemVariants}>
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center">
            <GraduationCap className="mr-3 text-purple-400" size={28} /> Student Registry
          </h1>
          <p className="text-slate-400 mt-1">Directory of all students currently enrolled in the campus system.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <select 
            className="input-field py-2 text-sm bg-white/5"
            value={filterBlock}
            onChange={(e) => setFilterBlock(e.target.value)}
          >
            <option value="all">All Blocks</option>
            <option value="A">Block A</option>
            <option value="B">Block B</option>
            <option value="C">Block C</option>
            <option value="D">Block D</option>
            <option value="none">Day Scholar</option>
          </select>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              className="input-field pl-10 h-10 py-1 text-sm bg-white/5"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          Array(6).fill(0).map((_, i) => (
            <div key={i} className="glass-card p-6 h-48 animate-pulse bg-white/5" />
          ))
        ) : filteredStudents.length === 0 ? (
          <div className="col-span-full py-20 text-center text-slate-500 font-bold uppercase tracking-widest italic">
            No students found matching your criteria.
          </div>
        ) : filteredStudents.map((student) => (
          <motion.div 
            key={student._id} 
            className="glass-card p-6 hover:shadow-purple-500/10 transition-all border-l-4 border-l-purple-500 group"
            variants={itemVariants}
            whileHover={{ y: -5, backgroundColor: 'rgba(255,255,255,0.05)' }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-purple-500/20">
                {student.name[0]}
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${student.role === 'hostelstudent' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'}`}>
                {student.role === 'hostelstudent' ? 'Hostelite' : 'Day Scholar'}
              </span>
            </div>
            
            <h3 className="text-lg font-bold text-white group-hover:text-purple-400 transition-colors uppercase tracking-tight">{student.name}</h3>
            
            <div className="mt-4 space-y-2">
              <div className="flex items-center text-xs text-slate-400 font-medium">
                <Mail size={14} className="mr-2 opacity-50" />
                {student.email}
              </div>
              <div className="flex items-center text-xs text-slate-400 font-medium">
                <Home size={14} className="mr-2 opacity-50" />
                {student.role === 'hostelstudent' ? `Hostel Block: ${student.hostel_block || 'N/A'}` : 'N/A'}
              </div>
              {student.parent_email && (
                <div className="flex items-center text-xs text-slate-400 font-medium">
                  <Users size={14} className="mr-2 opacity-50" />
                  Parent: {student.parent_email}
                </div>
              )}
            </div>
            
            <div className="mt-6 pt-4 border-t border-white/5 flex justify-between items-center">
               <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic opacity-50">Resident Status: Active</span>
               <button className="text-[10px] font-black text-purple-400 uppercase tracking-widest hover:text-purple-300 transition-colors">View Profile</button>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default StudentList;
