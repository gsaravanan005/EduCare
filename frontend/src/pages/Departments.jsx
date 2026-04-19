import React, { useState, useEffect } from 'react';
import { BookOpen, Plus, Trash2, X } from 'lucide-react';
import { departmentService } from '../services/departmentService';

const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newDepartment, setNewDepartment] = useState({ name: '', facultyCount: '', studentCount: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const colors = ['blue-500', 'purple-500', 'emerald-500', 'amber-500', 'rose-500', 'cyan-500'];

  const loadDepartments = async () => {
    try {
      setIsLoading(true);
      const data = await departmentService.getDepartments();
      setDepartments(data);
    } catch (error) {
      console.error('Failed to load departments', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDepartments();
  }, []);

  const handleAddDepartment = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await departmentService.createDepartment({
        name: newDepartment.name,
        facultyCount: Number(newDepartment.facultyCount),
        studentCount: Number(newDepartment.studentCount)
      });
      setIsModalOpen(false);
      setNewDepartment({ name: '', facultyCount: '', studentCount: '' });
      loadDepartments();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add department');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete ${name}?`)) {
      try {
        await departmentService.deleteDepartment(id);
        setDepartments(departments.filter(d => d._id !== id));
      } catch (err) {
        alert('Failed to delete department');
      }
    }
  };

  return (
    <div className="space-y-6 animate-fade-in relative z-10 w-full">
      <div className="flex justify-between items-end border-b border-white/10 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center">
            <BookOpen className="mr-3 text-blue-400" size={28} /> Departments
          </h1>
          <p className="text-slate-400 mt-1">Manage academic departments and faculty.</p>
        </div>
        <div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold py-2 px-4 rounded-xl flex items-center shadow-lg shadow-blue-500/30 transition-all"
          >
            <Plus size={20} className="mr-2" /> Add Department
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center text-slate-400 p-12">Loading departments...</div>
      ) : departments.length === 0 ? (
        <div className="glass-card p-12 text-center text-slate-300">
          <BookOpen size={48} className="mx-auto text-slate-500 mb-4 opacity-50" />
          <h2 className="text-xl font-bold text-white mb-2">No Departments Found</h2>
          <p className="text-slate-400">Click "Add Department" to create one.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {departments.map((dept, index) => {
            const color = colors[index % colors.length];
            // In tailwind we can't reliably build classes dynamically like border-blue-500 without safelisting.
            // But we can use style for borders or use hardcoded classes. Since colors array values are explicit strings,
            // let's just make sure they work, or map to explicit strings.
            // Wait, dynamic tailwind classes like `border-${color}` are stripped by PurgeCSS!
            // I'll provide an explicit mapping for safety in the render block instead of using template literals if possible,
            // but for simplicity let's stick to inline style for border, or just use strings.
            
            // To be safe with tailwind JIT:
            const cardClasses = [
              'border-blue-500', 'border-purple-500', 'border-emerald-500', 
              'border-amber-500', 'border-rose-500', 'border-cyan-500'
            ];
            const bgClasses = [
              'bg-blue-500/10', 'bg-purple-500/10', 'bg-emerald-500/10', 
              'bg-amber-500/10', 'bg-rose-500/10', 'bg-cyan-500/10'
            ];
            
            return (
              <div key={dept._id} className={`glass-card p-6 border-l-4 ${cardClasses[index % cardClasses.length]} relative overflow-hidden group hover:bg-white/5 transition-colors cursor-pointer flex flex-col justify-between`}>
                <div className={`absolute top-0 right-0 w-24 h-24 ${bgClasses[index % bgClasses.length]} rounded-full -translate-y-12 translate-x-12 group-hover:scale-150 transition-transform duration-500`}></div>
                
                <div className="flex justify-between items-start mb-2 relative z-10">
                  <h3 className="text-lg font-bold text-white pr-6">{dept.name}</h3>
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleDelete(dept._id, dept.name); }}
                    className="text-slate-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Delete Department"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                
                <div className="relative z-10">
                  <p className="text-sm text-slate-400 mt-2 font-medium flex items-center">
                    <span className="w-20 inline-block">Faculty:</span> 
                    <span className="text-slate-200">{dept.facultyCount}</span>
                  </p>
                  <p className="text-sm text-slate-400 mt-1 font-medium flex items-center">
                    <span className="w-20 inline-block">Students:</span> 
                    <span className="text-slate-200">{dept.studentCount}</span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Department Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md">
          <div className="glass-card ring-1 ring-white/20 shadow-[-10px_10px_40px_rgba(0,0,0,0.8)] w-full max-w-md overflow-hidden flex flex-col bg-slate-900/90 relative">
            <div className="flex justify-between items-center p-6 border-b border-white/10 bg-gradient-to-r from-blue-900/30 to-transparent">
              <h2 className="text-xl font-bold text-white flex items-center">
                <BookOpen className="mr-3 text-blue-400" size={24} /> New Department
              </h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-200 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6">
              <form onSubmit={handleAddDepartment} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-200 mb-1">Department Name</label>
                  <input 
                    type="text" 
                    value={newDepartment.name} 
                    onChange={(e) => setNewDepartment({...newDepartment, name: e.target.value})} 
                    required 
                    className="input-field" 
                    placeholder="e.g. Computer Science"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-1">Total Faculty</label>
                    <input 
                      type="number" 
                      min="0"
                      value={newDepartment.facultyCount} 
                      onChange={(e) => setNewDepartment({...newDepartment, facultyCount: e.target.value})} 
                      required 
                      className="input-field" 
                      placeholder="e.g. 12"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-1">Total Students</label>
                    <input 
                      type="number" 
                      min="0"
                      value={newDepartment.studentCount} 
                      onChange={(e) => setNewDepartment({...newDepartment, studentCount: e.target.value})} 
                      required 
                      className="input-field" 
                      placeholder="e.g. 450"
                    />
                  </div>
                </div>
                
                <div className="pt-4 border-t border-white/10 flex justify-end space-x-3">
                  <button 
                    type="button" 
                    onClick={() => setIsModalOpen(false)} 
                    className="px-4 py-2 text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-xl font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    disabled={isSubmitting} 
                    className="px-6 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:to-indigo-500 rounded-xl font-medium transition-all focus:ring-2 focus:ring-blue-500/50 disabled:opacity-50"
                  >
                    {isSubmitting ? 'Adding...' : 'Add Department'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Departments;
