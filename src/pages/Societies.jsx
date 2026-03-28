import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Societies = () => {
  const { user, selectSociety } = useAuth();
  const navigate = useNavigate();

  const handleSelect = (society) => {
    selectSociety(society);
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#f0f2f5] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold text-[#2c3e50] mb-4">Select Your Society</h1>
          <p className="text-gray-500">Please choose a society to continue to your dashboard</p>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {user?.societies?.map((society) => (
            <div
              key={society.id}
              onClick={() => handleSelect(society)}
              className="clay-card cursor-pointer hover:-translate-y-2 transition-transform duration-300 group"
            >
              <div className="w-16 h-16 bg-sky-100 rounded-3xl mb-6 flex items-center justify-center text-sky-600 group-hover:scale-110 transition-transform">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-[#2c3e50] mb-2">{society.name}</h3>
              <p className="text-sm text-gray-400 mb-4">{society.address || 'Location information not available'}</p>
              <div className="flex items-center text-sky-600 font-semibold text-sm">
                Enter Portal
                <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          ))}

          {(!user?.societies || user.societies.length === 0) && (
            <div className="col-span-full clay-card text-center py-20">
              <div className="w-20 h-20 bg-gray-100 rounded-full mx-auto mb-6 flex items-center justify-center text-gray-400">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-[#2c3e50] mb-2">No Societies Found</h3>
              <p className="text-gray-500 mb-6">You don't seem to be a member of any society yet.</p>
              <button className="clay-button" onClick={() => navigate('/login')}>
                Back to Login
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Societies;
