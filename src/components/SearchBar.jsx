import { useRef, useEffect } from 'react';

/**
 * Debounced SearchBar component with an optional clear button.
 * Props:
 *   value: string
 *   onChange: (value: string) => void
 *   placeholder: string
 *   accentColor: string (Tailwind color name, e.g. 'sky')
 *   debounceMs: number (default 400)
 */
const SearchBar = ({ value, onChange, placeholder = 'Search...', accentColor = 'sky', debounceMs = 400 }) => {
  const timerRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  const handleChange = (e) => {
    const val = e.target.value;
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      onChange(val);
    }, debounceMs);
  };

  return (
    <div className="relative flex-1 min-w-[200px] max-w-xs">
      {/* Search icon */}
      <svg
        className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-${accentColor}-400 pointer-events-none`}
        fill="none" stroke="currentColor" viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
          d="M21 21l-4.35-4.35M17 11A6 6 0 105 11a6 6 0 0012 0z" />
      </svg>
      <input
        type="text"
        defaultValue={value}
        onChange={handleChange}
        placeholder={placeholder}
        className={`w-full pl-9 pr-8 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-100 rounded-2xl shadow-xs 
          focus:outline-none focus:ring-2 focus:ring-${accentColor}-100 focus:border-${accentColor}-300 
          placeholder:text-gray-300 placeholder:font-normal transition-all duration-200`}
      />
      {/* Clear button */}
      {value && (
        <button
          onClick={() => onChange('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500 transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
};

export default SearchBar;
