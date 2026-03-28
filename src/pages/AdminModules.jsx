import { useState, useEffect } from 'react';
import api from '../services/api';

const AdminModules = () => {
  const [data, setData] = useState({ modules: [], roles: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await api.get('/v2/admin/modules');
      setData(response.data.data);
    } catch (err) {
      setError('Failed to fetch module settings');
    } finally {
      setLoading(false);
    }
  };

  const toggleGlobal = async (module) => {
    try {
      await api.post(`/v2/admin/modules/${module.id}/toggle-global`);
      fetchData();
    } catch (err) {
      setError('Failed to toggle global status');
    }
  };

  const toggleRole = async (roleId, moduleId, currentStatus) => {
    try {
      await api.post('/v2/admin/modules/toggle-role', {
        role_id: roleId,
        module_id: moduleId,
        is_enabled: !currentStatus
      });
      fetchData();
    } catch (err) {
      setError('Failed to toggle role setting');
    }
  };

  if (loading) return <div className="animate-pulse space-y-4">{[1,2,3].map(i => <div key={i} className="h-40 bg-white rounded-3xl"></div>)}</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800">System Modules</h1>
        <div className="text-xs font-bold text-slate-400 uppercase tracking-widest bg-slate-100 px-3 py-1 rounded-full">
          Global Configuration
        </div>
      </div>

      {error && <div className="p-4 bg-red-50 text-red-500 rounded-xl border border-red-100">{error}</div>}

      <div className="grid grid-cols-1 gap-6">
        {/* Modules Table */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h2 className="font-bold text-slate-700">Available Features</h2>
          </div>
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase font-black tracking-widest">
              <tr>
                <th className="px-6 py-4">Module Name</th>
                <th className="px-6 py-4">Global Status</th>
                {data.roles.map(role => (
                  <th key={role.id} className="px-6 py-4 text-center">{role.name}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.modules.map(module => (
                <tr key={module.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-700">{module.name}</div>
                    <div className="text-xs text-slate-400">{module.description}</div>
                  </td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => toggleGlobal(module)}
                      className={`w-12 h-6 rounded-full transition-colors relative ${module.is_active ? 'bg-sky-500' : 'bg-slate-200'}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${module.is_active ? 'left-7' : 'left-1'}`}></div>
                    </button>
                  </td>
                  {data.roles.map(role => {
                    const isEnabled = role.modules.find(rm => rm.id === module.id)?.pivot.is_enabled ?? true;
                    return (
                      <td key={role.id} className="px-6 py-4 text-center">
                        <input 
                          type="checkbox"
                          className="w-5 h-5 rounded border-slate-300 text-sky-600 focus:ring-sky-500 cursor-pointer"
                          checked={isEnabled}
                          onChange={() => toggleRole(role.id, module.id, isEnabled)}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="p-6 bg-amber-50 rounded-3xl border border-amber-100 border-dashed">
        <h3 className="text-amber-800 font-bold mb-2 flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          Important Note
        </h3>
        <p className="text-sm text-amber-700 leading-relaxed">
          The settings above define the <b>Global Defaults</b> for each role across all societies. 
          You can override these for specific societies in the <span className="font-bold">Societies</span> module to handle premium features or special requirements.
        </p>
      </div>
    </div>
  );
};

export default AdminModules;
