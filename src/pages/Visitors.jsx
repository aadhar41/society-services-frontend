import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import SearchBar from '../components/SearchBar';

const Visitors = () => {
  const { selectedSociety } = useAuth();
  const [visitors, setVisitors] = useState([]);
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Pagination
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(15);
  const [meta, setMeta] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');

  // CRUD States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '', unit_id: '', purpose: 'guest', expected_at: '' });

  useEffect(() => {
    if (selectedSociety) {
      fetchVisitors();
      fetchUnits();
    }
  }, [selectedSociety, search, page, perPage, filterStatus]);

  const fetchVisitors = useCallback(async () => {
    setLoading(true);
    try {
      const params = { search, page, per_page: perPage };
      if (filterStatus) params.status = filterStatus;
      const res = await api.get('/v2/visitors', { params });
      setVisitors(res.data.data || []);
      setMeta(res.data.meta || null);
    } catch (err) {
      console.error('Failed to fetch visitors', err);
    } finally {
      setLoading(false);
    }
  }, [selectedSociety, search, page, perPage, filterStatus]);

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

  const handlePreApprove = async (e) => {
    e.preventDefault();
    try {
      await api.post('/v2/visitors/pre-approve', formData);
      setIsModalOpen(false);
      fetchVisitors();
    } catch (err) {
      alert('Pre-approval failed');
    }
  };

  const handleCheckIn = async (visitor) => {
    try {
      await api.post('/v2/visitors/check-in', { visitor_id: visitor.id });
      fetchVisitors();
    } catch (err) {
      alert('Check-in failed');
    }
  };

  const handleCheckOut = async (id) => {
    try {
      await api.put(`/v2/visitors/${id}/check-out`);
      fetchVisitors();
    } catch (err) {
      alert('Check-out failed');
    }
  };

  const deleteVisitor = async (id) => {
    if (!window.confirm('Delete log?')) return;
    try {
      await api.delete(`/v2/visitors/${id}`);
      fetchVisitors();
    } catch (err) {
      alert('Cannot delete visitor log.');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'checked_in': return 'bg-sky-100 text-sky-600';
      case 'checked_out': return 'bg-gray-100 text-gray-600';
      case 'approved': return 'bg-emerald-100 text-emerald-600';
      case 'pending': return 'bg-amber-100 text-amber-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-black text-[#2c3e50] tracking-tight">Security</h1>
          <p className="text-sm font-bold text-emerald-500 uppercase tracking-widest">Visitor Log & Pre-approvals</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="clay-button bg-linear-to-r from-emerald-500 to-teal-600 !px-6 !py-2 shadow-emerald-200"
        >
          + Pre-approve Guest
        </button>
      </div>

      {/* Search + Status filter */}
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <SearchBar
          value={search}
          onChange={handleSearchChange}
          placeholder="Search visitors by name or phone..."
          accentColor="emerald"
        />
        <select
          value={filterStatus}
          onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}
          className="text-xs font-bold text-gray-500 bg-white border border-gray-100 rounded-2xl px-3 py-2 shadow-xs focus:outline-none focus:ring-2 focus:ring-emerald-100"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="checked_in">Checked In</option>
          <option value="checked_out">Checked Out</option>
        </select>
        {meta && (
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest whitespace-nowrap">
            {meta.total} visitor{meta.total !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      <div className="clay-card !p-0 overflow-hidden shadow-2xl border border-white/40">
        <div className="p-6 border-b border-gray-100/50 flex justify-between items-center bg-emerald-50/30">
          <h2 className="text-sm font-black text-[#2c3e50] uppercase tracking-widest">Live Activity</h2>
          <span className="text-[10px] font-bold text-emerald-600 bg-white px-3 py-1 rounded-lg shadow-xs">Total: {meta?.total ?? visitors.length}</span>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-12 h-12 border-4 border-emerald-100 border-t-emerald-500 rounded-full animate-spin shadow-inner"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50">
                  <th className="py-4 px-6 font-black text-[10px] text-gray-400 uppercase tracking-widest">Visitor Info</th>
                  <th className="py-4 px-6 font-black text-[10px] text-gray-400 uppercase tracking-widest">Unit & Purpose</th>
                  <th className="py-4 px-6 font-black text-[10px] text-gray-400 uppercase tracking-widest">Status</th>
                  <th className="py-4 px-6 font-black text-[10px] text-gray-400 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100/50">
                {visitors.map((visitor) => (
                  <tr key={visitor.id} className="hover:bg-emerald-50/20 transition-colors group">
                    <td className="py-4 px-6">
                      <div className="flex items-center">
                        <div className="w-10 h-10 rounded-2xl bg-white shadow-inner flex items-center justify-center mr-4 text-emerald-600 font-black border border-emerald-50 overflow-hidden">
                          {visitor.photo ? <img src={visitor.photo} className="w-full h-full object-cover" /> : visitor.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-black text-[#2c3e50] leading-none mb-1">{visitor.name}</p>
                          <p className="text-[10px] font-bold text-gray-400 uppercase">{visitor.phone}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-xs font-bold text-indigo-600 block leading-none mb-1">Unit {visitor.unit?.unit_number}</span>
                      <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">{visitor.purpose}</span>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${getStatusColor(visitor.status)} shadow-xs inline-block`}>
                        {visitor.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {visitor.status === 'approved' && (
                          <button onClick={() => handleCheckIn(visitor)} className="px-3 py-1.5 bg-sky-50 text-sky-600 rounded-xl text-[10px] font-black uppercase hover:bg-sky-600 hover:text-white transition-all shadow-sm">Check In</button>
                        )}
                        {visitor.status === 'checked_in' && (
                          <button onClick={() => handleCheckOut(visitor.id)} className="px-3 py-1.5 bg-rose-50 text-rose-600 rounded-xl text-[10px] font-black uppercase hover:bg-rose-600 hover:text-white transition-all shadow-sm">Check Out</button>
                        )}
                        <button onClick={() => deleteVisitor(visitor.id)} className="p-2 bg-white text-gray-300 rounded-xl shadow-xs hover:text-rose-500 hover:scale-110 transition-all"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {visitors.length === 0 && (
              <div className="py-24 text-center">
                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                  <svg className="w-10 h-10 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                </div>
                <p className="text-sm font-black text-gray-400 uppercase tracking-widest italic">No visitor logs today.</p>
              </div>
            )}
          </div>
        )}
        <Pagination meta={meta} onPageChange={handlePageChange} onPerPageChange={handlePerPageChange} accentColor="emerald" />
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Pre-approve Guest"
      >
        <form onSubmit={handlePreApprove} className="space-y-4">
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Guest Name</label>
            <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="clay-input w-full" placeholder="John Doe" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Phone Number</label>
              <input value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="clay-input w-full" placeholder="+91..." />
            </div>
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Check-in Date</label>
              <input type="date" value={formData.expected_at} onChange={e => setFormData({...formData, expected_at: e.target.value})} className="clay-input w-full" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Visiting Unit</label>
              <select required value={formData.unit_id} onChange={e => setFormData({...formData, unit_id: e.target.value})} className="clay-input w-full">
                <option value="">Select Unit</option>
                {units.map(u => <option key={u.id} value={u.id}>{u.unit_number}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Purpose</label>
              <select value={formData.purpose} onChange={e => setFormData({...formData, purpose: e.target.value})} className="clay-input w-full">
                <option value="guest">Guest / Relative</option>
                <option value="delivery">Delivery</option>
                <option value="service">Service / Repair</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
          <div className="pt-6 flex gap-4">
            <button type="button" onClick={() => setIsModalOpen(false)} className="clay-button bg-white !text-gray-400 flex-1 border border-gray-100">Discard</button>
            <button type="submit" className="clay-button bg-linear-to-r from-emerald-500 to-teal-600 flex-1 shadow-emerald-100 uppercase tracking-widest text-[10px] font-black">Generate Entry Code</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Visitors;
