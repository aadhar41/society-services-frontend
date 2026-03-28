import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const StaffVendors = () => {
  const { selectedSociety } = useAuth();
  const [activeTab, setActiveTab] = useState('staff');
  const [staff, setStaff] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (selectedSociety) {
      fetchData();
    }
  }, [selectedSociety, activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'staff') {
        const res = await api.get('/v2/staff');
        setStaff(res.data.data || []);
      } else {
        const res = await api.get('/v2/vendors');
        setVendors(res.data.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch staff/vendor data', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#2c3e50] mb-2">Staff & Vendors</h1>
          <p className="text-gray-500">Service providers and employees for {selectedSociety?.name}</p>
        </div>
        <button className={`clay-button !text-white flex items-center ${activeTab === 'staff' ? '!bg-orange-600' : '!bg-indigo-600'}`}>
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          Add {activeTab === 'staff' ? 'Staff' : 'Vendor'}
        </button>
      </div>

      <div className="flex space-x-4 mb-8">
        {['staff', 'vendors'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`clay-button !px-8 !py-2 !rounded-2xl transition-all ${
              activeTab === tab 
                ? 'bg-[#2c3e50] text-white shadow-lg' 
                : 'bg-white !text-gray-500 shadow-sm hover:shadow-md'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      <div className="clay-card">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-12 h-12 border-4 border-gray-200 border-t-[#2c3e50] rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            {activeTab === 'staff' ? (
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="py-4 px-4 font-bold text-[#2c3e50]">Staff Member</th>
                    <th className="py-4 px-4 font-bold text-[#2c3e50]">Role</th>
                    <th className="py-4 px-4 font-bold text-[#2c3e50]">Attendance</th>
                    <th className="py-4 px-4 font-bold text-[#2c3e50]">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {staff.map((s) => (
                    <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-4 px-4 font-bold text-gray-700">{s.name}</td>
                      <td className="py-4 px-4 text-gray-600 capitalize">{s.staff_type}</td>
                      <td className="py-4 px-4 text-xs text-gray-400 italic">Last seen: {s.last_attendance || 'Yesterday'}</td>
                      <td className="py-4 px-4">
                        <span className="px-2 py-1 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-600 shadow-sm">Present</span>
                      </td>
                    </tr>
                  ))}
                  {staff.length === 0 && (
                    <tr><td colSpan="4" className="py-10 text-center text-gray-400 italic">No staff members records found.</td></tr>
                  )}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="py-4 px-4 font-bold text-[#2c3e50]">Vendor Name</th>
                    <th className="py-4 px-4 font-bold text-[#2c3e50]">Category</th>
                    <th className="py-4 px-4 font-bold text-[#2c3e50]">Contact</th>
                    <th className="py-4 px-4 font-bold text-[#2c3e50]">Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {vendors.map((v) => (
                    <tr key={v.id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-4 px-4 font-bold text-gray-700">{v.name}</td>
                      <td className="py-4 px-4 text-gray-600">{v.category}</td>
                      <td className="py-4 px-4 text-xs text-gray-400">{v.contact_person} ({v.phone})</td>
                      <td className="py-4 px-4">
                        <div className="flex text-amber-400 text-xs">★★★★☆</div>
                      </td>
                    </tr>
                  ))}
                  {vendors.length === 0 && (
                    <tr><td colSpan="4" className="py-10 text-center text-gray-400 italic">No vendor records found.</td></tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default StaffVendors;
