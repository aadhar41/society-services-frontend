import { useState, useEffect } from 'react';
import api from '../services/api';

const AdminSocieties = () => {
  const [societies, setSocieties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showModuleModal, setShowModuleModal] = useState(false);
  const [selectedSociety, setSelectedSociety] = useState(null);
  const [allModules, setAllModules] = useState([]);
  const [societyModuleOverrides, setSocietyModuleOverrides] = useState([]);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    address_line_1: '',
    city: '',
    state: '',
    country: 'India',
    pincode: ''
  });
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedStateId, setSelectedStateId] = useState('');

  useEffect(() => {
    fetchSocieties();
    fetchInitialMasterData();
  }, []);

  const fetchInitialMasterData = async () => {
    try {
      const [countriesRes, statesRes] = await Promise.all([
        api.get('/v2/admin/master/countries'),
        api.get('/v2/admin/master/states')
      ]);
      setCountries(countriesRes.data.data);
      setStates(statesRes.data.data);
    } catch (err) {
      console.error('Failed to fetch master data', err);
    }
  };

  const handleStateChange = async (stateId, stateName) => {
    setSelectedStateId(stateId);
    setFormData({ ...formData, state: stateName, city: '' });
    try {
      const response = await api.get(`/v2/admin/master/states/${stateId}/cities`);
      setCities(response.data.data);
    } catch (err) {
      console.error('Failed to fetch cities', err);
    }
  };

  const fetchSocieties = async () => {
    try {
      const response = await api.get('/v2/admin/all-societies');
      setSocieties(response.data.data);
    } catch (err) {
      setError('Failed to fetch societies');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/v2/admin/all-societies', formData);
      setShowModal(false);
      setFormData({ name: '', address_line_1: '', city: '', state: '', country: 'India', pincode: '' });
      fetchSocieties();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create society');
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/v2/admin/all-societies/${selectedSociety.id}`, formData);
      setShowEditModal(false);
      fetchSocieties();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update society');
    }
  };

  const openModuleModal = async (society) => {
    setSelectedSociety(society);
    try {
      const [modulesRes, overridesRes] = await Promise.all([
        api.get('/v2/admin/modules'),
        api.get(`/v2/admin/societies/${society.id}/modules`)
      ]);
      setAllModules(modulesRes.data.data.modules);
      setSocietyModuleOverrides(overridesRes.data.data);
      setShowModuleModal(true);
    } catch (err) {
      setError('Failed to fetch module settings');
    }
  };

  const toggleSocietyModule = async (moduleId, currentStatus) => {
    try {
      await api.post('/v2/admin/societies/toggle-module', {
        society_id: selectedSociety.id,
        module_id: moduleId,
        is_enabled: !currentStatus
      });
      // Refresh overrides
      const response = await api.get(`/v2/admin/societies/${selectedSociety.id}/modules`);
      setSocietyModuleOverrides(response.data.data);
    } catch (err) {
      setError('Failed to update module setting');
    }
  };

  const handleDeleteSociety = async (society) => {
    if (window.confirm(`Are you sure you want to permanently delete ${society.name}? This action cannot be undone.`)) {
      try {
        await api.delete(`/v2/admin/all-societies/${society.id}`);
        fetchSocieties();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete society');
      }
    }
  };

  const openEditModal = (society) => {
    setSelectedSociety(society);
    setFormData({
      name: society.name,
      address_line_1: society.address_line_1,
      city: society.city,
      state: society.state,
      country: society.country,
      pincode: society.pincode
    });
    
    // Attempt to find state ID for city fetch
    const stateObj = states.find(s => s.state_title === society.state);
    if (stateObj) {
      handleStateChange(stateObj.id, society.state);
    }
    
    setShowEditModal(true);
  };

  if (loading) return <div className="grid grid-cols-1 md:grid-cols-3 gap-6">{[1,2,3].map(i => <div key={i} className="h-40 bg-white rounded-3xl animate-pulse"></div>)}</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800">Global Societies</h1>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-sky-600 hover:bg-sky-500 text-white px-4 py-2 rounded-xl text-sm font-bold transition-colors shadow-lg shadow-sky-500/20"
        >
          + Register Society
        </button>
      </div>

      {error && <div className="p-4 bg-red-50 text-red-500 rounded-xl border border-red-100">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {societies.map((society) => (
          <div key={society.id} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow group">
            <div className="flex justify-between items-start mb-6">
              <div className="w-12 h-12 rounded-2xl bg-sky-50 flex items-center justify-center text-sky-600 group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <button className="text-slate-300 hover:text-red-500">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
            
            <h3 className="text-lg font-bold text-slate-800 mb-1">{society.name}</h3>
            <p className="text-xs text-slate-400 mb-6">{society.city}, {society.state}</p>

            <div className="grid grid-cols-3 gap-2">
              <div className="bg-slate-50 p-3 rounded-2xl text-center">
                <div className="text-sm font-black text-slate-700">{society.users_count}</div>
                <div className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Users</div>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl text-center">
                <div className="text-sm font-black text-slate-700">{society.wings_count}</div>
                <div className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Wings</div>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl text-center">
                <div className="text-sm font-black text-slate-700">{society.units_count}</div>
                <div className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">
                  {society.settings?.is_plotted ? 'Plots' : 'Units'}
                </div>
              </div>
            </div>

            <div className="flex gap-2 p-4 pt-10 mt-auto border-t border-slate-50">
              <button 
                onClick={() => openEditModal(society)}
                className="flex-1 py-3 rounded-xl border border-slate-100 text-slate-500 font-bold hover:bg-slate-50 transition-colors"
              >
                Edit
              </button>
              <button 
                onClick={() => openModuleModal(society)}
                className="px-4 py-3 rounded-xl border border-sky-50 text-sky-400 hover:text-sky-600 hover:bg-sky-50 transition-colors"
                title="Manage Modules"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>
              </button>
              <button 
                onClick={() => handleDeleteSociety(society)}
                className="px-4 py-3 rounded-xl border border-red-50 text-red-300 hover:text-red-500 hover:bg-red-50 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              </button>
            </div>
          </div>
        ))}

        {societies.length === 0 && (
          <div className="col-span-full py-20 text-center bg-white rounded-3xl border border-dashed border-slate-300">
            <p className="text-slate-400">No societies registered in the system yet.</p>
          </div>
        )}
      </div>

      {/* Register Society Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b flex justify-between items-center bg-slate-50">
              <h2 className="text-xl font-bold text-slate-800">Register New Society</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Society Name</label>
                <input 
                  type="text" required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-700 focus:outline-hidden focus:border-sky-500 transition-colors"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  placeholder="e.g. Paradise Greens"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Address</label>
                <input 
                  type="text" required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-700 focus:outline-hidden focus:border-sky-500 transition-colors"
                  value={formData.address_line_1}
                  onChange={e => setFormData({...formData, address_line_1: e.target.value})}
                  placeholder="Street / Sector"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">State</label>
                  <select 
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-700 focus:outline-hidden focus:border-sky-500 transition-colors"
                    value={selectedStateId}
                    onChange={e => handleStateChange(e.target.value, e.target.options[e.target.selectedIndex].text)}
                  >
                    <option value="">Select State</option>
                    {states.map(state => (
                      <option key={state.id} value={state.id}>{state.state_title}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">City</label>
                  <select 
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-700 focus:outline-hidden focus:border-sky-500 transition-colors"
                    value={formData.city}
                    onChange={e => setFormData({...formData, city: e.target.value})}
                  >
                    <option value="">Select City</option>
                    {cities.map(city => (
                      <option key={city.id} value={city.name}>{city.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Country</label>
                  <select 
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-700 focus:outline-hidden focus:border-sky-500 transition-colors"
                    value={formData.country}
                    onChange={e => setFormData({...formData, country: e.target.value})}
                  >
                    <option value="">Select Country</option>
                    {countries.map(country => (
                      <option key={country.id} value={country.name}>{country.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Pincode</label>
                  <input 
                    type="text" required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-700 focus:outline-hidden focus:border-sky-500 transition-colors"
                    value={formData.pincode}
                    onChange={e => setFormData({...formData, pincode: e.target.value})}
                    placeholder="6-digit ZIP"
                  />
                </div>
              </div>
              <div className="pt-4">
                <button type="submit" className="w-full bg-slate-900 text-white font-bold py-3 rounded-2xl hover:bg-slate-800 transition-colors shadow-xl">
                  Register Society
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Society Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b flex justify-between items-center bg-slate-50">
              <h2 className="text-xl font-bold text-slate-800">Edit Society Details</h2>
              <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-slate-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Society Name</label>
                <input 
                  type="text" required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-700 focus:outline-hidden focus:border-sky-500 transition-colors"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Address</label>
                <input 
                  type="text" required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-700 focus:outline-hidden focus:border-sky-500 transition-colors"
                  value={formData.address_line_1}
                  onChange={e => setFormData({...formData, address_line_1: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">City</label>
                  <input 
                    type="text" required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-700 focus:outline-hidden focus:border-sky-500 transition-colors"
                    value={formData.city}
                    onChange={e => setFormData({...formData, city: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">State</label>
                  <input 
                    type="text" required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-700 focus:outline-hidden focus:border-sky-500 transition-colors"
                    value={formData.state}
                    onChange={e => setFormData({...formData, state: e.target.value})}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Country</label>
                  <select 
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-700 focus:outline-hidden focus:border-sky-500 transition-colors"
                    value={formData.country}
                    onChange={e => setFormData({...formData, country: e.target.value})}
                  >
                    <option value="">Select Country</option>
                    {countries.map(country => (
                      <option key={country.id} value={country.name}>{country.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Pincode</label>
                  <input 
                    type="text" required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-700 focus:outline-hidden focus:border-sky-500 transition-colors"
                    value={formData.pincode}
                    onChange={e => setFormData({...formData, pincode: e.target.value})}
                    placeholder="6-digit ZIP"
                  />
                </div>
              </div>
              <div className="pt-4">
                <button type="submit" className="w-full bg-slate-900 text-white font-bold py-3 rounded-2xl hover:bg-slate-800 transition-colors shadow-xl">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Society Modules Modal */}
      {showModuleModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b flex justify-between items-center bg-slate-50">
              <div>
                <h2 className="text-xl font-bold text-slate-800">Module Access</h2>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-tight">{selectedSociety?.name}</p>
              </div>
              <button 
                onClick={() => setShowModuleModal(false)} 
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
              {allModules.map(module => {
                const override = societyModuleOverrides.find(o => o.module_id === module.id);
                // If no override, use a default (assume enabled if active globally)
                const isEnabled = override ? !!override.is_enabled : true;
                
                return (
                  <div key={module.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 group hover:border-sky-200 transition-colors">
                    <div className="pr-4">
                      <div className="font-bold text-slate-700">{module.name}</div>
                      <div className="text-[10px] text-slate-400 font-medium leading-tight">{module.description}</div>
                    </div>
                    <button 
                      onClick={() => toggleSocietyModule(module.id, isEnabled)}
                      className={`w-12 h-6 rounded-full transition-all relative shrink-0 ${isEnabled ? 'bg-sky-500 shadow-lg shadow-sky-500/20' : 'bg-slate-300'}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all transform ${isEnabled ? 'translate-x-6' : 'translate-x-1'}`}></div>
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="p-4 bg-slate-50 border-t">
              <p className="text-[9px] text-slate-400 uppercase font-black text-center tracking-widest leading-relaxed">
                Overrides take precedence over global role defaults.<br/>
                Disabled modules will be hidden from all users of this society.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSocieties;
