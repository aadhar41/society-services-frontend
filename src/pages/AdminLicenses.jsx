import { useState, useEffect } from 'react';
import api from '../services/api';

const AdminLicenses = () => {
  const [licenses, setLicenses] = useState([
    { id: 1, name: 'Starter', slug: 'starter', max_societies: 1, description: 'Ideal for single society management.' },
    { id: 2, name: 'Pro', slug: 'pro', max_societies: 5, description: 'For professionals managing multiple societies.' },
    { id: 3, name: 'Enterprise', slug: 'enterprise', max_societies: 9999, description: 'Unlimited societies for large organizations.' },
  ]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800">License Management</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {licenses.map((license) => (
          <div key={license.id} className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-200 relative overflow-hidden group">
            <div className={`absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 rounded-full opacity-10 blur-2xl transition-all duration-500 group-hover:scale-150 ${
              license.slug === 'enterprise' ? 'bg-purple-500' : 
              license.slug === 'pro' ? 'bg-sky-500' : 'bg-slate-500'
            }`}></div>
            
            <div className={`inline-flex px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-4 ${
              license.slug === 'enterprise' ? 'bg-purple-100 text-purple-600' : 
              license.slug === 'pro' ? 'bg-sky-100 text-sky-600' : 'bg-slate-100 text-slate-600'
            }`}>
              {license.slug}
            </div>

            <h3 className="text-3xl font-black text-slate-800 mb-2">{license.name}</h3>
            <p className="text-sm text-slate-400 mb-8 leading-relaxed font-semibold">{license.description}</p>

            <div className="space-y-4 mb-8">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                </div>
                <span className="text-sm font-bold text-slate-600">
                  {license.max_societies === 9999 ? 'Unlimited' : license.max_societies} {license.max_societies === 1 ? 'Society' : 'Societies'}
                </span>
              </div>
              <div className="flex items-center gap-3 opacity-50">
                <div className="w-8 h-8 rounded-full bg-slate-50 text-slate-400 flex items-center justify-center">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <span className="text-sm font-bold text-slate-400 italic font-mono tracking-tighter">Priority Support</span>
              </div>
            </div>

            <button className="w-full py-4 rounded-2xl border-2 border-slate-100 text-slate-400 font-bold hover:bg-slate-50 hover:border-slate-200 transition-all active:scale-95">
              Edit Tier
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminLicenses;
