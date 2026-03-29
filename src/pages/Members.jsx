import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import SearchBar from '../components/SearchBar';

const Members = () => {
  const { selectedSociety } = useAuth();
  const [activeTab, setActiveTab] = useState('residents');
  const [data, setData] = useState([]);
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
  const [units, setUnits] = useState([]);

  // Reset pagination on tab change
  useEffect(() => {
    setPage(1);
    setSearch('');
    setMeta(null);
  }, [activeTab]);

  useEffect(() => {
    if (selectedSociety) {
      fetchData();
      fetchUnits();
    }
  }, [selectedSociety, activeTab, search, page, perPage]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const endpoint = activeTab === 'residents' ? '/v2/members' : '/v2/staff';
      const res = await api.get(endpoint, { params: { search, page, per_page: perPage } });
      setData(res.data.data || []);
      setMeta(res.data.meta || null);
    } catch (err) {
      console.error('Failed to fetch members data', err);
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [selectedSociety, activeTab, search, page, perPage]);

  const fetchUnits = async () => {
    try {
      const res = await api.get('/v2/units');
      setUnits(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch units', err);
    }
  };

  const handleSearchChange = (val) => { setSearch(val); setPage(1); };
  const handlePageChange = (newPage) => setPage(newPage);
  const handlePerPageChange = (n) => { setPerPage(n); setPage(1); };

  const handleOpenModal = (item = null) => {
    setEditingItem(item);
    if (item) {
      setFormData(item);
    } else {
      if (activeTab === 'residents') {
        setFormData({ name: '', email: '', phone: '', member_type: 'owner', unit_id: '' });
      } else {
        setFormData({ name: '', phone: '', role: 'guard', salary: 0 });
      }
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const endpoint = activeTab === 'residents' ? '/v2/members' : '/v2/staff';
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
    if (!window.confirm('Are you sure?')) return;
    const endpoint = activeTab === 'residents' ? '/v2/members' : '/v2/staff';
    try {
      await api.delete(`${endpoint}/${id}`);
      fetchData();
    } catch (err) {
      alert('Delete failed');
    }
  };

  const handleAttendance = async (staffId) => {
    try {
      await api.post(`/v2/staff/${staffId}/attendance`, { status: 'present' });
      alert('Attendance marked!');
    } catch (err) {
      alert('Failed to mark attendance');
    }
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-black text-[#2c3e50] tracking-tight">Community</h1>
          <p className="text-sm font-bold text-cyan-500 uppercase tracking-widest">{activeTab} Directory</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="clay-button bg-linear-to-r from-cyan-500 to-blue-600 !px-6 !py-2 shadow-cyan-200"
        >
          + Add {activeTab === 'residents' ? 'Resident' : 'Staff'}
        </button>
      </div>

      <div className="flex gap-4 mb-8">
        {['residents', 'staff'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`clay-button !px-8 !py-2 !rounded-2xl transition-all duration-300 ${
              activeTab === tab 
                ? 'bg-white !text-cyan-600 shadow-md ring-2 ring-cyan-100' 
                : 'bg-[#f8fafc] !text-gray-400 opacity-60 hover:opacity-100'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-3 mb-4">
        <SearchBar
          value={search}
          onChange={handleSearchChange}
          placeholder={`Search ${activeTab === 'residents' ? 'residents' : 'staff'}...`}
          accentColor="cyan"
        />
        {meta && (
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest whitespace-nowrap">
            {meta.total} result{meta.total !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      <div className="clay-card !p-0 overflow-hidden shadow-2xl border border-white/40">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-12 h-12 border-4 border-cyan-100 border-t-cyan-500 rounded-full animate-spin shadow-inner"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-cyan-50/50">
                  <th className="py-5 px-6 font-black text-[10px] text-cyan-700 uppercase tracking-widest">Name & Info</th>
                  {activeTab === 'residents' && <th className="py-5 px-6 font-black text-[10px] text-cyan-700 uppercase tracking-widest">Unit & Type</th>}
                  {activeTab === 'staff' && <th className="py-5 px-6 font-black text-[10px] text-cyan-700 uppercase tracking-widest">Role & Salary</th>}
                  <th className="py-5 px-6 font-black text-[10px] text-cyan-700 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100/50">
                {data.map((item) => (
                  <tr key={item.id} className="hover:bg-cyan-50/30 transition-colors group">
                    <td className="py-5 px-6">
                      <div className="flex items-center">
                        <div className="w-10 h-10 rounded-2xl bg-white shadow-inner flex items-center justify-center mr-4 text-cyan-600 font-black border border-cyan-50">
                          {item.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-black text-[#2c3e50] leading-none mb-1">{item.name}</p>
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">{item.phone || item.email || 'No contact'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-5 px-6">
                      {activeTab === 'residents' ? (
                        <>
                          <span className="text-xs font-bold text-indigo-600 block">{item.units?.[0]?.unit_number || 'No Unit'}</span>
                          <span className="text-[10px] font-black text-gray-400 uppercase">{item.member_type}</span>
                        </>
                      ) : (
                        <>
                          <span className="text-xs font-bold text-emerald-600 block uppercase tracking-tighter">{item.role}</span>
                          <span className="text-[10px] font-black text-gray-400">₹{item.salary} / mo</span>
                        </>
                      )}
                    </td>
                    <td className="py-5 px-6 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {activeTab === 'staff' && (
                          <button onClick={() => handleAttendance(item.id)} className="p-2 bg-emerald-50 text-emerald-600 rounded-lg shadow-xs hover:scale-110 transition-transform" title="Mark Attendance"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></button>
                        )}
                        <button onClick={() => handleOpenModal(item)} className="p-2 bg-white text-cyan-500 rounded-lg shadow-xs hover:scale-110 transition-transform"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                        <button onClick={() => handleDelete(item.id)} className="p-2 bg-white text-rose-500 rounded-lg shadow-xs hover:scale-110 transition-transform"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data.length === 0 && (
              <div className="py-24 text-center">
                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                  <svg className="w-10 h-10 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                </div>
                <p className="text-sm font-black text-gray-400 uppercase tracking-widest italic">No {activeTab} records found.</p>
              </div>
            )}
          </div>
        )}
        <Pagination meta={meta} onPageChange={handlePageChange} onPerPageChange={handlePerPageChange} accentColor="cyan" />
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingItem ? `Edit ${activeTab.slice(0, -1)}` : `Add New ${activeTab.slice(0, -1)}`}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Full Name</label>
            <input required value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} className="clay-input w-full" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Phone</label>
              <input value={formData.phone || ''} onChange={e => setFormData({...formData, phone: e.target.value})} className="clay-input w-full" />
            </div>
            {activeTab === 'residents' ? (
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Email</label>
                <input required type="email" value={formData.email || ''} onChange={e => setFormData({...formData, email: e.target.value})} className="clay-input w-full" />
              </div>
            ) : (
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Salary</label>
                <input type="number" value={formData.salary || 0} onChange={e => setFormData({...formData, salary: e.target.value})} className="clay-input w-full" />
              </div>
            )}
          </div>

          {activeTab === 'residents' ? (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Member Type</label>
                <select value={formData.member_type || 'owner'} onChange={e => setFormData({...formData, member_type: e.target.value})} className="clay-input w-full">
                  <option value="owner">Owner</option>
                  <option value="tenant">Tenant</option>
                  <option value="family_member">Family Member</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Unit</label>
                <select value={formData.unit_id || ''} onChange={e => setFormData({...formData, unit_id: e.target.value})} className="clay-input w-full">
                  <option value="">Select Unit</option>
                  {units.map(u => <option key={u.id} value={u.id}>{u.unit_number}</option>)}
                </select>
              </div>
            </div>
          ) : (
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Role</label>
              <input required value={formData.role || ''} onChange={e => setFormData({...formData, role: e.target.value})} className="clay-input w-full" placeholder="e.g. Security Guard" />
            </div>
          )}

          <div className="pt-4 flex gap-3">
            <button type="button" onClick={() => setIsModalOpen(false)} className="clay-button bg-white !text-gray-400 flex-1 border border-gray-100">Cancel</button>
            <button type="submit" className="clay-button bg-linear-to-r from-cyan-500 to-blue-600 flex-1 shadow-cyan-100">{editingItem ? 'Update' : 'Save'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Members;
