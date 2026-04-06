import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Modal from '../components/Modal';

const Accounting = () => {
  const { user, selectedSociety } = useAuth();
  const [activeTab, setActiveTab] = useState('invoices');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // CRUD States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState(''); // 'generate_invoices', 'record_payment', 'edit_account'
  const [formData, setFormData] = useState({});
  const [units, setUnits] = useState([]);
  const [accounts, setAccounts] = useState([]);

  const tabs = [
    { id: 'invoices', label: 'Invoices', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
    { id: 'payments', label: 'Payments', icon: 'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z' },
    { id: 'ledger', label: 'Ledger', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5S19.832 5.477 21 6.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
    { id: 'reports', label: 'Reports', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
  ];

  useEffect(() => {
    if (selectedSociety) {
      fetchAccountingData();
      fetchAuxData();
    }
  }, [selectedSociety, activeTab]);

  const fetchAccountingData = async () => {
    setLoading(true);
    try {
      let endpoint = '';
      switch (activeTab) {
        case 'invoices': endpoint = '/v2/accounting/invoices'; break;
        case 'payments': endpoint = '/v2/accounting/payments'; break;
        case 'ledger': endpoint = '/v2/accounting/accounts'; break;
        case 'reports': endpoint = '/v2/accounting/reports/defaulters'; break;
        default: endpoint = '/v2/accounting/invoices';
      }
      const res = await api.get(endpoint);
      setData(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch accounting data', err);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchAuxData = async () => {
    try {
      const [unitsRes, accountsRes] = await Promise.all([
        api.get('/v2/units'),
        api.get('/v2/accounting/accounts')
      ]);
      setUnits(unitsRes.data.data || []);
      setAccounts(accountsRes.data.data || []);
    } catch (err) {
      console.error('Failed to fetch aux data', err);
    }
  };

  const handleOpenModal = (type, item = null) => {
    setModalType(type);
    if (type === 'generate_invoices') {
      setFormData({ billing_month: new Date().toISOString().slice(0, 7), due_date: new Date(new Date().setDate(new Date().getDate() + 15)).toISOString().slice(0, 10) });
    } else if (type === 'record_payment') {
      setFormData({ unit_id: '', amount: 0, payment_method: 'online', payment_type: 'maintenance', payment_date: new Date().toISOString().slice(0, 10), transaction_reference: '', attachment: null });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modalType === 'generate_invoices') {
        await api.post('/v2/accounting/invoices/generate', formData);
      } else if (modalType === 'record_payment') {
        const data = new FormData();
        Object.keys(formData).forEach(key => {
          if (formData[key] !== null && formData[key] !== undefined) {
             data.append(key, formData[key]);
          }
        });
        await api.post('/v2/accounting/payments', data, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
      }
      setIsModalOpen(false);
      fetchAccountingData();
    } catch (err) {
      alert('Operation failed: ' + (err.response?.data?.message || err.message));
    }
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-black text-[#2c3e50] tracking-tight">Accounting</h1>
          <p className="text-sm font-bold text-sky-500 uppercase tracking-widest">Financial Operations</p>
        </div>
        <div className="flex gap-2">
          {activeTab === 'invoices' && (
            <button 
              onClick={() => handleOpenModal('generate_invoices')}
              className="clay-button bg-linear-to-r from-sky-500 to-indigo-600 !px-6 !py-2 shadow-sky-200"
            >
              Generate Monthly Invoices
            </button>
          )}
          {activeTab === 'payments' && (
            <button 
              onClick={() => handleOpenModal('record_payment')}
              className="clay-button bg-linear-to-r from-emerald-500 to-teal-600 !px-6 !py-2 shadow-emerald-200"
            >
              Record New Payment
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`clay-card !p-6 flex flex-col items-center justify-center transition-all duration-300 ${
              activeTab === tab.id 
                ? 'bg-white !text-sky-600 shadow-xl ring-2 ring-sky-100 scale-105' 
                : 'bg-[#f8fafc] text-gray-400 opacity-70 hover:opacity-100'
            }`}
          >
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-3 transition-colors shadow-inner ${
              activeTab === tab.id ? 'bg-sky-500 text-white shadow-sky-200' : 'bg-white text-gray-300'
            }`}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d={tab.icon} />
              </svg>
            </div>
            <span className="font-black text-xs uppercase tracking-widest">{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="clay-card !p-0 overflow-hidden shadow-2xl border border-white/40">
        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/30">
          <h2 className="text-sm font-black text-sky-700 uppercase tracking-widest">{activeTab} Ledger</h2>
          <div className="flex gap-2">
            <button className="p-2 hover:bg-white rounded-lg transition-colors text-gray-400" title="Refresh">
               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
            </button>
            <button className="p-2 hover:bg-white rounded-lg transition-colors text-gray-400" title="Export">
               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-12 h-12 border-4 border-sky-100 border-t-sky-500 rounded-full animate-spin shadow-inner"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            {activeTab === 'invoices' && (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-sky-50/30">
                    <th className="py-4 px-6 font-black text-[10px] text-sky-700 uppercase tracking-widest">Invoice #</th>
                    <th className="py-4 px-6 font-black text-[10px] text-sky-700 uppercase tracking-widest">Unit</th>
                    <th className="py-4 px-6 font-black text-[10px] text-sky-700 uppercase tracking-widest">Amount</th>
                    <th className="py-4 px-6 font-black text-[10px] text-sky-700 uppercase tracking-widest">Due Date</th>
                    <th className="py-4 px-6 font-black text-[10px] text-sky-700 uppercase tracking-widest">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100/50">
                  {data.map((invoice) => (
                    <tr key={invoice.id} className="hover:bg-sky-50/20 transition-colors">
                      <td className="py-4 px-6 text-sm font-bold text-[#2c3e50]">{invoice.invoice_number}</td>
                      <td className="py-4 px-6 text-xs text-indigo-600 font-bold tracking-tighter">{invoice.unit?.unit_number}</td>
                      <td className="py-4 px-6 text-sm font-black text-[#2c3e50]">₹{parseFloat(invoice.total_amount).toLocaleString()}</td>
                      <td className="py-4 px-6 text-[10px] font-bold text-gray-400 uppercase">{new Date(invoice.due_date).toLocaleDateString()}</td>
                      <td className="py-4 px-6">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tight shadow-xs ${
                          invoice.status === 'paid' ? 'bg-emerald-50 text-emerald-600' : 
                          invoice.status === 'overdue' ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'
                        }`}>
                          {invoice.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeTab === 'payments' && (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-emerald-50/30">
                    <th className="py-4 px-6 font-black text-[10px] text-emerald-700 uppercase tracking-widest">Transaction ID</th>
                    <th className="py-4 px-6 font-black text-[10px] text-emerald-700 uppercase tracking-widest">Amount</th>
                    <th className="py-4 px-6 font-black text-[10px] text-emerald-700 uppercase tracking-widest">Date</th>
                    <th className="py-4 px-6 font-black text-[10px] text-emerald-700 uppercase tracking-widest">Type / Method</th>
                    <th className="py-4 px-6 font-black text-[10px] text-emerald-700 uppercase tracking-widest">Unit</th>
                    <th className="py-4 px-6 font-black text-[10px] text-emerald-700 uppercase tracking-widest">Doc</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100/50">
                  {data.map((payment) => (
                    <tr key={payment.id} className="hover:bg-emerald-50/20 transition-colors">
                      <td className="py-4 px-6 text-xs font-bold text-[#2c3e50]">{payment.transaction_reference || 'REF-'+payment.id}</td>
                      <td className="py-4 px-6 text-sm font-black text-emerald-600">₹{parseFloat(payment.amount).toLocaleString()}</td>
                      <td className="py-4 px-6 text-[10px] font-bold text-gray-400 uppercase">{new Date(payment.payment_date).toLocaleDateString()}</td>
                      <td className="py-4 px-6">
                        <div className="flex flex-col gap-1">
                          <span className="text-[9px] font-black uppercase text-sky-600 tracking-tighter">{payment.payment_type || 'maintenance'}</span>
                          <span className="px-2 py-0.5 bg-white border border-gray-100 rounded text-[10px] font-black uppercase tracking-widest text-[#2c3e50] w-fit">{payment.payment_method}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-xs font-bold text-indigo-500">{payment.unit?.unit_number || 'N/A'}</td>
                      <td className="py-4 px-6">
                        {payment.attachment_path ? (
                          <a 
                            href={`${import.meta.env.VITE_API_BASE_URL.replace('/api', '')}/storage/${payment.attachment_path}`} 
                            target="_blank" 
                            rel="noreferrer"
                            className="p-2 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition-colors inline-block shadow-xs"
                            title="View Attachment"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.414a4 4 0 00-5.656-5.656l-6.415 6.414a6 6 0 108.486 8.486L20.5 13" />
                            </svg>
                          </a>
                        ) : (
                          <span className="text-gray-200">
                             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeTab === 'ledger' && (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-indigo-50/30">
                    <th className="py-4 px-6 font-black text-[10px] text-indigo-700 uppercase tracking-widest">Account Name</th>
                    <th className="py-4 px-6 font-black text-[10px] text-indigo-700 uppercase tracking-widest">Code</th>
                    <th className="py-4 px-6 font-black text-[10px] text-indigo-700 uppercase tracking-widest">Account Group</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100/50">
                  {data.map((account) => (
                    <tr key={account.id} className="hover:bg-indigo-50/20 transition-colors">
                      <td className="py-4 px-6 text-sm font-bold text-[#2c3e50]">{account.name}</td>
                      <td className="py-4 px-6 text-xs font-bold text-sky-600 uppercase italic leading-none">{account.code}</td>
                      <td className="py-4 px-6 transition-colors">
                        <span className="px-3 py-1 bg-white border border-indigo-50 rounded-lg text-[10px] font-black text-indigo-400 uppercase tracking-tighter shadow-xs">
                            {account.account_group?.name || 'Unassigned'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeTab === 'reports' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-8 bg-gray-50/10">
                {['Trial Balance', 'Balance Sheet', 'Profit & Loss', 'Defaulters List'].map(report => (
                    <div key={report} className="clay-card !bg-white/60 border border-white/50 flex justify-between items-center group cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                        <div className="flex items-center">
                            <div className="w-12 h-12 bg-white rounded-2xl shadow-inner mr-5 text-sky-600 flex items-center justify-center group-hover:bg-sky-500 group-hover:text-white transition-all duration-300">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <span className="font-black text-sm tracking-tight text-[#2c3e50] uppercase">{report}</span>
                        </div>
                        <div className="w-8 h-8 rounded-full border border-gray-100 flex items-center justify-center text-gray-300 group-hover:border-sky-500 group-hover:text-sky-500 transition-all">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7" /></svg>
                        </div>
                    </div>
                ))}
              </div>
            )}
            {data.length === 0 && activeTab !== 'reports' && (
              <div className="py-32 text-center opacity-50 grayscale">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner animate-pulse">
                  <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <p className="text-sm font-black text-gray-400 uppercase tracking-widest">No financial records found.</p>
              </div>
            )}
          </div>
        )}
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={modalType === 'generate_invoices' ? 'Generate Monthly Invoices' : 'Record New Payment'}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          {modalType === 'generate_invoices' && (
            <>
              <div className="bg-sky-50 p-4 rounded-2xl border border-sky-100/50 mb-4">
                <p className="text-[10px] font-black text-sky-700 leading-tight uppercase tracking-tight">
                  This will generate invoices for all active units based on their assigned charge heads.
                </p>
              </div>
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">Billing Month</label>
                <input 
                  type="month"
                  required
                  value={formData.billing_month || ''} 
                  onChange={e => setFormData({...formData, billing_month: e.target.value})} 
                  className="clay-input w-full" 
                />
              </div>
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">Due Date</label>
                <input 
                  type="date"
                  required
                  value={formData.due_date || ''} 
                  onChange={e => setFormData({...formData, due_date: e.target.value})} 
                  className="clay-input w-full" 
                />
              </div>
            </>
          )}

          {modalType === 'record_payment' && (
            <>
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">Select Unit</label>
                <select 
                  required
                  value={formData.unit_id || ''} 
                  onChange={e => setFormData({...formData, unit_id: e.target.value})} 
                  className="clay-input w-full"
                >
                  <option value="">Choose Unit</option>
                  {units.map(u => <option key={u.id} value={u.id}>{u.unit_number} ({u.owner_name || 'Owner'})</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">Amount Paid (₹)</label>
                <input 
                  type="number"
                  required
                  value={formData.amount || 0} 
                  onChange={e => setFormData({...formData, amount: parseFloat(e.target.value)})} 
                  className="clay-input w-full text-xl font-black text-[#2c3e50]" 
                  placeholder="0.00"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">Payment Date</label>
                  <input 
                    type="date"
                    required
                    value={formData.payment_date || ''} 
                    onChange={e => setFormData({...formData, payment_date: e.target.value})} 
                    className="clay-input w-full" 
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">Method</label>
                  <select 
                    value={formData.payment_method || 'online'} 
                    onChange={e => setFormData({...formData, payment_method: e.target.value})} 
                    className="clay-input w-full"
                  >
                    <option value="online">Online / UPI</option>
                    <option value="cheque">Cheque</option>
                    <option value="cash">Cash</option>
                    <option value="bank_transfer">Bank Transfer</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">Ref # / ID</label>
                <input 
                  value={formData.transaction_reference || ''} 
                  onChange={e => setFormData({...formData, transaction_reference: e.target.value})} 
                  className="clay-input w-full" 
                  placeholder="TXN12345678"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                {user?.is_superadmin && (
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">Payment Type</label>
                    <select 
                      value={formData.payment_type || 'maintenance'} 
                      onChange={e => setFormData({...formData, payment_type: e.target.value})} 
                      className="clay-input w-full"
                    >
                      <option value="maintenance">Maintenance Bill</option>
                      <option value="road_construction">Road Construction</option>
                      <option value="event">Event / Function</option>
                      <option value="security">Security Deposit</option>
                      <option value="other">Other / Misc</option>
                    </select>
                  </div>
                )}
                <div className={user?.is_superadmin ? '' : 'col-span-2'}>
                  <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">Attachment</label>
                  <input 
                    type="file"
                    onChange={e => setFormData({...formData, attachment: e.target.files[0]})} 
                    className="clay-input w-full !py-1.5 text-[10px]" 
                  />
                </div>
              </div>
            </>
          )}

          <div className="pt-6 flex gap-4">
            <button 
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="clay-button bg-white !text-gray-400 flex-1 border border-gray-100"
            >
              Cancel
            </button>
            <button 
              type="submit"
              className={`clay-button flex-1 shadow-lg ${modalType === 'generate_invoices' ? 'bg-linear-to-r from-sky-500 to-indigo-600 shadow-sky-100' : 'bg-linear-to-r from-emerald-500 to-teal-600 shadow-emerald-100'}`}
            >
              Confirm & Post
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Accounting;
