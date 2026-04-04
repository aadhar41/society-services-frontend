import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import SearchBar from '../components/SearchBar';

const Complaints = () => {
  const { selectedSociety } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [categories, setCategories] = useState([]);
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Pagination
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [meta, setMeta] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');

  // CRUD States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    if (selectedSociety) {
      fetchComplaints();
      fetchAuxData();
    }
  }, [selectedSociety, search, page, perPage, filterStatus]);

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const params = { search, page, per_page: perPage };
      if (filterStatus) params.status = filterStatus;
      const res = await api.get('/v2/complaints', { params });
      setComplaints(res.data.data || []);
      setMeta(res.data.meta || null);
    } catch (err) {
      console.error('Failed to fetch complaints', err);
    } finally {
      setLoading(false);
    }
  }, [selectedSociety, search, page, perPage, filterStatus]);

  const fetchAuxData = async () => {
    try {
      const [catRes, unitRes] = await Promise.all([
        api.get('/v2/complaint-categories', { params: { module: 'complaint' } }),
        api.get('/v2/units'),
      ]);
      setCategories(catRes.data.data || []);
      setUnits(unitRes.data.data || []);
    } catch (err) {
      console.error('Failed to fetch aux data', err);
    }
  };

  const handleSearchChange = (val) => { setSearch(val); setPage(1); };
  const handlePageChange = (newPage) => setPage(newPage);
  const handlePerPageChange = (n) => { setPerPage(n); setPage(1); };

  const handleOpenModal = (item = null) => {
    setEditingItem(item);
    setFormData(item || { title: '', description: '', category_id: '', unit_id: '', priority: 'medium', status: 'open' });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await api.put(`/v2/complaints/${editingItem.id}`, formData);
      } else {
        await api.post('/v2/complaints', formData);
      }
      setIsModalOpen(false);
      fetchComplaints();
    } catch (err) {
      alert('Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this complaint?')) return;
    try {
      await api.delete(`/v2/complaints/${id}`);
      fetchComplaints();
    } catch (err) {
      alert('Delete failed');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'open': return 'bg-sky-100 text-sky-600';
      case 'in_progress': return 'bg-amber-100 text-amber-600';
      case 'resolved': return 'bg-emerald-100 text-emerald-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-black text-[#2c3e50] tracking-tight">Helpdesk</h1>
          <p className="text-sm font-bold text-sky-500 uppercase tracking-widest">Complaints & Grievances</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="clay-button bg-linear-to-r from-sky-500 to-indigo-600 !px-6 !py-2 shadow-sky-200"
        >
          + Raise New Ticket
        </button>
      </div>

      {/* Search + Filter row */}
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <SearchBar
          value={search}
          onChange={handleSearchChange}
          placeholder="Search tickets, titles..."
          accentColor="sky"
        />
        <select
          value={filterStatus}
          onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}
          className="text-xs font-bold text-gray-500 bg-white border border-gray-100 rounded-2xl px-3 py-2 shadow-xs focus:outline-none focus:ring-2 focus:ring-sky-100"
        >
          <option value="">All Statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
        {meta && (
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest whitespace-nowrap">
            {meta.total} ticket{meta.total !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {loading ? (
          <div className="col-span-full flex justify-center py-20">
            <div className="w-12 h-12 border-4 border-sky-100 border-t-sky-500 rounded-full animate-spin shadow-inner"></div>
          </div>
        ) : complaints.length > 0 ? (
          complaints.map((complaint) => (
            <div key={complaint.id} className="clay-card !p-6 hover:shadow-2xl transition-all duration-300 group border border-white/40">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black text-gray-300 tracking-widest">#{complaint.ticket_number}</span>
                  <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${getStatusColor(complaint.status)} shadow-xs`}>
                    {complaint.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleOpenModal(complaint)} className="p-1.5 bg-white text-sky-500 rounded-lg shadow-xs hover:scale-110"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                  <button onClick={() => handleDelete(complaint.id)} className="p-1.5 bg-white text-rose-500 rounded-lg shadow-xs hover:scale-110"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                </div>
              </div>
              <h3 className="text-lg font-black text-[#2c3e50] mb-2 group-hover:text-sky-600 transition-colors">{complaint.title}</h3>
              <p className="text-gray-500 text-sm mb-6 line-clamp-2 leading-relaxed">{complaint.description}</p>
              
              <div className="flex justify-between items-center pt-4 border-t border-gray-100/50 text-[10px] font-bold uppercase tracking-tight text-gray-400">
                <div className="flex items-center">
                  <div className="w-8 h-8 rounded-xl bg-white shadow-inner flex items-center justify-center text-sky-500 font-black mr-3 border border-sky-50">
                    {complaint.unit?.unit_number?.charAt(0) || 'U'}
                  </div>
                  <div>
                    <span className="text-indigo-600 block leading-none mb-0.5">Unit {complaint.unit?.unit_number}</span>
                    <span className="text-[8px] tracking-widest">{complaint.category?.name || 'General'}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`block leading-none mb-0.5 ${complaint.priority === 'urgent' ? 'text-rose-500' : 'text-amber-500'}`}>{complaint.priority} Priority</span>
                  <span>{new Date(complaint.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-32 text-center opacity-50 grayscale">
            <div className="w-24 h-24 bg-gray-100 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-inner animate-pulse">
              <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
            <p className="text-sm font-black text-gray-400 uppercase tracking-widest">No active grievances.</p>
          </div>
        )}
      </div>

      {/* Pagination below the grid */}
      <div className="mt-4">
        <Pagination meta={meta} onPageChange={handlePageChange} onPerPageChange={handlePerPageChange} accentColor="sky" />
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingItem ? 'Update Ticket' : 'Raise Complaint'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Subject / Title</label>
            <input required value={formData.title || ''} onChange={e => setFormData({...formData, title: e.target.value})} className="clay-input w-full" placeholder="Brief summary of the issue" />
          </div>
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Description</label>
            <textarea required rows="4" value={formData.description || ''} onChange={e => setFormData({...formData, description: e.target.value})} className="clay-input w-full resize-none" placeholder="Provide detailed information..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Category</label>
              <select required value={formData.category_id || ''} onChange={e => setFormData({...formData, category_id: e.target.value})} className="clay-input w-full">
                <option value="">Select</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Priority</label>
              <select value={formData.priority || 'medium'} onChange={e => setFormData({...formData, priority: e.target.value})} className="clay-input w-full">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Relating to Unit</label>
            <select required value={formData.unit_id || ''} onChange={e => setFormData({...formData, unit_id: e.target.value})} className="clay-input w-full">
              <option value="">Choose Unit</option>
              {units.map(u => <option key={u.id} value={u.id}>{u.unit_number}</option>)}
            </select>
          </div>
          {editingItem && (
             <div>
               <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Status</label>
               <select value={formData.status || 'open'} onChange={e => setFormData({...formData, status: e.target.value})} className="clay-input w-full">
                 <option value="open">Open</option>
                 <option value="in_progress">In Progress</option>
                 <option value="resolved">Resolved</option>
                 <option value="closed">Closed / Invalid</option>
               </select>
             </div>
          )}
          <div className="pt-6 flex gap-4">
            <button type="button" onClick={() => setIsModalOpen(false)} className="clay-button bg-white !text-gray-400 flex-1 border border-gray-100">Cancel</button>
            <button type="submit" className="clay-button bg-linear-to-r from-sky-500 to-indigo-600 flex-1 shadow-sky-100">{editingItem ? 'Update Ticket' : 'Post Ticket'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Complaints;
