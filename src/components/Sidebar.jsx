import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { allowedModules, selectedSociety, user } = useAuth();
  const isPlotted = selectedSociety?.settings?.is_plotted;

  // Determine current user's role in the selected society
  const currentSocietyPivot = selectedSociety && user?.societies
    ? user.societies.find(s => s.id === selectedSociety.id)?.pivot
    : null;
  const isAdmin = user?.is_superadmin || currentSocietyPivot?.role_id === 1;

  const navItems = [
    { name: 'Infrastructure', path: '/infrastructure', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M13 3l3 3m0 0l-3 3m3-3H8', module: 'infrastructure' },
    { name: 'Meetings', path: '/meetings', icon: 'M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z', module: 'meetings' },
    { name: 'Accounting', path: '/accounting', icon: 'M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z', module: 'accounting' },
    { name: 'Complaints', path: '/complaints', icon: 'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z', module: 'complaints' },
    { name: 'Visitors', path: '/visitors', icon: 'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2m12-10a4 4 0 11-8 0 4 4 0 018 0z', module: 'visitors' },
    { name: 'Facility Booking', path: '/bookings', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z', module: 'bookings' },
    { name: 'Asset Management', path: '/assets', icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4', module: 'assets' },
    { name: 'Parking', path: '/parking', icon: 'M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4', module: 'parking' },
    { name: 'Communication', path: '/communication', icon: 'M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A1.76 1.76 0 017 15.143V5.41a1.76 1.76 0 011.564 1.733M18 13a3 3 0 100-6V7a3 3 0 013 3v2a3 3 0 01-3 3z', module: 'communication' },
    { name: 'Members', path: '/members', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z', module: 'members' },
    { name: 'Staff', path: '/staff', icon: 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z', module: 'staff' },
    { name: 'Documents', path: '/documents', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z', module: 'documents' },
    { name: 'Security & Users', path: '/security', icon: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z', module: 'security', adminOnly: true },
    { name: 'Module Access', path: '/module-access', icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z', module: 'security', adminOnly: true },
  ];

  const filteredItems = navItems.filter(item => {
    if (item.adminOnly && !isAdmin) return false;
    return !item.module || allowedModules.includes(item.module);
  });

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-[#f0f2f5] flex-col hidden lg:flex border-r border-white/30 shadow-xl">

      {/* ── Logo & Brand ─────────────────────────────── */}
      <div className="px-5 py-5 border-b border-white/30">
        <Link to="/" className="flex items-center gap-3 group">
          {/* Icon mark */}
          <div className="w-10 h-10 bg-linear-to-br from-sky-400 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-sky-200/50 group-hover:scale-105 transition-transform duration-300">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5"
                d="M3 12l9-9 9 9M5 10v9a1 1 0 001 1h4v-5h4v5h4a1 1 0 001-1v-9" />
            </svg>
          </div>
          {/* Word mark */}
          <div>
            <p className="text-sm font-black bg-linear-to-r from-sky-600 to-indigo-600 bg-clip-text text-transparent leading-none tracking-tight">
              SAMS Portal
            </p>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">Society ERP</p>
          </div>
        </Link>
      </div>

      {/* ── Nav links ────────────────────────────────── */}
      <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-1 scrollbar-thin scrollbar-thumb-gray-200">
        {/* Dashboard link — always visible */}
        <NavLink
          to="/"
          end
          className={({ isActive }) => `
            flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 group
            ${isActive
              ? 'clay-card !bg-linear-to-br from-sky-50 to-indigo-50 !p-3 shadow-md'
              : 'hover:bg-white/50 hover:translate-x-1'}
          `}
        >
          {({ isActive }) => (
            <>
              <div className={`
                w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-300 shadow-inner
                ${isActive ? 'bg-sky-500 text-white shadow-sky-200' : 'bg-white text-gray-400 group-hover:text-sky-500'}
              `}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5"
                    d="M3 12l9-9 9 9M5 10v9a1 1 0 001 1h4v-5h4v5h4a1 1 0 001-1v-9" />
                </svg>
              </div>
              <span className={`text-xs font-black tracking-tight ${isActive ? 'text-sky-700' : 'text-gray-500 group-hover:text-gray-700'}`}>
                Dashboard
              </span>
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 bg-sky-500 rounded-full shadow-[0_0_8px_rgba(14,165,233,0.5)]"></div>
              )}
            </>
          )}
        </NavLink>

        {/* Section divider */}
        <div className="px-4 pt-4 pb-1">
          <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Modules</span>
        </div>

        {filteredItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `
              flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 group
              ${isActive
                ? 'clay-card !bg-linear-to-br from-sky-50 to-indigo-50 !p-3 shadow-md'
                : 'hover:bg-white/50 hover:translate-x-1'}
              ${!selectedSociety && item.path !== '/' ? 'opacity-50 pointer-events-none cursor-not-allowed' : ''}
            `}
          >
            {({ isActive }) => (
              <>
                <div className={`
                  w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-300 shadow-inner
                  ${isActive ? 'bg-sky-500 text-white shadow-sky-200' : 'bg-white text-gray-400 group-hover:text-sky-500'}
                `}>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d={item.icon} />
                  </svg>
                </div>
                <span className={`text-xs font-black tracking-tight ${isActive ? 'text-sky-700' : 'text-gray-500 group-hover:text-gray-700'}`}>
                  {item.name}
                </span>
                {isActive && (
                  <div className="ml-auto w-1.5 h-1.5 bg-sky-500 rounded-full shadow-[0_0_8px_rgba(14,165,233,0.5)]"></div>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* ── No society warning ───────────────────────── */}
      {!selectedSociety && (
        <div className="px-4 pb-5">
          <div className="clay-card !p-4 bg-amber-50 border border-amber-100/50 outline outline-4 outline-amber-50/20">
            <div className="flex gap-2">
              <svg className="w-5 h-5 text-amber-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.268 17c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <p className="text-[10px] font-bold text-amber-800 leading-tight">
                Select a society to access all modules.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── Footer version stamp ─────────────────────── */}
      <div className="px-5 py-3 border-t border-white/30 bg-white/20">
        <p className="text-[9px] font-bold text-gray-300 uppercase tracking-widest text-center">
          v2.0 • SAMS ERP
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;
