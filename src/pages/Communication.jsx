import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Modal from '../components/Modal';

const Communication = () => {
  const { selectedSociety } = useAuth();
  const [activeTab, setActiveTab] = useState('notices');
  const [data, setData] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // CRUD States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    if (selectedSociety) {
      fetchData();
      if (activeTab === 'notices') fetchCategories();
    }
  }, [selectedSociety, activeTab]);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/v2/complaint-categories', { params: { module: 'notice' } });
      setCategories(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch categories', err);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const endpoint = activeTab === 'notices' ? '/v2/notices' : '/v2/polls';
      const res = await api.get(endpoint);
      setData(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch communication data', err);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (item = null) => {
    setEditingItem(item);
    if (item) {
      setFormData(item);
    } else {
      if (activeTab === 'notices') {
        setFormData({ title: '', body: '', priority: 'normal', category_id: '', category: '' });
      } else {
        setFormData({ title: '', description: '', end_date: '', options: ['', ''] });
      }
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const endpoint = activeTab === 'notices' ? '/v2/notices' : '/v2/polls';
    try {
      if (editingItem) {
        await api.put(`${endpoint}/${editingItem.id}`, formData);
      } else {
        await api.post(endpoint, formData);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      alert('Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this item?')) return;
    const endpoint = activeTab === 'notices' ? '/v2/notices' : '/v2/polls';
    try {
      await api.delete(`${endpoint}/${id}`);
      fetchData();
    } catch (err) {
      alert('Delete failed');
    }
  };

  const handleVote = async (pollId, option) => {
    try {
      await api.post(`/v2/polls/${pollId}/vote`, { option });
      alert('Vote recorded!');
      fetchData();
    } catch (err) {
      alert('Failed to record vote');
    }
  };

  const getNoticePriority = (priority) => {
    switch (priority) {
      case 'high': return 'bg-rose-100 text-rose-600 border-rose-200';
      case 'normal': return 'bg-sky-100 text-sky-600 border-sky-200';
      default: return 'bg-gray-100 text-gray-500 border-gray-100';
    }
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-black text-[#2c3e50] tracking-tight">Broadcast</h1>
          <p className="text-sm font-bold text-indigo-500 uppercase tracking-widest">{activeTab} & Bulletins</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="clay-button bg-linear-to-r from-indigo-500 to-purple-600 px-6! py-2! shadow-indigo-200"
        >
          + Create {activeTab === 'notices' ? 'Notice' : 'Poll'}
        </button>
      </div>

      <div className="flex gap-4 mb-8">
        {['notices', 'polls'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`clay-button px-8! py-2! rounded-2xl! transition-all duration-300 ${
              activeTab === tab 
                ? 'bg-white text-indigo-600! shadow-md ring-2 ring-indigo-100' 
                : 'bg-[#f8fafc] text-gray-400! opacity-60 hover:opacity-100'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-500 rounded-full animate-spin shadow-inner"></div>
          </div>
        ) : data.length > 0 ? (
          data.map((item) => (
            <div key={item.id} className="clay-card p-6! hover:shadow-2xl transition-all group border border-white/40">
              {activeTab === 'notices' ? (
                <>
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border shadow-xs ${getNoticePriority(item.priority)}`}>
                        {item.priority}
                      </span>
                      <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">{item.category?.name || item.category || 'General'}</span>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => handleOpenModal(item)} className="p-1.5 text-indigo-400 hover:text-indigo-600 transition-colors opacity-0 group-hover:opacity-100"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                      <button onClick={() => handleDelete(item.id)} className="p-1.5 text-rose-400 hover:text-rose-600 transition-colors opacity-0 group-hover:opacity-100"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                      <span className="text-[10px] font-bold text-gray-400">{new Date(item.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <h3 className="text-xl font-black text-[#2c3e50] mb-3 group-hover:text-indigo-600 transition-colors">{item.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed whitespace-pre-wrap">{item.body}</p>
                </>
              ) : (
                <>
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h3 className="text-xl font-black text-[#2c3e50] mb-1 group-hover:text-purple-600 transition-colors">{item.title}</h3>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest italic">Closes in {Math.max(0, Math.ceil((new Date(item.end_date) - new Date()) / (1000 * 60 * 60 * 24)))} days</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => handleOpenModal(item)} className="p-1.5 text-purple-400 hover:text-purple-600 transition-colors opacity-0 group-hover:opacity-100"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                      <button onClick={() => handleDelete(item.id)} className="p-1.5 text-rose-400 hover:text-rose-600 transition-colors opacity-0 group-hover:opacity-100"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                    </div>
                  </div>
                  <p className="text-gray-500 text-sm mb-8 leading-relaxed">{item.description}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {item.options?.map((opt, i) => (
                      <button 
                        key={i} 
                        onClick={() => handleVote(item.id, opt)}
                        className="p-4 rounded-2xl bg-white border border-gray-100 font-black text-xs text-[#2c3e50] uppercase tracking-widest hover:border-purple-300 hover:bg-purple-50 hover:scale-[1.02] transition-all text-center shadow-xs"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          ))
        ) : (
          <div className="py-24 text-center opacity-40 grayscale">
            <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
               <svg className="w-12 h-12 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
            </div>
            <p className="text-sm font-black text-gray-400 uppercase tracking-widest">Quiet in {activeTab} for now.</p>
          </div>
        )}
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingItem ? `Update ${activeTab.slice(0, -1)}` : `New ${activeTab.slice(0, -1)}`}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Title</label>
            <input required value={formData.title || ''} onChange={e => setFormData({...formData, title: e.target.value})} className="clay-input w-full" />
          </div>
          
          {activeTab === 'notices' ? (
            <>
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Message Body</label>
                <textarea required rows="6" value={formData.body || ''} onChange={e => setFormData({...formData, body: e.target.value})} className="clay-input w-full resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div>
                   <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Category</label>
                   <select required value={formData.category_id || ''} onChange={e => setFormData({...formData, category_id: e.target.value})} className="clay-input w-full">
                     <option value="">Select Category</option>
                     {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                   </select>
                 </div>
                 <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Priority</label>
                    <select value={formData.priority || 'normal'} onChange={e => setFormData({...formData, priority: e.target.value})} className="clay-input w-full">
                      <option value="normal">Normal</option>
                      <option value="high">High / Urgent</option>
                    </select>
                 </div>
              </div>
            </>
          ) : (
            <>
               <div>
                <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Description</label>
                <textarea rows="3" value={formData.description || ''} onChange={e => setFormData({...formData, description: e.target.value})} className="clay-input w-full resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                   <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">End Date</label>
                   <input type="date" value={formData.end_date || ''} onChange={e => setFormData({...formData, end_date: e.target.value})} className="clay-input w-full" />
                </div>
                <div>
                   <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Options (comma separated)</label>
                   <input 
                      placeholder="Yes, No, Maybe" 
                      value={Array.isArray(formData.options) ? formData.options.join(', ') : ''} 
                      onChange={e => setFormData({...formData, options: e.target.value.split(',').map(s => s.trim())})} 
                      className="clay-input w-full" 
                    />
                </div>
              </div>
            </>
          )}

          <div className="pt-6 flex gap-4">
            <button type="button" onClick={() => setIsModalOpen(false)} className="clay-button bg-white text-gray-400! flex-1 border border-gray-100">Cancel</button>
            <button type="submit" className="clay-button bg-linear-to-r from-indigo-500 to-purple-600 flex-1 shadow-indigo-100 font-black uppercase tracking-widest text-[10px]">{editingItem ? 'Save Changes' : 'Publish'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Communication;
