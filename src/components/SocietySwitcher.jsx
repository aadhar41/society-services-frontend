import { useAuth } from '../context/AuthContext';

const SocietySwitcher = () => {
  const { user, selectedSociety, selectSociety } = useAuth();
  
  if (!user || !user.societies || user.societies.length <= 1) {
    return null;
  }

  return (
    <div className="relative group">
      <select
        value={selectedSociety?.id || ''}
        onChange={(e) => {
          const society = user.societies.find(s => s.id === parseInt(e.target.value));
          selectSociety(society);
        }}
        className="clay-card !py-1 !px-3 text-sm font-bold text-sky-700 border border-sky-100 focus:outline-hidden cursor-pointer appearance-none pr-8 transition-all hover:border-sky-300"
      >
        <option value="" disabled>Switch Society...</option>
        {user.societies.map((society) => (
          <option key={society.id} value={society.id}>
            {society.name}
          </option>
        ))}
      </select>
      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-sky-500">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
  );
};

export default SocietySwitcher;
