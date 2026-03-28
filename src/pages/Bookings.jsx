import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Modal from '../components/Modal';

const Bookings = () => {
  const { selectedSociety } = useAuth();
  const [activeTab, setActiveTab] = useState('facilities');
  const [facilities, setFacilities] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // CRUD States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bookingModal, setBookingModal] = useState(null); // Selected facility for booking
  const [formData, setFormData] = useState({ date: '', start_time: '', end_time: '' });

  useEffect(() => {
    if (selectedSociety) {
      fetchData();
    }
  }, [selectedSociety, activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'facilities') {
        const res = await api.get('/v2/facilities');
        setFacilities(res.data.data || []);
      } else {
        const res = await api.get('/v2/bookings');
        setBookings(res.data.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch booking data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    try {
      await api.post('/v2/bookings', {
        facility_id: bookingModal.id,
        ...formData
      });
      setBookingModal(null);
      alert('Booking successful!');
      setActiveTab('my_bookings');
    } catch (err) {
      alert('Booking failed: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await api.delete(`/v2/bookings/${id}`);
      fetchData();
    } catch (err) {
      alert('Cancellation failed');
    }
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-black text-[#2c3e50] tracking-tight">Reservations</h1>
          <p className="text-sm font-bold text-sky-500 uppercase tracking-widest">{activeTab.replace('_', ' ')} System</p>
        </div>
        <div className="flex gap-4">
           {['facilities', 'my_bookings'].map((tab) => (
             <button
               key={tab}
               onClick={() => setActiveTab(tab)}
               className={`clay-button !px-6 !py-2 transition-all duration-300 ${
                 activeTab === tab 
                   ? 'bg-white !text-sky-600 shadow-md ring-2 ring-sky-100' 
                   : 'bg-[#f8fafc] !text-gray-400 opacity-60 hover:opacity-100'
               }`}
             >
               {tab === 'facilities' ? 'Amenities' : 'My Trips'}
             </button>
           ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-12 h-12 border-4 border-sky-100 border-t-sky-500 rounded-full animate-spin shadow-inner"></div>
        </div>
      ) : activeTab === 'facilities' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {facilities.map((fac) => (
            <div key={fac.id} className="clay-card !p-0 overflow-hidden group hover:-translate-y-2 transition-all duration-500 border border-white/40">
              <div className="h-48 bg-slate-100 relative overflow-hidden">
                <img 
                  src={fac.images?.[0] || `https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=400`} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                  alt={fac.name} 
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                   <p className="text-white text-xs font-bold leading-tight">{fac.description}</p>
                </div>
                <div className="absolute top-4 right-4 px-3 py-1 bg-white/90 backdrop-blur-md rounded-xl text-[10px] font-black text-sky-600 shadow-lg">
                  ₹{fac.booking_fee || 0}/hr
                </div>
              </div>
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                   <h3 className="text-xl font-black text-[#2c3e50]">{fac.name}</h3>
                   <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">{fac.status || 'Available'}</span>
                </div>
                <button 
                  onClick={() => setBookingModal(fac)}
                  className="clay-button w-full bg-linear-to-r from-sky-500 to-indigo-600 shadow-sky-100 !py-3 font-black uppercase text-[10px] tracking-widest"
                >
                  Book Amenity
                </button>
              </div>
            </div>
          ))}
          {facilities.length === 0 && (
            <div className="col-span-full py-24 text-center opacity-40">
               <p className="text-sm font-black text-gray-400 uppercase tracking-widest italic">No amenities listed yet.</p>
            </div>
          )}
        </div>
      ) : (
        <div className="clay-card !p-0 overflow-hidden border border-white/40 shadow-2xl">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-sky-50/50">
                <th className="py-4 px-6 font-black text-[10px] text-sky-700 uppercase tracking-widest">Amenity</th>
                <th className="py-4 px-6 font-black text-[10px] text-sky-700 uppercase tracking-widest">Schedule</th>
                <th className="py-4 px-6 font-black text-[10px] text-sky-700 uppercase tracking-widest">Cost</th>
                <th className="py-4 px-6 font-black text-[10px] text-sky-700 uppercase tracking-widest text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-sky-50/20 transition-colors">
                  <td className="py-4 px-6">
                    <p className="text-sm font-black text-[#2c3e50]">{b.facility?.name}</p>
                    <p className="text-[10px] text-gray-400 uppercase">Confirmed</p>
                  </td>
                  <td className="py-4 px-6">
                    <p className="text-xs font-bold text-indigo-600">{new Date(b.date).toLocaleDateString()}</p>
                    <p className="text-[10px] text-gray-400">{b.start_time} - {b.end_time}</p>
                  </td>
                  <td className="py-4 px-6 text-sm font-black text-[#2c3e50]">₹{b.total_fee}</td>
                  <td className="py-4 px-6 text-right">
                    <button onClick={() => handleCancel(b.id)} className="text-[10px] font-black uppercase text-rose-500 bg-rose-50 px-3 py-1.5 rounded-lg shadow-xs hover:bg-rose-600 hover:text-white transition-all">Cancel</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {bookings.length === 0 && (
            <div className="py-24 text-center opacity-40 italic">
               <p className="text-sm font-black text-gray-400 uppercase tracking-widest">No reservation history.</p>
            </div>
          )}
        </div>
      )}

      {/* Booking Modal */}
      <Modal 
        isOpen={!!bookingModal} 
        onClose={() => setBookingModal(null)} 
        title={`Reserve ${bookingModal?.name}`}
      >
        <form onSubmit={handleBooking} className="space-y-4">
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Pick a Date</label>
            <input type="date" required value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="clay-input w-full" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">From</label>
              <input type="time" required value={formData.start_time} onChange={e => setFormData({...formData, start_time: e.target.value})} className="clay-input w-full" />
            </div>
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">To</label>
              <input type="time" required value={formData.end_time} onChange={e => setFormData({...formData, end_time: e.target.value})} className="clay-input w-full" />
            </div>
          </div>
          <div className="p-4 bg-sky-50 rounded-2xl border border-sky-100">
             <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] font-black text-sky-600 uppercase">Estimated Total</span>
                <span className="text-lg font-black text-indigo-700">₹{bookingModal?.booking_fee || 0}</span>
             </div>
             <p className="text-[9px] font-bold text-sky-400 uppercase tracking-widest">Pay at facility or in next invoice</p>
          </div>
          <div className="pt-6 flex gap-4">
            <button type="button" onClick={() => setBookingModal(null)} className="clay-button bg-white !text-gray-400 flex-1 border border-gray-100">Cancel</button>
            <button type="submit" className="clay-button bg-linear-to-r from-sky-500 to-indigo-600 flex-1 shadow-sky-100 font-black uppercase text-[10px] tracking-widest">Confirm Slot</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Bookings;
