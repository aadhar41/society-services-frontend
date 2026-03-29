/**
 * Pagination component — matches the backend's `meta` response format.
 * Props:
 *   meta: { current_page, last_page, per_page, total, from, to }
 *   onPageChange: (page) => void
 *   onPerPageChange: (perPage) => void
 */
const Pagination = ({ meta, onPageChange, onPerPageChange, accentColor = 'sky' }) => {
  if (!meta || meta.last_page <= 1) return null;

  const { current_page, last_page, per_page, total, from, to } = meta;

  const getPages = () => {
    const pages = [];
    const delta = 2;
    for (let i = Math.max(1, current_page - delta); i <= Math.min(last_page, current_page + delta); i++) {
      pages.push(i);
    }
    return pages;
  };

  const btnBase = `min-w-[36px] h-9 px-2 rounded-xl text-xs font-black transition-all duration-200 flex items-center justify-center`;
  const btnActive = `bg-${accentColor}-500 text-white shadow-md scale-105`;
  const btnInactive = `bg-white text-gray-500 hover:bg-${accentColor}-50 hover:text-${accentColor}-600 shadow-xs border border-gray-100`;
  const btnDisabled = `bg-gray-50 text-gray-300 cursor-not-allowed`;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-gray-100/50 bg-white/40">
      {/* Info */}
      <div className="flex items-center gap-4">
        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
          Showing <span className="text-gray-600">{from ?? 0}–{to ?? 0}</span> of <span className="text-gray-600">{total}</span>
        </p>
        <select
          value={per_page}
          onChange={(e) => onPerPageChange(Number(e.target.value))}
          className="text-xs font-bold text-gray-500 bg-white border border-gray-100 rounded-xl px-2 py-1.5 shadow-xs focus:outline-none focus:ring-2 focus:ring-sky-100"
        >
          {[10, 15, 25, 50].map(n => (
            <option key={n} value={n}>{n} / page</option>
          ))}
        </select>
      </div>

      {/* Page buttons */}
      <div className="flex items-center gap-1.5">
        {/* Prev */}
        <button
          onClick={() => onPageChange(current_page - 1)}
          disabled={current_page === 1}
          className={`${btnBase} ${current_page === 1 ? btnDisabled : btnInactive}`}
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* First page + ellipsis */}
        {getPages()[0] > 1 && (
          <>
            <button onClick={() => onPageChange(1)} className={`${btnBase} ${btnInactive}`}>1</button>
            {getPages()[0] > 2 && <span className="text-gray-300 text-xs px-1">…</span>}
          </>
        )}

        {/* Page range */}
        {getPages().map(page => (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={`${btnBase} ${page === current_page ? btnActive : btnInactive}`}
          >
            {page}
          </button>
        ))}

        {/* Last page + ellipsis */}
        {getPages()[getPages().length - 1] < last_page && (
          <>
            {getPages()[getPages().length - 1] < last_page - 1 && <span className="text-gray-300 text-xs px-1">…</span>}
            <button onClick={() => onPageChange(last_page)} className={`${btnBase} ${btnInactive}`}>{last_page}</button>
          </>
        )}

        {/* Next */}
        <button
          onClick={() => onPageChange(current_page + 1)}
          disabled={current_page === last_page}
          className={`${btnBase} ${current_page === last_page ? btnDisabled : btnInactive}`}
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default Pagination;
