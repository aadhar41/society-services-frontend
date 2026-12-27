export const queryKeys = {
  auth: {
    me: ['auth', 'me'],
    modules: ['auth', 'modules'],
  },
  societies: {
    all: ['societies'],
    detail: (societyId) => ['societies', societyId],
  },
  members: (societyId, params = {}) => ['society', societyId, 'members', params],
  units: (societyId, params = {}) => ['society', societyId, 'units', params],
  wings: (societyId) => ['society', societyId, 'wings'],
  invoices: (societyId, params = {}) => ['society', societyId, 'invoices', params],
  payments: (societyId, params = {}) => ['society', societyId, 'payments', params],
  complaints: (societyId, params = {}) => ['society', societyId, 'complaints', params],
  notices: (societyId, params = {}) => ['society', societyId, 'notices', params],
  visitors: (societyId, params = {}) => ['society', societyId, 'visitors', params],
  staff: (societyId, params = {}) => ['society', societyId, 'staff', params],
  vendors: (societyId, params = {}) => ['society', societyId, 'vendors', params],
  assets: (societyId, params = {}) => ['society', societyId, 'assets', params],
  documents: (societyId, params = {}) => ['society', societyId, 'documents', params],
};
