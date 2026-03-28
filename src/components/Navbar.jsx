import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import SocietySwitcher from './SocietySwitcher';

const Navbar = () => {
  const { user, selectedSociety, selectSociety, logout } = useAuth();

  return (
    <nav className="sticky top-0 z-50 bg-[#f0f2f5]/80 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-3">
      <div className="clay-card !p-3 flex justify-between items-center shadow-lg border border-white/40">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-linear-to-br from-sky-400 to-indigo-500 rounded-lg flex items-center justify-center text-white shadow-inner">
              <span className="font-black text-xs">S</span>
            </div>
            <h1 className="text-xl font-bold bg-linear-to-r from-sky-600 to-indigo-600 bg-clip-text text-transparent hidden sm:block">
              SAMS Portal
            </h1>
          </Link>
          
          {selectedSociety && (
            <div className="flex items-center gap-2 px-3 py-1 bg-sky-50 rounded-full border border-sky-100/50">
              <span className="w-2 h-2 bg-sky-500 rounded-full animate-pulse"></span>
              <span className="text-[10px] font-black text-sky-700 tracking-tighter uppercase whitespace-nowrap">
                {selectedSociety.name}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex flex-col items-end border-r border-sky-100 pr-3">
            <span className="text-xs font-bold text-[#2c3e50]">{user?.name}</span>
            <span className="text-[10px] text-sky-500 font-medium tracking-tight">System Admin</span>
          </div>
          
          <div className="flex gap-2 items-center">
            <SocietySwitcher />
            <button
              onClick={logout}
              title="Logout"
              className="clay-button bg-rose-500 !p-2 !rounded-lg hover:scale-105 transition-transform"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
