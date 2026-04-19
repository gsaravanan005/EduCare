import React, { useState, useEffect } from 'react';
import { History, Search, FileText, CheckCircle, Clock } from 'lucide-react';
import { complaintService } from '../services/complaintService';

const ComplaintHistory = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [historyData, setHistoryData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await complaintService.getComplaints();
        setHistoryData(data);
      } catch (error) {
        console.error('Failed to fetch complaint history', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const filteredData = historyData.filter(item => 
    item.category.toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item._id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 border-b border-white/10 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center">
            <History className="mr-3 text-purple-400" size={28} /> 
            Complaint History
          </h1>
          <p className="text-slate-400 mt-1">Track the status of your reported issues.</p>
        </div>
        
        <div className="relative w-full sm:w-64">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-slate-400" />
          </div>
          <input
            type="text"
            className="input-field pl-10 h-10 py-1 text-sm bg-transparent"
            placeholder="Search tickets..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 border-b border-white/10">
                <th className="p-4 text-sm font-semibold text-slate-300">ID</th>
                <th className="p-4 text-sm font-semibold text-slate-300">Issue Summary</th>
                <th className="p-4 text-sm font-semibold text-slate-300">Category</th>
                <th className="p-4 text-sm font-semibold text-slate-300">Date/Time</th>
                <th className="p-4 text-sm font-semibold text-slate-300">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredData.map((item) => (
                <tr key={item._id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4 text-sm font-semibold text-white">{item._id.substring(18).toUpperCase()}</td>
                  <td className="p-4">
                    <div className="flex flex-col">
                      <div className="flex items-center">
                        <FileText size={16} className="text-slate-400 mr-2" />
                        <span className="text-sm font-medium text-slate-200">{item.description?.substring(0, 40) || 'No description provided'}{item.description?.length > 40 ? '...' : ''}</span>
                        {item.attachment && (
                          <a 
                            href={`http://localhost:5000${item.attachment}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="ml-3 text-purple-400 hover:text-purple-300 flex items-center text-xs font-semibold"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <span className="bg-purple-900/30 px-2 py-0.5 rounded-full border border-primary-100 flex items-center">
                              📸 View Photo
                            </span>
                          </a>
                        )}
                      </div>
                      <span className="text-xs text-slate-400 mt-1 pl-6">Loc: {item.location} | {item.priority} Priority</span>
                    </div>
                  </td>
                  <td className="p-4 text-sm text-slate-300 font-medium">{item.category}</td>
                  <td className="p-4 text-sm text-slate-300">{new Date(item.created_at).toLocaleString()}</td>
                  <td className="p-4">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${
                      item.status === 'Resolved' 
                        ? 'bg-green-500/20 border-green-500/30 text-green-300' 
                        : 'bg-amber-500/20 border-amber-500/30 text-amber-300'
                    }`}>
                      {item.status === 'Resolved' ? <CheckCircle size={12} className="mr-1" /> : <Clock size={12} className="mr-1" />}
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {isLoading ? (
            <div className="p-8 text-center text-slate-400 flex flex-col items-center">
              <div className="h-6 w-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mb-2"></div>
              Loading history...
            </div>
          ) : filteredData.length === 0 ? (
            <div className="p-8 text-center text-slate-400">
              No matching records found.
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default ComplaintHistory;
