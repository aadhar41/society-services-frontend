import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import SearchBar from '../components/SearchBar';

const StaffVendors = () => {
  const { selectedSociety } = useAuth();
  const [activeTab, setActiveTab] = useState('staff');
  const [data, setData] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Pagination
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(15);
  const [meta, setMeta] = useState(null);

  // CRUD States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({});

  // Reset pagination on tab change
  useEffect(() => {
    setPage(1);
    setSearch('');
    setMeta(null);
  }, [activeTab]);

  const fetchData = useCallback(async () => {
    if (!selectedSociety) return;
    setLoading(true);
    try {
      const endpoint = activeTab === 'staff' ? '/v2/staff' : '/v2/vendors';
      const res = await api.get(endpoint, { 
        params: { search, page, per_page: perPage } 
      });
      setData(res.data.data || []);
      setMeta(res.data.meta || null);
    } catch (err) {
      console.error('Failed to fetch data', err);
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [selectedSociety, activeTab, search, page, perPage]);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/v2/complaint-categories', { params: { module: 'vendor' } });
      setCategories(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch categories', err);
    }
  };

  useEffect(() => {
    fetchData();
    fetchCategories();
  }, [fetchData, activeTab]);

  const handleSearchChange = (val) => { setSearch(val); setPage(1); };
  const handlePageChange = (newPage) => setPage(newPage);
  const handlePerPageChange = (n) => { setPerPage(n); setPage(1); };

  const handleOpenModal = (item = null) => {
    setEditingItem(item);
    if (item) {
      setFormData(item);
    } else {
      if (activeTab === 'staff') {
        setFormData({ name: '', phone: '', role: '', department: '', category_id: '', salary: '', joining_date: '', status: true });
      } else {
        setFormData({ name: '', contact_person: '', phone: '', email: '', category_id: '', category: '', address: '', status: true });
      }
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const endpoint = activeTab === 'staff' ? '/v2/staff' : '/v2/vendors';
    try {
      if (editingItem) {
        await api.put(`${endpoint}/${editingItem.id}`, formData);
      } else {
        await api.post(endpoint, formData);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      alert('Operation failed: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this record?')) return;
    const endpoint = activeTab === 'staff' ? '/v2/staff' : '/v2/vendors';
    try {
      await api.delete(`${endpoint}/${id}`);
      fetchData();
    } catch (err) {
      alert('Delete failed');
    }
  };

  const handleAttendance = async (staffId, type) => {
    try {
      await api.post(`/v2/staff/${staffId}/attendance`, { type });
      alert(`${type.replace('_', ' ')} recorded!`);
      fetchData();
    } catch (err) {
      alert('Failed to record attendance');
    }
  };

  return (
    <div className="p-4 md:p-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black text-[#2c3e50] tracking-tight">Staff & Vendors</h1>
          <p className="text-sm font-bold text-orange-500 uppercase tracking-widest leading-none mt-1">Management Directory</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className={`clay-button text-white! flex items-center transition-all px-6! py-2.5! shadow-lg ${
            activeTab === 'staff' ? 'bg-linear-to-r! from-orange-500 to-rose-600 shadow-orange-100' : 'bg-linear-to-r! from-indigo-500 to-purple-600 shadow-indigo-100'
          }`}
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
          </svg>
          Add {activeTab === 'staff' ? 'Staff' : 'Vendor'}
        </button>
      </div>

      <div className="flex gap-4 mb-8">
        {['staff', 'vendors'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`clay-button px-10! py-2.5! rounded-2xl! transition-all duration-300 ${
              activeTab === tab 
                ? 'bg-white text-[#2c3e50]! shadow-md ring-2 ring-gray-100' 
                : 'bg-[#f8fafc] text-gray-400! opacity-60 hover:opacity-100'
            }`}
          >
             {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-3 mb-6">
        <SearchBar
          value={search}
          onChange={handleSearchChange}
          placeholder={`Search ${activeTab}...`}
          accentColor={activeTab === 'staff' ? 'orange' : 'indigo'}
        />
        {meta && (
          <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest whitespace-nowrap">
            {meta.total} {activeTab}
          </span>
        )}
      </div>

      <div className="clay-card p-0! overflow-hidden shadow-2xl border border-white/40">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className={`w-12 h-12 border-4 border-gray-100 rounded-full animate-spin shadow-inner ${
              activeTab === 'staff' ? 'border-t-orange-500' : 'border-t-indigo-500'
            }`}></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
             <table className="w-full text-left border-collapse">
                <thead>
                  <tr className={activeTab === 'staff' ? 'bg-orange-50/30' : 'bg-indigo-50/30'}>
                    <th className="py-5 px-6 font-black text-[10px] text-gray-500 uppercase tracking-widest">
                      {activeTab === 'staff' ? 'Staff Member' : 'Vendor Detail'}
                    </th>
                    <th className="py-5 px-6 font-black text-[10px] text-gray-500 uppercase tracking-widest">
                      {activeTab === 'staff' ? 'Role & Dept' : 'Category & Contact'}
                    </th>
                    <th className="py-5 px-6 font-black text-[10px] text-gray-500 uppercase tracking-widest">Status / {activeTab === 'staff' ? 'Attendance' : 'Rating'}</th>
                    <th className="py-5 px-6 font-black text-[10px] text-gray-500 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100/50">
                  {data.map((item) => (
                    <tr key={item.id} className={`transition-colors group ${activeTab === 'staff' ? 'hover:bg-orange-50/20' : 'hover:bg-indigo-50/20'}`}>
                      <td className="py-5 px-6">
                        <div className="flex items-center">
                          <div className={`w-10 h-10 rounded-2xl bg-white shadow-inner flex items-center justify-center mr-4 font-black border ${
                            activeTab === 'staff' ? 'text-orange-600 border-orange-50' : 'text-indigo-600 border-indigo-50'
                          }`}>
                            {item.name.charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm font-black text-[#2c3e50] leading-none mb-1">{item.name}</p>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">{item.phone}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-5 px-6">
                        {activeTab === 'staff' ? (
                          <>
                            <span className="text-xs font-bold text-gray-700 block uppercase tracking-tighter">{item.role}</span>
                            <span className="text-[10px] font-black text-orange-500 uppercase">{item.category?.name || item.category || item.department || 'General'}</span>
                          </>
                        ) : (
                          <>
                            <span className="text-xs font-bold text-gray-700 block uppercase tracking-tighter">{item.category?.name || item.category || 'N/A'}</span>
                            <span className="text-[10px] font-black text-indigo-500 uppercase italic opacity-70 cursor-help" title={item.email}>{item.contact_person || 'No Contact'}</span>
                          </>
                        )}
                      </td>
                      <td className="py-5 px-6">
                        <div className="flex items-center gap-3">
                           <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest shadow-xs ${
                             item.status ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100'
                           }`}>
                             {item.status ? 'Active' : 'Inactive'}
                           </span>
                           {activeTab === 'staff' && (
                             <span className="text-[10px] font-bold text-gray-300 italic">No logs yet</span>
                           )}
                        </div>
                      </td>
                      <td className="py-5 px-6 text-right">
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          {activeTab === 'staff' && (
                            <button 
                              onClick={() => handleAttendance(item.id, 'check_in')}
                              className="p-2 bg-emerald-50 text-emerald-600 rounded-xl shadow-xs hover:scale-110 transition-transform"
                              title="Mark Check In"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" /></svg>
                            </button>
                          )}
                          <button onClick={() => handleOpenModal(item)} className={`p-2 bg-white rounded-xl shadow-xs hover:scale-110 transition-transform ${activeTab === 'staff' ? 'text-orange-500' : 'text-indigo-500'}`}>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                          </button>
                          <button onClick={() => handleDelete(item.id)} className="p-2 bg-white text-rose-500 rounded-xl shadow-xs hover:scale-110 transition-transform">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {data.length === 0 && (
                    <tr>
                      <td colSpan="4" className="py-24 text-center">
                        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner opacity-40">
                           <svg className="w-10 h-10 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                        </div>
                        <p className="text-sm font-black text-gray-300 uppercase tracking-widest italic">No {activeTab} records found.</p>
                      </td>
                    </tr>
                  )}
                </tbody>
             </table>
          </div>
        )}
        <Pagination meta={meta} onPageChange={handlePageChange} onPerPageChange={handlePerPageChange} accentColor={activeTab === 'staff' ? 'orange' : 'indigo'} />
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingItem ? `Update ${activeTab.charAt(0).toUpperCase() + activeTab.slice(1, -1)}` : `New ${activeTab.charAt(0).toUpperCase() + activeTab.slice(1, -1)}`}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block tracking-widest">Full Name</label>
                <input required value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} className="clay-input w-full" />
              </div>
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block tracking-widest">Phone Number</label>
                <input required value={formData.phone || ''} onChange={e => setFormData({...formData, phone: e.target.value})} className="clay-input w-full" />
              </div>
           </div>

           {activeTab === 'staff' ? (
             <>
               <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block tracking-widest">Role / Designation</label>
                    <input required value={formData.role || ''} onChange={e => setFormData({...formData, role: e.target.value})} className="clay-input w-full" placeholder="e.g. Guard" />
                  </div>
                   <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block tracking-widest">Category</label>
                    <select value={formData.category_id || ''} onChange={e => setFormData({...formData, category_id: e.target.value})} className="clay-input w-full">
                      <option value="">Select Category</option>
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
               </div>
               <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block tracking-widest">Salary (Monthly)</label>
                    <input type="number" value={formData.salary || ''} onChange={e => setFormData({...formData, salary: e.target.value})} className="clay-input w-full" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block tracking-widest">Joining Date</label>
                    <input type="date" value={formData.joining_date || ''} onChange={e => setFormData({...formData, joining_date: e.target.value})} className="clay-input w-full" />
                  </div>
               </div>
             </>
           ) : (
             <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block tracking-widest">Contact Person</label>
                    <input required value={formData.contact_person || ''} onChange={e => setFormData({...formData, contact_person: e.target.value})} className="clay-input w-full" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block tracking-widest">Category</label>
                    <select required value={formData.category_id || ''} onChange={e => setFormData({...formData, category_id: e.target.value})} className="clay-input w-full">
                      <option value="">Select Category</option>
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
               </div>
               <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block tracking-widest">Email Address</label>
                  <input type="email" value={formData.email || ''} onChange={e => setFormData({...formData, email: e.target.value})} className="clay-input w-full" />
               </div>
               <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block tracking-widest">Office Address</label>
                  <textarea value={formData.address || ''} onChange={e => setFormData({...formData, address: e.target.value})} className="clay-input w-full resize-none" rows="3" />
               </div>
             </>
           )}

           <div className="flex items-center gap-2 pt-2">
             <input type="checkbox" id="status" checked={formData.status ?? true} onChange={e => setFormData({...formData, status: e.target.checked})} className="w-4 h-4 text-sky-600 border-gray-300 rounded focus:ring-sky-500" />
             <label htmlFor="status" className="text-xs font-bold text-gray-500 uppercase tracking-widest">Active Member</label>
           </div>

           <div className="pt-6 flex gap-4">
              <button type="button" onClick={() => setIsModalOpen(false)} className="clay-button bg-white !text-gray-400 flex-1 border border-gray-100 uppercase text-[10px] font-black tracking-widest">Cancel</button>
              <button 
                type="submit" 
                className={`clay-button !text-white flex-1 uppercase text-[10px] font-black tracking-widest shadow-lg ${
                  activeTab === 'staff' ? 'bg-linear-to-r from-orange-500 to-rose-600 shadow-orange-100' : 'bg-linear-to-r from-indigo-500 to-purple-600 shadow-indigo-100'
                }`}
              >
                {editingItem ? 'Update Record' : 'Save Record'}
              </button>
           </div>
        </form>
      </Modal>
    </div>
  );
};

export default StaffVendors;
