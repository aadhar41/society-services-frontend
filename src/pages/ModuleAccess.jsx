import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const ROLE_COLORS = {
  council: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', dot: 'bg-blue-400' },
  staff:   { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-400' },
};

const MODULE_ICONS = {
  infrastructure:'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M13 3l3 3m0 0l-3 3m3-3H8',
  meetings:      'M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z',
  accounting:    'M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z',
  complaints:    'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z',
  visitors:      'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2m12-10a4 4 0 11-8 0 4 4 0 018 0z',
  bookings:      'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
  assets:        'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
  parking:       'M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4',
  communication: 'M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A1.76 1.76 0 017 15.143V5.41a1.76 1.76 0 011.564 1.733',
  members:       'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z',
  staff:         'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
  documents:     'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
  security:      'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z',
};

export default function ModuleAccess() {
  const { selectedSociety } = useAuth();

  const [modules,  setModules]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');
  const [toggling, setToggling] = useState({}); // key: `${roleId}-${moduleId}`
  const [saved,    setSaved]    = useState({});  // key: same, for feedback

  const fetchAccess = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/v2/society-module-access');
      setModules(res.data.data || []);
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load module access settings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAccess(); }, [fetchAccess]);

  const handleToggle = async (roleId, moduleId, moduleSlug, currentValue) => {
    const key = `${roleId}-${moduleId}`;

    // Security module is admin-only — prevent toggle
    if (moduleSlug === 'security') return;

    setToggling(prev => ({ ...prev, [key]: true }));
    try {
      await api.post('/v2/society-module-access/toggle', {
        role_id:    roleId,
        module_id:  moduleId,
        is_enabled: !currentValue,
      });
      // Optimistic update
      setModules(prev => prev.map(m => {
        if (m.module_id !== moduleId) return m;
        return {
          ...m,
          roles: m.roles.map(r =>
            r.role_id === roleId ? { ...r, is_enabled: !currentValue, has_override: true } : r
          ),
        };
      }));
      setSaved(prev => ({ ...prev, [key]: true }));
      setTimeout(() => setSaved(prev => { const n = {...prev}; delete n[key]; return n; }), 1500);
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to update access.');
    } finally {
      setToggling(prev => { const n = {...prev}; delete n[key]; return n; });
    }
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="clay-card p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#2c3e50] tracking-tight">Module Access Control</h1>
          <p className="text-sm text-slate-500 mt-1">
            Control which modules <strong>Council Members</strong> and <strong>Staff</strong> can access in{' '}
            <span className="font-semibold text-[#2c3e50]">{selectedSociety?.name}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-xl text-xs font-semibold border border-blue-200">
            <span className="w-2 h-2 rounded-full bg-blue-400" /> Council Member
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-xl text-xs font-semibold border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-400" /> Staff
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="clay-card p-4 flex items-start gap-3 bg-indigo-50/60 border border-indigo-200">
        <svg className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p className="text-xs text-indigo-700 leading-relaxed">
          <strong>Society Administrators</strong> always have access to all modules.
          The <strong>Security &amp; Users</strong> module is permanently restricted to Admins only and cannot be toggled.
          Changes here only affect this society and take effect immediately.
        </p>
      </div>

      {error && (
        <div className="clay-card p-4 bg-red-50 border border-red-200 text-red-600 text-sm font-medium">
          {error}
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="clay-card p-16 flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
        </div>
      ) : (
        <div className="clay-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-100">
                  <th className="text-left px-6 py-4 font-semibold text-slate-600 text-xs uppercase tracking-wider">Module</th>
                  {modules[0]?.roles?.map(r => (
                    <th key={r.role_id} className={`px-6 py-4 text-center font-semibold text-xs uppercase tracking-wider ${ROLE_COLORS[r.role_slug]?.text || 'text-slate-600'}`}>
                      {r.role_name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {modules.map(mod => (
                  <tr key={mod.module_id} className={`hover:bg-slate-50/60 transition-colors ${mod.module_slug === 'security' ? 'opacity-60' : ''}`}>
                    {/* Module name */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                              d={MODULE_ICONS[mod.module_slug] || MODULE_ICONS.documents} />
                          </svg>
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800">{mod.module_name}</p>
                          {mod.module_slug === 'security' && (
                            <span className="text-[10px] text-rose-500 font-semibold uppercase tracking-wide">Admin only</span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Toggle per role */}
                    {mod.roles.map(role => {
                      const key = `${role.role_id}-${mod.module_id}`;
                      const isLocked = mod.module_slug === 'security';
                      const isToggling = toggling[key];
                      const wasSaved = saved[key];
                      const colors = ROLE_COLORS[role.role_slug] || {};

                      return (
                        <td key={role.role_id} className="px-6 py-4 text-center">
                          {isLocked ? (
                            <div className="flex items-center justify-center">
                              <span className="inline-flex items-center gap-1 px-2 py-1 bg-rose-50 text-rose-400 rounded-lg text-[10px] font-semibold">
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                </svg>
                                Restricted
                              </span>
                            </div>
                          ) : (
                            <div className="flex items-center justify-center gap-2">
                              {wasSaved && (
                                <svg className="w-4 h-4 text-emerald-500 animate-ping" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                </svg>
                              )}
                              <button
                                id={`toggle-${role.role_slug}-${mod.module_slug}`}
                                onClick={() => handleToggle(role.role_id, mod.module_id, mod.module_slug, role.is_enabled)}
                                disabled={isToggling}
                                className={`
                                  relative w-11 h-6 rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-1
                                  ${role.is_enabled
                                    ? `${colors.bg || 'bg-blue-50'} border ${colors.border || 'border-blue-200'} focus:ring-blue-300`
                                    : 'bg-slate-100 border border-slate-200 focus:ring-slate-300'}
                                  ${isToggling ? 'opacity-50' : 'hover:scale-105'}
                                `}
                                title={`${role.is_enabled ? 'Disable' : 'Enable'} ${mod.module_name} for ${role.role_name}`}
                              >
                                <span className={`
                                  absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white border transition-all duration-300 shadow-sm
                                  ${role.is_enabled ? 'translate-x-5 ' + (colors.dot ? `border-${colors.dot.replace('bg-','')}` : 'border-blue-300') : 'translate-x-0 border-slate-200'}
                                `} />
                                {isToggling && (
                                  <span className="absolute inset-0 flex items-center justify-center">
                                    <span className="w-3 h-3 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                                  </span>
                                )}
                              </button>
                              <span className={`text-xs font-semibold ${role.is_enabled ? colors.text || 'text-blue-700' : 'text-slate-400'}`}>
                                {role.is_enabled ? 'On' : 'Off'}
                              </span>
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="clay-card p-4 flex flex-wrap gap-4 text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-blue-400" /> Toggle = Council Member has access
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-emerald-400" /> Toggle = Staff has access
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded bg-rose-400" /> Locked = Admin-only module
        </div>
      </div>
    </div>
  );
}
