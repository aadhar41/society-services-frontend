import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import MainLayout from './components/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Home from './pages/Home';
import Societies from './pages/Societies';
import Infrastructure from './pages/Infrastructure';
import Accounting from './pages/Accounting';
import Complaints from './pages/Complaints';
import Visitors from './pages/Visitors';
import Bookings from './pages/Bookings';
import Communication from './pages/Communication';
import Members from './pages/Members';
import StaffVendors from './pages/StaffVendors';
import SocietyUsers from './pages/SocietyUsers';
import ModuleAccess from './pages/ModuleAccess';
import Documents from './pages/Documents';
import AdminCategories from './pages/AdminCategories';
import AdminLayout from './components/AdminLayout';
import AdminLogin from './pages/AdminLogin';
import AdminUsers from './pages/AdminUsers';
import AdminSocieties from './pages/AdminSocieties';
import AdminLicenses from './pages/AdminLicenses';
import AdminModules from './pages/AdminModules';

const AppRoutes = () => {
  const { user, selectedSociety, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f0f2f5]">
        <div className="w-16 h-16 border-4 border-sky-200 border-t-sky-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      
      {/* Protected Layout Routes */}
      <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
        <Route path="/" element={selectedSociety ? <Home /> : <Navigate to="/societies" replace />} />
        <Route path="/societies" element={<Societies />} />
        <Route path="/infrastructure" element={<Infrastructure />} />
        <Route path="/accounting" element={<Accounting />} />
        <Route path="/complaints" element={<Complaints />} />
        <Route path="/visitors" element={<Visitors />} />
        <Route path="/bookings" element={<Bookings />} />
        <Route path="/communication" element={<Communication />} />
        <Route path="/members" element={<Members />} />
        <Route path="/staff" element={<StaffVendors />} />
        <Route path="/documents" element={<Documents />} />
        <Route path="/security" element={<SocietyUsers />} />
        <Route path="/module-access" element={<ModuleAccess />} />
      </Route>

      {/* Admin Panel Routes */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route element={<AdminLayout />}>
        <Route path="/admin" element={<Navigate to="/admin/users" replace />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin/societies" element={<AdminSocieties />} />
        <Route path="/admin/licenses" element={<AdminLicenses />} />
        <Route path="/admin/modules" element={<AdminModules />} />
        <Route path="/admin/categories" element={<AdminCategories />} />
        <Route path="/admin/settings" element={<div className="p-10 text-center text-slate-400">Global Settings Coming Soon</div>} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
