import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const ROLE_COLORS = {
  admin:   'bg-purple-100 text-purple-700',
  council: 'bg-blue-100 text-blue-700',
  staff:   'bg-emerald-100 text-emerald-700',
};

const defaultForm = {
  name: '', email: '', phone: '', password: '', role_id: '',
};

export default function SocietyUsers() {
  const { selectedSociety } = useAuth();

  const [users,   setUsers]   = useState([]);
  const [roles,   setRoles]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  // Modal state
  const [showModal,  setShowModal]  = useState(false);
  const [modalMode,  setModalMode]  = useState('add'); // 'add' | 'edit'
  const [editTarget, setEditTarget] = useState(null);
  const [form,       setForm]       = useState(defaultForm);
  const [formError,  setFormError]  = useState('');
  const [saving,     setSaving]     = useState(false);

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting,     setDeleting]     = useState(false);

  // Search
  const [search, setSearch] = useState('');

  /* ─── Fetch ──────────────────────────────────────────────────── */
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/v2/society-users');
      setUsers(res.data.data  || []);
      setRoles(res.data.roles || []);
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  /* ─── Helpers ────────────────────────────────────────────────── */
  const openAdd = () => {
    setModalMode('add');
    setEditTarget(null);
    setForm(defaultForm);
    setFormError('');
    setShowModal(true);
  };

  const openEdit = (u) => {
    setModalMode('edit');
    setEditTarget(u);
    setForm({ role_id: String(u.role_id), status: u.status });
    setFormError('');
    setShowModal(true);
  };

  const handleChange = (e) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  /* ─── Save ───────────────────────────────────────────────────── */
  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      if (modalMode === 'add') {
        await api.post('/v2/society-users', form);
      } else {
        await api.put(`/v2/society-users/${editTarget.id}`, {
          role_id: form.role_id,
          status:  form.status !== false,
        });
      }
      setShowModal(false);
      fetchUsers();
    } catch (e) {
      const msg = e.response?.data?.message;
      const errors = e.response?.data?.errors;
      if (errors) {
        setFormError(Object.values(errors).flat().join(' '));
      } else {
        setFormError(msg || 'Operation failed.');
      }
    } finally {
      setSaving(false);
    }
  };

  /* ─── Delete ─────────────────────────────────────────────────── */
  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/v2/society-users/${deleteTarget.id}`);
      setDeleteTarget(null);
      fetchUsers();
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to remove user.');
    } finally {
      setDeleting(false);
    }
  };

  /* ─── Filter ─────────────────────────────────────────────────── */
  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.role_name.toLowerCase().includes(search.toLowerCase())
  );

  /* ─── Render ─────────────────────────────────────────────────── */
  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="clay-card p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#2c3e50] tracking-tight">Security &amp; Users</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage Council Members and Staff for{' '}
            <span className="font-semibold text-[#2c3e50]">{selectedSociety?.name}</span>
          </p>
        </div>
        <button
          id="btn-add-society-user"
          onClick={openAdd}
          className="flex items-center gap-2 px-5 py-2.5 bg-linear-to-r from-indigo-500 to-purple-600 text-white font-bold rounded-2xl shadow-lg hover:shadow-indigo-300/50 hover:-translate-y-0.5 transition-all text-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          Add User
        </button>
      </div>

      {/* Info banner */}
      <div className="clay-card p-4 flex items-start gap-3 bg-amber-50/60 border border-amber-200">
        <svg className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p className="text-xs text-amber-700 leading-relaxed">
          <strong>Note:</strong> Society Administrators are managed exclusively by the Super Admin Panel.
          Here you can add <strong>Council Members</strong> and <strong>Staff</strong> to this society.
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none"
          stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          id="search-society-users"
          type="text"
          placeholder="Search by name, email or role…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-white rounded-2xl border border-slate-200 shadow-sm text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-300"
        />
      </div>

      {/* Content */}
      {loading ? (
        <div className="clay-card p-16 flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
        </div>
      ) : error ? (
        <div className="clay-card p-8 text-center text-red-500 font-medium">{error}</div>
      ) : filtered.length === 0 ? (
        <div className="clay-card p-16 text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-3xl mx-auto mb-4 flex items-center justify-center">
            <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"
                d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2m12-10a4 4 0 11-8 0 4 4 0 018 0zm6 2v6m3-3h-6" />
            </svg>
          </div>
          <p className="text-slate-500 font-medium">No users found</p>
          <p className="text-slate-400 text-sm mt-1">
            {search ? 'Try a different search.' : 'Add a Council Member or Staff to get started.'}
          </p>
        </div>
      ) : (
        <div className="clay-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-100">
                  <th className="text-left px-6 py-3.5 font-semibold text-slate-600 text-xs uppercase tracking-wider">User</th>
                  <th className="text-left px-4 py-3.5 font-semibold text-slate-600 text-xs uppercase tracking-wider">Role</th>
                  <th className="text-left px-4 py-3.5 font-semibold text-slate-600 text-xs uppercase tracking-wider">Status</th>
                  <th className="text-left px-4 py-3.5 font-semibold text-slate-600 text-xs uppercase tracking-wider">Joined</th>
                  <th className="px-4 py-3.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50/60 transition-colors group">
                    {/* User info */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-linear-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800">{u.name}</p>
                          <p className="text-xs text-slate-400">{u.email}</p>
                          {u.phone && <p className="text-xs text-slate-400">{u.phone}</p>}
                        </div>
                      </div>
                    </td>

                    {/* Role */}
                    <td className="px-4 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold ${ROLE_COLORS[u.role_slug] || 'bg-slate-100 text-slate-600'}`}>
                        {u.role_name}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-4 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${u.status ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${u.status ? 'bg-green-500' : 'bg-red-400'}`} />
                        {u.status ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    {/* Joined */}
                    <td className="px-4 py-4 text-xs text-slate-400">
                      {u.joined_at ? new Date(u.joined_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          id={`btn-edit-user-${u.id}`}
                          onClick={() => openEdit(u)}
                          className="p-1.5 rounded-lg hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 transition-colors"
                          title="Edit role"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          id={`btn-remove-user-${u.id}`}
                          onClick={() => setDeleteTarget(u)}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"
                          title="Remove from society"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Add / Edit Modal ── */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative clay-card w-full max-w-md p-6 shadow-2xl">
            <h2 className="text-xl font-black text-[#2c3e50] mb-5">
              {modalMode === 'add' ? 'Add New User' : `Edit — ${editTarget?.name}`}
            </h2>

            {formError && (
              <p className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">{formError}</p>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              {modalMode === 'add' && (
                <>
                  {[
                    { label: 'Full Name', name: 'name',  type: 'text',     required: true, placeholder: 'e.g. Ramesh Kumar' },
                    { label: 'Email',     name: 'email', type: 'email',    required: true, placeholder: 'e.g. ramesh@email.com' },
                    { label: 'Phone',     name: 'phone', type: 'text',     required: false, placeholder: '10-digit mobile' },
                    { label: 'Password',  name: 'password', type: 'password', required: true, placeholder: 'Min. 8 characters' },
                  ].map(f => (
                    <div key={f.name}>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        {f.label} {f.required && <span className="text-red-500">*</span>}
                      </label>
                      <input
                        id={`form-${f.name}`}
                        type={f.type}
                        name={f.name}
                        value={form[f.name] || ''}
                        onChange={handleChange}
                        required={f.required}
                        placeholder={f.placeholder}
                        className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-300 focus:outline-none"
                      />
                    </div>
                  ))}
                </>
              )}

              {/* Role */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Role <span className="text-red-500">*</span>
                </label>
                <select
                  id="form-role_id"
                  name="role_id"
                  value={form.role_id}
                  onChange={handleChange}
                  required
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-300 focus:outline-none bg-white"
                >
                  <option value="">— Select a role —</option>
                  {roles.map(r => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>

              {/* Status (edit only) */}
              {modalMode === 'edit' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Status</label>
                  <select
                    id="form-status"
                    name="status"
                    value={form.status === false ? 'false' : 'true'}
                    onChange={e => setForm(prev => ({ ...prev, status: e.target.value === 'true' }))}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-300 focus:outline-none bg-white"
                  >
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  id="btn-save-society-user"
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 rounded-xl bg-linear-to-r from-indigo-500 to-purple-600 text-white font-bold text-sm shadow hover:shadow-indigo-300/50 transition-all disabled:opacity-60"
                >
                  {saving ? 'Saving…' : modalMode === 'add' ? 'Create User' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete Confirm Modal ── */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setDeleteTarget(null)} />
          <div className="relative clay-card w-full max-w-sm p-6 shadow-2xl text-center">
            <div className="w-14 h-14 bg-red-100 rounded-2xl mx-auto mb-4 flex items-center justify-center">
              <svg className="w-7 h-7 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </div>
            <h3 className="font-black text-slate-800 text-lg mb-2">Remove User?</h3>
            <p className="text-slate-500 text-sm mb-6">
              <strong>{deleteTarget.name}</strong> will be removed from this society.
              Their system account will remain intact.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                id="btn-confirm-remove-user"
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 py-2.5 rounded-xl bg-red-500 text-white font-bold text-sm hover:bg-red-600 transition-colors disabled:opacity-60"
              >
                {deleting ? 'Removing…' : 'Remove'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
