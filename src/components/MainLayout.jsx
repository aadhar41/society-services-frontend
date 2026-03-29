import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import Breadcrumbs from './Breadcrumbs';

const MainLayout = () => {
  return (
    <div className="min-h-screen bg-[#f0f2f5] flex">
      {/* Sidebar - Desktop */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:ml-64 transition-all duration-300">
        <Navbar />

        <main className="p-4 sm:p-6 lg:p-8 flex-1 overflow-x-hidden">
          <div className="max-w-7xl mx-auto">
            {/* Breadcrumb trail */}
            <Breadcrumbs />

            {/* Page content */}
            <Outlet />
          </div>
        </main>

        <footer className="p-6 text-center text-[10px] font-black text-gray-400 uppercase tracking-widest bg-white/30 backdrop-blur-sm border-t border-white/20">
          SAMS Portal © 2026 • Intelligent Society Management • Powered by Laravel & React
        </footer>
      </div>
    </div>
  );
};

export default MainLayout;
