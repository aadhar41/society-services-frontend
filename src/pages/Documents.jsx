import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Modal from '../components/Modal';

const Documents = () => {
  const { selectedSociety } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // CRUD States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ title: '', category_id: '', category: '', file: null });

  useEffect(() => {
    if (selectedSociety) {
      fetchDocuments();
      fetchCategories();
    }
  }, [selectedSociety]);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/v2/complaint-categories', { params: { module: 'document' } });
      setCategories(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch categories', err);
    }
  };

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/v2/documents');
      setDocuments(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch documents', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append('title', formData.title);
    if (formData.category_id) data.append('category_id', formData.category_id);
    if (formData.category) data.append('category', formData.category);
    if (formData.file) {
      data.append('document', formData.file);
    }

    try {
      await api.post('/v2/documents', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setIsModalOpen(false);
      fetchDocuments();
    } catch (err) {
      alert('Upload failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Permanently delete this document?')) return;
    try {
      await api.delete(`/v2/documents/${id}`);
      fetchDocuments();
    } catch (err) {
      alert('Delete failed');
    }
  };

  const getFileIcon = (type) => {
    if (type?.includes('pdf')) return 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z';
    if (type?.includes('image')) return 'M4 16l4.586-4.586a1 1 0 011.414 0L14 16m-4-2l3-3m-3 3l-3-3';
    return 'M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z';
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-black text-[#2c3e50] tracking-tight">Archive</h1>
          <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Society Repository</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="clay-button bg-linear-to-r from-gray-700 to-slate-900 px-6! py-2! shadow-gray-200"
        >
          + Upload Document
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {loading ? (
            <div className="col-span-full flex justify-center py-20">
                <div className="w-12 h-12 border-4 border-gray-100 border-t-gray-600 rounded-full animate-spin shadow-inner"></div>
            </div>
        ) : documents.length > 0 ? (
          documents.map((doc) => (
            <div key={doc.id} className="clay-card p-5! group cursor-pointer hover:border-slate-300 hover:shadow-2xl transition-all duration-300 border border-white/40">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-slate-50 rounded-2xl text-slate-600 group-hover:bg-slate-900 group-hover:text-white transition-all duration-300 shadow-inner">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={getFileIcon(doc.file_type)} />
                  </svg>
                </div>
                <button onClick={(e) => { e.stopPropagation(); handleDelete(doc.id); }} className="p-1.5 text-rose-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
              <h3 className="font-black text-[#2c3e50] mb-1 truncate text-sm" title={doc.title}>{doc.title}</h3>
              <p className="text-[9px] text-gray-300 uppercase font-black tracking-widest">{doc.category?.name || doc.category || 'General'}</p>
              <div className="mt-6 flex justify-between items-center text-[10px] font-bold text-gray-400">
                <span>{new Date(doc.created_at).toLocaleDateString()}</span>
                <span className="bg-white px-2 py-0.5 rounded-lg shadow-xs uppercase tracking-tighter text-slate-600">{doc.file_type?.split('/')[1] || 'FILE'}</span>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-32 text-center opacity-30 grayscale">
            <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner animate-pulse">
               <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            </div>
            <p className="text-sm font-black text-gray-400 uppercase tracking-widest">No documents found.</p>
          </div>
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Upload Document">
        <form onSubmit={handleUpload} className="space-y-4">
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Document Title</label>
            <input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="clay-input w-full" placeholder="e.g. Society Bylaws 2024" />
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
              <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Select File</label>
              <input type="file" required onChange={e => setFormData({...formData, file: e.target.files[0]})} className="clay-input w-full text-[10px]" />
            </div>
          </div>
          <div className="pt-6 flex gap-4">
            <button type="button" onClick={() => setIsModalOpen(false)} className="clay-button bg-white text-gray-400! flex-1 border border-gray-100">Cancel</button>
            <button type="submit" className="clay-button bg-linear-to-r from-slate-700 to-slate-900 flex-1 shadow-gray-200 uppercase tracking-widest text-[10px] font-black">Upload & Index</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Documents;
