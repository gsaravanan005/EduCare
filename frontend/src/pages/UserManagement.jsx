import React, { useState, useEffect, useRef } from 'react';
import { Users, UserPlus, Trash2, Search, AlertTriangle, ShieldCheck, Edit, X, Upload } from 'lucide-react';
import { userService } from '../services/userService';
import { departmentService } from '../services/departmentService';
import { motion, AnimatePresence } from 'framer-motion';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05
    }
  }
};

const rowVariants = {
  hidden: { opacity: 0, x: -10 },
  visible: { opacity: 1, x: 0 }
};

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [deleteYear, setDeleteYear] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const [activeTab, setActiveTab] = useState('all');
  const [selectedDept, setSelectedDept] = useState('all');
  const [departments, setDepartments] = useState([]);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [editProfileImage, setEditProfileImage] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addFormData, setAddFormData] = useState({
    name: '',
    email: '',
    role: 'staff',
    password: 'educare' + Math.floor(Math.random() * 1000),
    department: '',
    hostel_block: '',
    student_type: 'hostel'
  });
  const [isCreating, setIsCreating] = useState(false);

  const loadUsers = async () => {
    try {
      setIsLoading(true);
      const data = await userService.getUsers();
      setUsers(data);
    } catch (error) {
      console.error('Failed to fetch users', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
    loadDepartments();
  }, []);

  const loadDepartments = async () => {
    try {
      const data = await departmentService.getDepartments();
      setDepartments(data);
    } catch (error) {
      console.error('Failed to load departments', error);
    }
  };

  const handleDeleteUser = async (id, name) => {
    if (window.confirm(`Are you sure you want to permanently delete user: ${name}?`)) {
      try {
        await userService.deleteUser(id);
        setUsers(users.filter(user => user._id !== id));
      } catch (error) {
        console.error('Failed to delete user', error);
      }
    }
  };

  const handleDeleteByYear = async (e) => {
    e.preventDefault();
    if (!deleteYear || deleteYear.length !== 4) return;
    if (window.confirm(`WARNING: Are you sure you want to delete ALL students from ${deleteYear}?`)) {
      try {
        setIsDeleting(true);
        await userService.deleteUsersByYear(deleteYear);
        loadUsers(); 
        setDeleteYear('');
      } catch (error) {
        console.error('Batch delete failed', error);
      } finally {
        setIsDeleting(false);
      }
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        let parsedUsers = [];
        const content = event.target.result;
        if (file.name.endsWith('.json')) parsedUsers = JSON.parse(content);
        else if (file.name.endsWith('.csv')) {
          const lines = content.split('\n').filter(line => line.trim() !== '');
          const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
          parsedUsers = lines.slice(1).map(line => {
            const values = line.split(',');
            const obj = {};
            headers.forEach((header, index) => {
              obj[header] = values[index] ? values[index].trim() : '';
            });
            return obj;
          });
        }
        await userService.bulkAddUsers(parsedUsers);
        loadUsers();
      } catch (err) {
        console.error('Upload error', err);
      } finally {
        setIsUploading(false);
      }
    };
    reader.readAsText(file);
  };

  const handleEditClick = (user) => {
    setEditingUser(user);
    setEditFormData({
      name: user.name || '',
      email: user.email || '',
      role: user.role || 'hostelstudent',
      department: user.department || '',
      hostel_block: user.hostel_block || '',
      student_type: user.student_type || '',
      parent_email: user.parent_email || '',
      password: ''
    });
    setIsEditModalOpen(true);
  };

  const submitEditUser = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const dataToSubmit = new FormData();
      Object.keys(editFormData).forEach(key => {
        if (editFormData[key]) dataToSubmit.append(key, editFormData[key]);
      });
      if (editProfileImage) dataToSubmit.append('profile_image', editProfileImage);
      await userService.updateUser(editingUser._id, dataToSubmit);
      setIsEditModalOpen(false);
      loadUsers();
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdating(false);
    }
  };

  const submitCreateUser = async (e) => {
    e.preventDefault();
    setIsCreating(true);
    try {
      await userService.createUser(addFormData);
      setIsAddModalOpen(false);
      setAddFormData({
        name: '',
        email: '',
        role: 'staff',
        password: 'educare' + Math.floor(Math.random() * 1000),
        department: '',
        hostel_block: '',
        student_type: 'hostel'
      });
      loadUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create user');
    } finally {
      setIsCreating(false);
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) || user.email.toLowerCase().includes(searchTerm.toLowerCase());
    let matchesRole = activeTab === 'all' || (activeTab === 'students' ? (user.role === 'hostelstudent' || user.role === 'dayscholar') : user.role === activeTab);
    let matchesDept = selectedDept === 'all' || user.department === selectedDept;
    return matchesSearch && matchesRole && matchesDept;
  });

  const roles = [
    { id: 'all', label: 'All Users' },
    { id: 'students', label: 'Category: Students' },
    { id: 'hostelstudent', label: 'Hostel Student' },
    { id: 'dayscholar', label: 'Day Scholar' },
    { id: 'parent', label: 'Parent' },
    { id: 'staff', label: 'Staff' },
    { id: 'warden', label: 'Warden' },
    { id: 'security', label: 'Security' },
    { id: 'admin', label: 'Admin' }
  ];

  const dropdownRoles = [
    { id: 'hostelstudent', label: 'Hostel Student' },
    { id: 'dayscholar', label: 'Day Scholar' },
    { id: 'parent', label: 'Parent' },
    { id: 'staff', label: 'Staff' },
    { id: 'warden', label: 'Warden' },
    { id: 'security', label: 'Security' },
    { id: 'admin', label: 'Admin' }
  ];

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
            <Users className="mr-3 text-purple-400" size={28} /> User Management
          </h1>
          <p className="text-slate-400 mt-1">Manage system accounts and roles.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto items-center">
          <motion.button 
            onClick={() => setIsAddModalOpen(true)}
            className="px-6 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold text-sm shadow-lg shadow-purple-500/20 flex items-center"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <UserPlus size={18} className="mr-2" /> Add User
          </motion.button>
          <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            className="input-field pl-10 h-10 py-1 text-sm bg-white/5"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>
    </motion.div>

      <motion.div className="flex flex-wrap gap-2 bg-white/5 p-2 rounded-2xl border border-white/10" variants={rowVariants}>
        {roles.slice(0, 2).concat(roles.slice(4)).map((role) => (
          <button
            key={role.id}
            onClick={() => { setActiveTab(role.id === 'students' ? 'students' : role.id); setSelectedDept('all'); }}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === role.id ? 'bg-purple-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
          >
            {role.id === 'students' ? 'Students' : role.label}
          </button>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div className="col-span-1 lg:col-span-2 glass-card overflow-hidden" variants={rowVariants}>
          <div className="p-4 border-b border-white/10"><h2 className="text-lg font-bold text-white">System Users ({filteredUsers.length})</h2></div>
          <div className="overflow-x-auto max-h-[600px]">
            <table className="w-full text-left">
              <thead className="sticky top-0 bg-slate-900 border-b border-white/10 text-slate-300">
                <tr>
                  <th className="p-4 text-sm font-semibold">User Details</th>
                  <th className="p-4 text-sm font-semibold">Role</th>
                  <th className="p-4 text-sm font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <motion.tbody variants={containerVariants} initial="hidden" animate="visible">
                {isLoading ? (
                  <tr><td colSpan="3" className="p-8 text-center text-slate-400">Loading...</td></tr>
                ) : filteredUsers.map((user) => (
                  <motion.tr key={user._id} className="border-b border-white/5 hover:bg-white/5 transition-colors" variants={rowVariants}>
                    <td className="p-4">
                      <div className="font-semibold text-white">{user.name}</div>
                      <div className="text-xs text-slate-400">{user.email}</div>
                    </td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white/10 text-slate-300 border border-white/10">{user.role}</span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => handleEditClick(user)} className="p-2 text-slate-400 hover:text-blue-400"><Edit size={18} /></button>
                        {user.role !== 'admin' && <button onClick={() => handleDeleteUser(user._id, user.name)} className="p-2 text-slate-400 hover:text-red-400"><Trash2 size={18} /></button>}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </motion.tbody>
            </table>
          </div>
        </motion.div>

        <div className="space-y-6">
          <motion.div className="glass-card p-6" variants={rowVariants}>
            <h2 className="text-lg font-bold text-white flex items-center mb-4"><Upload className="mr-2 text-blue-400" /> Bulk Import</h2>
            <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" id="bulk-upload" />
            <motion.button 
              onClick={() => fileInputRef.current?.click()} 
              disabled={isUploading}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-white shadow-lg shadow-blue-500/20"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {isUploading ? 'Uploading...' : 'Upload CSV / JSON'}
            </motion.button>
          </motion.div>

          <motion.div className="glass-card p-6" variants={rowVariants}>
            <h2 className="text-lg font-bold text-white flex items-center mb-4"><Trash2 className="mr-2 text-red-400" /> Batch Delete</h2>
            <input type="number" placeholder="Year (e.g. 2024)" value={deleteYear} onChange={(e) => setDeleteYear(e.target.value)} className="input-field mb-4" />
            <motion.button 
              onClick={handleDeleteByYear}
              className="w-full py-2.5 bg-red-600 hover:bg-red-500 rounded-xl font-bold text-white shadow-lg shadow-red-500/20"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Delete Year Batch
            </motion.button>
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {isEditModalOpen && (
          <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="glass-card w-full max-w-lg bg-slate-900 border border-white/20 overflow-hidden" initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}>
              <div className="flex justify-between items-center p-6 border-b border-white/10 bg-gradient-to-r from-blue-900/20 to-transparent">
                <h2 className="text-xl font-bold text-white">Edit User</h2>
                <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-white"><X size={24} /></button>
              </div>
              <form onSubmit={submitEditUser} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Full Name</label>
                    <input type="text" value={editFormData.name} onChange={(e) => setEditFormData({...editFormData, name: e.target.value})} className="input-field" placeholder="Name" />
                  </div>
                  <div className="col-span-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Email</label>
                    <input type="email" value={editFormData.email} onChange={(e) => setEditFormData({...editFormData, email: e.target.value})} className="input-field" placeholder="Email" />
                  </div>
                  <div className="col-span-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Role</label>
                    <select value={editFormData.role} onChange={(e) => setEditFormData({...editFormData, role: e.target.value, student_type: e.target.value === 'hostelstudent' ? 'hostel' : e.target.value === 'dayscholar' ? 'day_scholar' : null})} className="input-field">
                      {dropdownRoles.map(r => <option key={r.id} value={r.id}>{r.label}</option>)}
                    </select>
                  </div>
                  
                  <div className="col-span-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Department</label>
                    <select value={editFormData.department} onChange={(e) => setEditFormData({...editFormData, department: e.target.value})} className="input-field">
                      <option value="">Select Department</option>
                      {departments.map(dept => <option key={dept._id} value={dept.name}>{dept.name}</option>)}
                    </select>
                  </div>

                  {(editFormData.role === 'hostelstudent' || editFormData.role === 'dayscholar') && (
                    <div className="col-span-2">
                      <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Student Type (For Routing)</label>
                      <select value={editFormData.student_type} onChange={(e) => setEditFormData({...editFormData, student_type: e.target.value})} className="input-field">
                        <option value="hostel">Hostel Resident</option>
                        <option value="day_scholar">Day Scholar</option>
                      </select>
                    </div>
                  )}
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <button type="button" onClick={() => setIsEditModalOpen(false)} className="px-4 py-2 text-slate-400">Cancel</button>
                  <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-500/20">{isUpdating ? 'Saving...' : 'Save Changes'}</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}

        {isAddModalOpen && (
          <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="glass-card w-full max-w-lg bg-slate-900 border border-white/20 overflow-hidden" initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}>
              <div className="flex justify-between items-center p-6 border-b border-white/10 bg-gradient-to-r from-purple-900/20 to-transparent">
                <h2 className="text-xl font-bold text-white flex items-center">
                  <UserPlus className="mr-3 text-purple-400" /> Create New User
                </h2>
                <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-white"><X size={24} /></button>
              </div>
              <form onSubmit={submitCreateUser} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                   <div className="col-span-2">
                     <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Full Name</label>
                     <input type="text" required value={addFormData.name} onChange={(e) => setAddFormData({...addFormData, name: e.target.value})} className="input-field" placeholder="Full Name" />
                   </div>
                   <div className="col-span-2">
                     <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Email Address</label>
                     <input type="email" required value={addFormData.email} onChange={(e) => setAddFormData({...addFormData, email: e.target.value})} className="input-field" placeholder="email.YYYY@educare.com" />
                   </div>
                   <div>
                     <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Role</label>
                     <select 
                       value={addFormData.role} 
                       onChange={(e) => {
                         const role = e.target.value;
                         let student_type = null;
                         if (role === 'hostelstudent') student_type = 'hostel';
                         if (role === 'dayscholar') student_type = 'day_scholar';
                         setAddFormData({...addFormData, role, student_type});
                       }} 
                       className="input-field"
                     >
                       {dropdownRoles.map(r => <option key={r.id} value={r.id}>{r.label}</option>)}
                     </select>
                   </div>
                   <div>
                     <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Initial Password</label>
                     <input type="text" required value={addFormData.password} onChange={(e) => setAddFormData({...addFormData, password: e.target.value})} className="input-field" />
                   </div>
                   
                   <div className="col-span-2">
                     <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Department</label>
                     <select required value={addFormData.department} onChange={(e) => setAddFormData({...addFormData, department: e.target.value})} className="input-field">
                       <option value="">Select Department</option>
                       {departments.map(dept => <option key={dept._id} value={dept.name}>{dept.name}</option>)}
                     </select>
                   </div>

                   {(addFormData.role === 'hostelstudent' || addFormData.role === 'warden') && (
                     <div className="col-span-2">
                       <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Hostel Block</label>
                       <select value={addFormData.hostel_block} onChange={(e) => setAddFormData({...addFormData, hostel_block: e.target.value})} className="input-field">
                         <option value="">Select Block</option>
                         <option value="A">Block A</option>
                         <option value="B">Block B</option>
                         <option value="C">Block C</option>
                         <option value="D">Block D</option>
                       </select>
                     </div>
                   )}
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-4 py-2 text-slate-400">Cancel</button>
                  <button type="submit" className="px-6 py-2 bg-purple-600 text-white rounded-xl font-bold shadow-lg shadow-purple-500/20">{isCreating ? 'Creating...' : 'Create User'}</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default UserManagement;
