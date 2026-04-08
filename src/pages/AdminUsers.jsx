import { useState, useEffect } from 'react';
import api from '../services/api';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [licenses, setLicenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [allSocieties, setAllSocieties] = useState([]);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    license_id: '',
    is_superadmin: false
  });
  const [assignData, setAssignData] = useState({
    society_id: '',
    role_id: '1' // Default to Admin for now
  });
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    fetchUsers();
    fetchLicenses();
    fetchSocieties();
  }, []);

  const fetchSocieties = async () => {
    try {
      const response = await api.get('/v2/admin/all-societies');
      setAllSocieties(response.data.data);
    } catch (err) {}
  };

  const fetchLicenses = async () => {
    try {
      // In a real app, this might be a separate endpoint, but we can also use our admin data
      const response = await api.get('/v2/admin/users'); // Not ideal, but let's assume we have a dedicated endpoint later
      // Actually, let's just use static or fetch if we had a /licenses route
      // For now, I'll hardcode based on my earlier tinker check or assume API returns them
    } catch (err) {}
  };

  const fetchUsers = async () => {
    try {
      const response = await api.get('/v2/admin/users');
      setUsers(response.data.data);
    } catch (err) {
      setError('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/v2/admin/users', formData);
      setShowModal(false);
      setFormData({ name: '', email: '', password: '', license_id: '', is_superadmin: false });
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create user');
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/v2/admin/users/${selectedUser.id}`, formData);
      setShowEditModal(false);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update user');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/v2/admin/users/${selectedUser.id}/reset-password`, { password: newPassword });
      setShowResetModal(false);
      setNewPassword('');
      alert('Password reset successfully');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password');
    }
  };

  const handleDeleteUser = async (user) => {
    if (window.confirm(`Are you sure you want to delete ${user.name}?`)) {
      try {
        await api.delete(`/v2/admin/users/${user.id}`);
        fetchUsers();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete user');
      }
    }
  };

  const openEditModal = (user) => {
    setSelectedUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      license_id: user.license_id || '',
      is_superadmin: user.is_superadmin
    });
    setShowEditModal(true);
  };

  const openResetModal = (user) => {
    setSelectedUser(user);
    setNewPassword('');
    setShowResetModal(true);
  };

  const openAssignModal = (user) => {
    setSelectedUser(user);
    setAssignData({ society_id: '', role_id: '1' });
    setShowAssignModal(true);
  };

  const handleAssignSociety = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/v2/admin/users/${selectedUser.id}/assign-society`, assignData);
      setShowAssignModal(false);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to assign society');
    }
  };

  const handleUnassignSociety = async (userId, societyId) => {
    if (window.confirm('Are you sure you want to remove this user from this society?')) {
      try {
        await api.delete(`/v2/admin/users/${userId}/unassign-society`, { data: { society_id: societyId } });
        fetchUsers();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to unassign society');
      }
    }
  };

  if (loading) return <div className="animate-pulse space-y-4">{[1,2,3].map(i => <div key={i} className="h-20 bg-white rounded-2xl"></div>)}</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800">User Management</h1>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-sky-600 hover:bg-sky-500 text-white px-4 py-2 rounded-xl text-sm font-bold transition-colors shadow-lg shadow-sky-500/20"
        >
          + Create User
        </button>
      </div>

      {error && <div className="p-4 bg-red-50 text-red-500 rounded-xl border border-red-100">{error}</div>}

      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-sm uppercase">
            <tr>
              <th className="px-6 py-4 font-semibold text-xs tracking-wider">User</th>
              <th className="px-6 py-4 font-semibold text-xs tracking-wider">License</th>
              <th className="px-6 py-4 font-semibold text-xs tracking-wider">Societies</th>
              <th className="px-6 py-4 font-semibold text-xs tracking-wider">Status</th>
              <th className="px-6 py-4 font-semibold text-xs tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-slate-50 transition-colors group">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 font-bold">
                      {user.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-bold text-slate-700">{user.name}</div>
                      <div className="text-xs text-slate-400">{user.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-widest ${
                    user.license?.slug === 'enterprise' ? 'bg-purple-100 text-purple-600' :
                    user.license?.slug === 'pro' ? 'bg-sky-100 text-sky-600' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {user.license?.name || 'No License'}
                  </span>
                </td>
                <td className="px-6 py-4">
                  {(() => {
                    const max = user.license?.max_societies || 1;
                    const isOverLimit = user.societies_count > max;
                    const isNoLicenseInvalid = !user.license && user.societies_count === 0;
                    const limitReached = user.societies_count >= max;

                    return (
                      <div className={`space-y-1 p-2 rounded-xl transition-colors ${
                        isNoLicenseInvalid ? 'bg-amber-50 border border-amber-200' : 
                        isOverLimit ? 'bg-red-50 border border-red-200' : ''
                      }`}>
                        <div className="flex items-center gap-2">
                          <div className={`text-sm font-bold ${
                            isNoLicenseInvalid ? 'text-amber-600' : 
                            isOverLimit ? 'text-red-600' : 'text-slate-600'
                          }`}>
                            {user.societies_count}
                          </div>
                          <div className="text-[10px] text-slate-400 uppercase tracking-tighter font-bold">
                            Assigned / {user.license ? max : 'Required'}
                          </div>
                          {!limitReached ? (
                            <button 
                              onClick={() => openAssignModal(user)}
                              className="text-sky-500 hover:text-sky-600 text-[10px] font-black uppercase"
                            >
                              + Assign
                            </button>
                          ) : (
                            <span className="text-[9px] text-slate-300 font-bold uppercase italic">Limit Hit</span>
                          )}
                        </div>
                        {isNoLicenseInvalid && (
                          <div className="text-[9px] font-bold text-amber-500 leading-none pb-1 animate-pulse">
                            ⚠️ Society Required for No License
                          </div>
                        )}
                        <div className="flex flex-wrap gap-1">
                          {user.societies?.map(s => (
                            <span key={s.id} className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-slate-50 text-[9px] font-bold text-slate-500 rounded border border-slate-100 group/item">
                              {s.name}
                              <button 
                                onClick={() => handleUnassignSociety(user.id, s.id)}
                                className="text-slate-300 hover:text-red-500"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                </td>
                <td className="px-6 py-4">
                  {user.is_superadmin ? (
                    <span className="flex items-center gap-1.5 text-xs font-bold text-sky-600">
                      <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse"></span>
                      System Admin
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-slate-400 italic">User</span>
                  )}
                </td>
                <td className="px-6 py-4 text-right">
                  {!user.is_superadmin && (
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => openResetModal(user)}
                        className="text-[10px] font-black uppercase text-amber-600 hover:text-amber-700 bg-amber-50 px-2 py-1 rounded"
                      >
                        Reset Pass
                      </button>
                      <button 
                        onClick={() => openEditModal(user)}
                        className="text-slate-400 hover:text-sky-600 p-2 rounded-lg transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button 
                        onClick={() => handleDeleteUser(user)}
                        className="text-slate-400 hover:text-red-600 p-2 rounded-lg transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  )}
                  {user.is_superadmin && (
                    <span className="text-[10px] uppercase font-black text-slate-300 px-2 select-none">Protected Admin</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create User Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b flex justify-between items-center bg-slate-50">
              <h2 className="text-xl font-bold text-slate-800">Onboard New User</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Full Name</label>
                <input 
                  type="text" required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-700 focus:outline-hidden focus:border-sky-500 transition-colors"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Email Address</label>
                <input 
                  type="email" required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-700 focus:outline-hidden focus:border-sky-500 transition-colors"
                  value={formData.email}
                  onChange={e => setFormData({...formData, email: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Password</label>
                <input 
                  type="password" required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-700 focus:outline-hidden focus:border-sky-500 transition-colors"
                  value={formData.password}
                  onChange={e => setFormData({...formData, password: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">License Tier</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-700 focus:outline-hidden focus:border-sky-500 transition-colors appearance-none"
                    value={formData.license_id}
                    onChange={e => setFormData({...formData, license_id: e.target.value})}
                  >
                    <option value="">No License</option>
                    <option value="1">Starter</option>
                    <option value="2">Pro</option>
                    <option value="3">Enterprise</option>
                  </select>
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input 
                      type="checkbox"
                      className="w-5 h-5 rounded-lg border-slate-300 text-sky-600 focus:ring-sky-500"
                      checked={formData.is_superadmin}
                      onChange={e => setFormData({...formData, is_superadmin: e.target.checked})}
                    />
                    <span className="text-sm font-bold text-slate-600 group-hover:text-sky-600 transition-colors">Super Admin</span>
                  </label>
                </div>
              </div>
              <div className="pt-4">
                <button type="submit" className="w-full bg-slate-900 text-white font-bold py-3 rounded-2xl hover:bg-slate-800 transition-colors">
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b flex justify-between items-center bg-slate-50">
              <h2 className="text-xl font-bold text-slate-800">Edit User Profile</h2>
              <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-slate-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Full Name</label>
                <input 
                  type="text" required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-700 focus:outline-hidden focus:border-sky-500 transition-colors"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">License Tier</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-700 focus:outline-hidden focus:border-sky-500 transition-colors appearance-none"
                    value={formData.license_id}
                    onChange={e => setFormData({...formData, license_id: e.target.value})}
                  >
                    <option value="">No License</option>
                    <option value="1">Starter</option>
                    <option value="2">Pro</option>
                    <option value="3">Enterprise</option>
                  </select>
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input 
                      type="checkbox"
                      className="w-5 h-5 rounded-lg border-slate-300 text-sky-600 focus:ring-sky-500"
                      checked={formData.is_superadmin}
                      onChange={e => setFormData({...formData, is_superadmin: e.target.checked})}
                    />
                    <span className="text-sm font-bold text-slate-600 group-hover:text-sky-600 transition-colors">Super Admin</span>
                  </label>
                </div>
              </div>
              <div className="pt-4">
                <button type="submit" className="w-full bg-slate-900 text-white font-bold py-3 rounded-2xl hover:bg-slate-800 transition-colors">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {showResetModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b flex justify-between items-center bg-slate-50">
              <h2 className="text-xl font-bold text-slate-800">Reset Password</h2>
              <button onClick={() => setShowResetModal(false)} className="text-slate-400 hover:text-slate-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="p-6 bg-amber-50 border-b border-amber-100 mb-4">
              <p className="text-sm text-amber-700 font-semibold">
                You are resetting the password for <span className="font-black underline">{selectedUser?.name}</span>.
              </p>
            </div>
            <form onSubmit={handleResetPassword} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">New Password</label>
                <input 
                  type="password" required minLength="8"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-700 focus:outline-hidden focus:border-sky-500 transition-colors"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  placeholder="At least 8 characters"
                />
              </div>
              <div className="pt-4">
                <button type="submit" className="w-full bg-amber-600 text-white font-bold py-3 rounded-2xl hover:bg-amber-700 transition-colors">
                  Confirm Reset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Society Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b flex justify-between items-center bg-slate-50">
              <h2 className="text-xl font-bold text-slate-800">Assign Society</h2>
              <button onClick={() => setShowAssignModal(false)} className="text-slate-400 hover:text-slate-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <form onSubmit={handleAssignSociety} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Select Society</label>
                <select 
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-700 focus:outline-hidden focus:border-sky-500 transition-colors appearance-none"
                  value={assignData.society_id}
                  onChange={e => setAssignData({ ...assignData, society_id: e.target.value })}
                >
                  <option value="">Choose a society...</option>
                  {allSocieties.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">System Role</label>
                <select 
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-700 focus:outline-hidden focus:border-sky-500 transition-colors appearance-none"
                  value={assignData.role_id}
                  onChange={e => setAssignData({ ...assignData, role_id: e.target.value })}
                >
                  <option value="1">Society Administrator</option>
                </select>
              </div>
              <div className="pt-4">
                <button type="submit" className="w-full bg-sky-600 text-white font-bold py-3 rounded-2xl hover:bg-sky-700 transition-colors shadow-lg shadow-sky-500/20">
                  Assign User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
