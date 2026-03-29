import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import SearchBar from '../components/SearchBar';

const Infrastructure = () => {
  const { selectedSociety } = useAuth();
  const [activeTab, setActiveTab] = useState('wings');
  const [wings, setWings] = useState([]);
  const [units, setUnits] = useState([]);
  const [parking, setParking] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & pagination state per tab
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(15);
  const [meta, setMeta] = useState(null);

  // CRUD States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({});

  // Reset page to 1 when tab or search changes
  useEffect(() => {
    setPage(1);
    setSearch('');
    setMeta(null);
  }, [activeTab]);

  useEffect(() => {
    if (selectedSociety) fetchData();
  }, [selectedSociety, activeTab, search, page, perPage]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = { search, page, per_page: perPage };
      if (activeTab === 'wings') {
        const res = await api.get('/v2/wings', { params });
        setWings(res.data.data || []);
        setMeta(res.data.meta || null);
      } else if (activeTab === 'units') {
        const res = await api.get('/v2/units', { params });
        setUnits(res.data.data || []);
        setMeta(res.data.meta || null);
      } else if (activeTab === 'parking') {
        const res = await api.get('/v2/parking-slots', { params });
        setParking(res.data.data || []);
        setMeta(res.data.meta || null);
      }
    } catch (err) {
      console.error('Failed to fetch infrastructure data', err);
    } finally {
      setLoading(false);
    }
  }, [selectedSociety, activeTab, search, page, perPage]);

  const handleSearchChange = (val) => {
    setSearch(val);
    setPage(1);
  };

  const handlePageChange = (newPage) => setPage(newPage);
  const handlePerPageChange = (n) => { setPerPage(n); setPage(1); };

  const handleOpenModal = (item = null) => {
    setEditingItem(item);
    if (item) {
      setFormData(item);
    } else {
      if (activeTab === 'wings') setFormData({ name: '', code: '', total_floors: 0 });
      if (activeTab === 'units') setFormData({ wing_id: wings[0]?.id || '', unit_number: '', unit_type: 'flat', area_sqft: 0 });
      if (activeTab === 'parking') setFormData({ slot_number: '', slot_type: 'four_wheeler', location: '' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const endpoint = activeTab === 'wings' ? '/v2/wings' : (activeTab === 'units' ? '/v2/units' : '/v2/parking-slots');
    try {
      if (editingItem) {
        await api.put(`${endpoint}/${editingItem.id}`, formData);
      } else {
        await api.post(endpoint, { ...formData, society_id: selectedSociety.id });
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      alert('Operation failed: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    const endpoint = activeTab === 'wings' ? '/v2/wings' : (activeTab === 'units' ? '/v2/units' : '/v2/parking-slots');
    try {
      await api.delete(`${endpoint}/${id}`);
      fetchData();
    } catch (err) {
      alert('Delete failed: ' + (err.response?.data?.message || err.message));
    }
  };

  const currentData = activeTab === 'wings' ? wings : activeTab === 'units' ? units : parking;

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-black text-[#2c3e50] tracking-tight">Infrastructure</h1>
          <p className="text-sm font-bold text-sky-500 uppercase tracking-widest">{activeTab} Management</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="clay-button bg-linear-to-r from-sky-500 to-indigo-600 !px-6 !py-2 shadow-sky-200"
        >
          + Add {activeTab.slice(0, -1)}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-6">
        {['wings', 'units', 'parking'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`clay-button !px-6 !py-2 !rounded-2xl transition-all duration-300 ${
              activeTab === tab 
                ? 'bg-white !text-sky-600 shadow-md ring-2 ring-sky-100' 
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
          placeholder={`Search ${activeTab}...`}
          accentColor="sky"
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
            <div className="w-12 h-12 border-4 border-sky-100 border-t-sky-500 rounded-full animate-spin shadow-inner"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-sky-50/50">
                  {activeTab === 'wings' && (
                    <>
                      <th className="py-5 px-6 font-black text-[10px] text-sky-700 uppercase tracking-widest">Wing Name</th>
                      <th className="py-5 px-6 font-black text-[10px] text-sky-700 uppercase tracking-widest">Code</th>
                      <th className="py-5 px-6 font-black text-[10px] text-sky-700 uppercase tracking-widest">Floors</th>
                      <th className="py-5 px-6 font-black text-[10px] text-sky-700 uppercase tracking-widest">Status</th>
                    </>
                  )}
                  {activeTab === 'units' && (
                    <>
                      <th className="py-5 px-6 font-black text-[10px] text-sky-700 uppercase tracking-widest">Unit #</th>
                      <th className="py-5 px-6 font-black text-[10px] text-sky-700 uppercase tracking-widest">Type</th>
                      <th className="py-5 px-6 font-black text-[10px] text-sky-700 uppercase tracking-widest">Area (sqft)</th>
                      <th className="py-5 px-6 font-black text-[10px] text-sky-700 uppercase tracking-widest">Status</th>
                    </>
                  )}
                  {activeTab === 'parking' && (
                    <>
                      <th className="py-5 px-6 font-black text-[10px] text-sky-700 uppercase tracking-widest">Slot #</th>
                      <th className="py-5 px-6 font-black text-[10px] text-sky-700 uppercase tracking-widest">Type</th>
                      <th className="py-5 px-6 font-black text-[10px] text-sky-700 uppercase tracking-widest">Location</th>
                      <th className="py-5 px-6 font-black text-[10px] text-sky-700 uppercase tracking-widest">Status</th>
                    </>
                  )}
                  <th className="py-5 px-6 font-black text-[10px] text-sky-700 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100/50">
                {activeTab === 'wings' && wings.map((wing) => (
                  <tr key={wing.id} className="hover:bg-sky-50/30 transition-colors group">
                    <td className="py-5 px-6 text-sm font-bold text-[#2c3e50]">{wing.name}</td>
                    <td className="py-5 px-6 text-xs font-bold text-sky-600">{wing.code || '-'}</td>
                    <td className="py-5 px-6 text-xs text-gray-500 font-medium">{wing.total_floors}</td>
                    <td className="py-5 px-6">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tight ${
                        wing.status ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                      }`}>
                        {wing.status ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-5 px-6 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => handleOpenModal(wing)} className="p-2 bg-white text-sky-500 rounded-lg shadow-xs hover:scale-110 transition-transform"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                        <button onClick={() => handleDelete(wing.id)} className="p-2 bg-white text-rose-500 rounded-lg shadow-xs hover:scale-110 transition-transform"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {activeTab === 'units' && units.map((unit) => (
                  <tr key={unit.id} className="hover:bg-sky-50/30 transition-colors group">
                    <td className="py-5 px-6 text-sm font-bold text-[#2c3e50]">{unit.unit_number}</td>
                    <td className="py-5 px-6 text-xs font-bold text-indigo-600 uppercase tracking-tighter">{unit.unit_type}</td>
                    <td className="py-5 px-6 text-xs text-gray-500 font-medium">{unit.area_sqft}</td>
                    <td className="py-5 px-6">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tight ${
                        unit.status ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                      }`}>
                        {unit.status ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-5 px-6 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => handleOpenModal(unit)} className="p-2 bg-white text-sky-500 rounded-lg shadow-xs hover:scale-110 transition-transform"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                        <button onClick={() => handleDelete(unit.id)} className="p-2 bg-white text-rose-500 rounded-lg shadow-xs hover:scale-110 transition-transform"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {activeTab === 'parking' && parking.map((slot) => (
                  <tr key={slot.id} className="hover:bg-sky-50/30 transition-colors group">
                    <td className="py-5 px-6 text-sm font-bold text-[#2c3e50]">{slot.slot_number}</td>
                    <td className="py-5 px-6 text-[10px] font-black text-amber-600 uppercase tracking-widest">{slot.slot_type.replace('_', ' ')}</td>
                    <td className="py-5 px-6 text-xs text-gray-500 font-medium">{slot.location || '-'}</td>
                    <td className="py-5 px-6">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tight ${
                        slot.status ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                      }`}>
                        {slot.status ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-5 px-6 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => handleOpenModal(slot)} className="p-2 bg-white text-sky-500 rounded-lg shadow-xs hover:scale-110 transition-transform"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                        <button onClick={() => handleDelete(slot.id)} className="p-2 bg-white text-rose-500 rounded-lg shadow-xs hover:scale-110 transition-transform"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {currentData.length === 0 && (
              <div className="py-20 text-center">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
                  <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2-2v7m16 0a2 2 0 01-2 2H6a2 2 0 01-2-2m16 0l-1.586-1.586a2 2 0 00-2.828 0L12 14l-4.586-4.586a2 2 0 00-2.828 0L3 11" /></svg>
                </div>
                <p className="text-sm font-bold text-gray-400 uppercase tracking-widest italic">No records found.</p>
              </div>
            )}
          </div>
        )}
        <Pagination meta={meta} onPageChange={handlePageChange} onPerPageChange={handlePerPageChange} accentColor="sky" />
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingItem ? `Edit ${activeTab.slice(0, -1)}` : `Add New ${activeTab.slice(0, -1)}`}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {activeTab === 'wings' && (
            <>
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Wing Name</label>
                <input 
                  required
                  value={formData.name || ''} 
                  onChange={e => setFormData({...formData, name: e.target.value})} 
                  className="clay-input w-full" 
                  placeholder="e.g. Wing A"
                />
              </div>
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Short Code</label>
                <input 
                  value={formData.code || ''} 
                  onChange={e => setFormData({...formData, code: e.target.value})} 
                  className="clay-input w-full" 
                  placeholder="e.g. WA"
                />
              </div>
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Floors</label>
                <input 
                  type="number"
                  value={formData.total_floors || 0} 
                  onChange={e => setFormData({...formData, total_floors: parseInt(e.target.value)})} 
                  className="clay-input w-full" 
                />
              </div>
            </>
          )}

          {activeTab === 'units' && (
            <>
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Select Wing</label>
                <select 
                  required
                  value={formData.wing_id || ''} 
                  onChange={e => setFormData({...formData, wing_id: e.target.value})} 
                  className="clay-input w-full"
                >
                  <option value="">Select Wing</option>
                  {wings.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Unit Number</label>
                <input 
                  required
                  value={formData.unit_number || ''} 
                  onChange={e => setFormData({...formData, unit_number: e.target.value})} 
                  className="clay-input w-full" 
                  placeholder="e.g. 101"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Unit Type</label>
                  <select 
                    value={formData.unit_type || 'flat'} 
                    onChange={e => setFormData({...formData, unit_type: e.target.value})} 
                    className="clay-input w-full"
                  >
                    <option value="flat">Flat</option>
                    <option value="shop">Shop</option>
                    <option value="office">Office</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Area (sqft)</label>
                  <input 
                    type="number"
                    value={formData.area_sqft || 0} 
                    onChange={e => setFormData({...formData, area_sqft: parseFloat(e.target.value)})} 
                    className="clay-input w-full" 
                  />
                </div>
              </div>
            </>
          )}

          {activeTab === 'parking' && (
            <>
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Slot Number</label>
                <input 
                  required
                  value={formData.slot_number || ''} 
                  onChange={e => setFormData({...formData, slot_number: e.target.value})} 
                  className="clay-input w-full" 
                  placeholder="e.g. P101"
                />
              </div>
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Slot Type</label>
                <select 
                  value={formData.slot_type || 'four_wheeler'} 
                  onChange={e => setFormData({...formData, slot_type: e.target.value})} 
                  className="clay-input w-full"
                >
                  <option value="four_wheeler">Four Wheeler</option>
                  <option value="two_wheeler">Two Wheeler</option>
                  <option value="visitor">Visitor</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Location / Note</label>
                <input 
                  value={formData.location || ''} 
                  onChange={e => setFormData({...formData, location: e.target.value})} 
                  className="clay-input w-full" 
                  placeholder="e.g. Basement 1"
                />
              </div>
            </>
          )}

          <div className="pt-4 flex gap-3">
            <button 
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="clay-button bg-white !text-gray-400 flex-1 border border-gray-100"
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="clay-button bg-linear-to-r from-sky-500 to-indigo-600 flex-1 shadow-sky-100"
            >
              {editingItem ? 'Update' : 'Save'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Infrastructure;
