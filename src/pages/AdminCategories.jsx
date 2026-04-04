import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Modal from '../components/Modal';
import SearchBar from '../components/SearchBar';

const AdminCategories = () => {
  const { selectedSociety, selectSociety, user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [societies, setSocieties] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [filterModule, setFilterModule] = useState('');

  // CRUD States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '', module: 'complaint' });

  const fetchSocieties = useCallback(async () => {
    try {
      const res = await api.get('/v2/admin/all-societies');
      setSocieties(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch societies', err);
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    if (!selectedSociety) return;
    setLoading(true);
    try {
      const params = { search };
      if (filterModule) params.module = filterModule;
      const res = await api.get('/v2/complaint-categories', { 
        params,
        headers: { 'X-Society-Id': selectedSociety.id }
      });
      setCategories(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch categories', err);
    } finally {
      setLoading(false);
    }
  }, [selectedSociety, search, filterModule]);

  useEffect(() => {
    fetchSocieties();
  }, [fetchSocieties]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleOpenModal = (item = null) => {
    setEditingItem(item);
    setFormData(item || { name: '', description: '', module: 'complaint' });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSociety) return alert('Please select a society first');
    try {
      const headers = { 'X-Society-Id': selectedSociety.id };
      if (editingItem) {
        await api.put(`/v2/complaint-categories/${editingItem.id}`, formData, { headers });
      } else {
        await api.post('/v2/complaint-categories', formData, { headers });
      }
      setIsModalOpen(false);
      fetchCategories();
    } catch (err) {
      alert('Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category? This may affect items using it.')) return;
    try {
      await api.delete(`/v2/complaint-categories/${id}`, { 
        headers: { 'X-Society-Id': selectedSociety.id } 
      });
      fetchCategories();
    } catch (err) {
      alert('Delete failed');
    }
  };

  const getModuleColor = (mod) => {
    switch (mod) {
      case 'complaint': return 'bg-sky-50 text-sky-600 border-sky-100';
      case 'notice': return 'bg-indigo-50 text-indigo-600 border-indigo-100';
      case 'document': return 'bg-slate-50 text-slate-600 border-slate-100';
      case 'vendor': return 'bg-orange-50 text-orange-600 border-orange-100';
      case 'asset': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      default: return 'bg-gray-50 text-gray-600 border-gray-100';
    }
  };

  return (
    <div className="animate-in fade-in duration-500 p-4 md:p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-black text-[#2c3e50] tracking-tight">Category Master</h1>
          <p className="text-sm font-bold text-sky-500 uppercase tracking-widest leading-none mt-1">Universal Classifications</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="clay-button bg-linear-to-r from-sky-500 to-indigo-600 px-6! py-2.5! shadow-sky-200 text-white! font-black uppercase tracking-widest text-[10px]"
        >
          + Add New Category
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-6 mb-10">
        <div className="flex-1 min-w-[300px]">
          <label className="text-[10px] font-black uppercase text-slate-400 ml-4 mb-2 block tracking-widest">Search Master</label>
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Filter by name or description..."
            accentColor="sky"
          />
        </div>
        
        <div className="flex gap-4 items-end">
          <div className="flex flex-col min-w-[240px]">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-4 mb-2 block tracking-widest">Target Society</label>
            <select 
              value={selectedSociety?.id || ''}
              onChange={(e) => {
                const society = societies.find(s => s.id === parseInt(e.target.value));
                selectSociety(society);
              }}
              className="clay-input text-[11px] font-black uppercase tracking-widest py-3! w-full cursor-pointer appearance-none bg-white"
            >
              <option value="">-- Choose Society --</option>
              {societies.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col min-w-[180px]">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-4 mb-2 block tracking-widest">Module</label>
            <select 
              value={filterModule}
              onChange={(e) => setFilterModule(e.target.value)}
              className="clay-input text-[11px] font-black uppercase tracking-widest py-3! w-full cursor-pointer appearance-none bg-white"
            >
              <option value="">All Contexts</option>
              <option value="complaint">Complaints</option>
              <option value="notice">Notices</option>
              <option value="document">Documents</option>
              <option value="vendor">Vendors</option>
              <option value="asset">Assets</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
           <div className="col-span-full flex justify-center py-20">
             <div className="w-12 h-12 border-4 border-sky-100 border-t-sky-500 rounded-full animate-spin shadow-inner"></div>
           </div>
        ) : !selectedSociety ? (
          <div className="col-span-full py-32 text-center">
            <div className="w-20 h-20 bg-sky-50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner opacity-40">
               <svg className="w-10 h-10 text-sky-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
            </div>
            <p className="text-sm font-black text-sky-300 uppercase tracking-widest italic">Please select a society to manage its categories.</p>
          </div>
        ) : categories.length > 0 ? (
          categories.map((cat) => (
            <div key={cat.id} className="clay-card p-6! group hover:shadow-2xl transition-all duration-300 border border-white/40">
              <div className="flex justify-between items-start mb-4">
                <span className={`px-2.5 py-1 rounded-xl text-[9px] font-black uppercase tracking-widest border shadow-xs ${getModuleColor(cat.module)}`}>
                  {cat.module}
                </span>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                   <button onClick={() => handleOpenModal(cat)} className="p-1.5 bg-white text-sky-500 rounded-xl shadow-xs hover:scale-110"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                   <button onClick={() => handleDelete(cat.id)} className="p-1.5 bg-white text-rose-500 rounded-xl shadow-xs hover:scale-110"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                </div>
              </div>
              <h3 className="text-xl font-black text-[#2c3e50] mb-2 group-hover:text-sky-600 transition-colors uppercase tracking-tight">{cat.name}</h3>
              <p className="text-gray-400 text-sm leading-relaxed mb-4 line-clamp-2">{cat.description || 'No description provided.'}</p>
              <div className="pt-4 border-t border-gray-50 flex justify-between items-center text-[10px] font-bold text-gray-300">
                <span>SLA: {cat.sla_hours}hrs</span>
                <span>{new Date(cat.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-32 text-center">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner opacity-40">
               <svg className="w-10 h-10 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
            </div>
            <p className="text-sm font-black text-gray-300 uppercase tracking-widest italic">No categories found in this section.</p>
          </div>
        )
}
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingItem ? 'Edit Category' : 'Create Category'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block tracking-widest">Category Name</label>
            <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="clay-input w-full" placeholder="e.g. Plumbing, IT Support, Bylaws" />
          </div>
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block tracking-widest">Description</label>
            <textarea rows="3" value={formData.description || ''} onChange={e => setFormData({...formData, description: e.target.value})} className="clay-input w-full resize-none" placeholder="Details about this classification..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block tracking-widest">Module</label>
              <select value={formData.module} onChange={e => setFormData({...formData, module: e.target.value})} className="clay-input w-full">
                <option value="complaint">Complaint</option>
                <option value="notice">Notice</option>
                <option value="document">Document</option>
                <option value="vendor">Vendor</option>
                <option value="asset">Asset</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block tracking-widest">SLA Hours</label>
              <input type="number" value={formData.sla_hours || 48} onChange={e => setFormData({...formData, sla_hours: e.target.value})} className="clay-input w-full" />
            </div>
          </div>
          <div className="pt-6 flex gap-4">
            <button type="button" onClick={() => setIsModalOpen(false)} className="clay-button bg-white text-gray-400! flex-1 border border-gray-100 uppercase text-[10px] font-black tracking-widest">Cancel</button>
            <button type="submit" className="clay-button bg-linear-to-r from-sky-500 to-indigo-600 flex-1 shadow-sky-100 text-white! uppercase text-[10px] font-black tracking-widest">{editingItem ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminCategories;
