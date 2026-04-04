import { Link, useLocation } from 'react-router-dom';

/**
 * Auto-generates breadcrumbs from the current URL path.
 * Each segment is capitalised and linked.
 * The home crumb always appears first.
 */

const ROUTE_LABELS = {
  '':             'Dashboard',
  infrastructure: 'Infrastructure',
  accounting:     'Accounting',
  complaints:     'Helpdesk',
  visitors:       'Security',
  bookings:       'Facility Bookings',
  communication:  'Communication',
  members:        'Community',
  staff:          'Staff & Vendors',
  documents:      'Documents',
  societies:      'Societies',
  meetings:       'Meetings',
  parking:        'Parking',
  assets:         'Asset Management',
  admin:          'System Admin',
  users:          'User Management',
  licenses:       'License Hub',
  modules:        'Module Manager',
  settings:       'Global Settings',
};

const HomeIcon = () => (
  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5"
      d="M3 12l9-9 9 9M5 10v9a1 1 0 001 1h4v-5h4v5h4a1 1 0 001-1v-9" />
  </svg>
);

const ChevronIcon = () => (
  <svg className="w-3 h-3 text-gray-300 mx-1 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
  </svg>
);

const Breadcrumbs = () => {
  const { pathname } = useLocation();

  // Split path and filter out empty strings
  const segments = pathname.split('/').filter(Boolean);

  // Build crumb chain: always start with home
  const crumbs = [{ label: 'Dashboard', path: '/', isHome: true }];

  segments.forEach((seg, idx) => {
    const path = '/' + segments.slice(0, idx + 1).join('/');
    const label = ROUTE_LABELS[seg] ?? seg.charAt(0).toUpperCase() + seg.slice(1);
    crumbs.push({ label, path, isHome: false });
  });

  // On the dashboard itself, just show a single home crumb
  if (crumbs.length === 1) return null;

  return (
    <nav aria-label="Breadcrumb" className="flex items-center mb-6">
      <ol className="flex items-center flex-wrap gap-0.5">
        {crumbs.map((crumb, idx) => {
          const isLast = idx === crumbs.length - 1;
          return (
            <li key={crumb.path} className="flex items-center">
              {idx > 0 && <ChevronIcon />}
              {isLast ? (
                /* Current page — not a link */
                <span className="flex items-center gap-1.5 text-[11px] font-black text-sky-600 uppercase tracking-widest">
                  {crumb.isHome && <HomeIcon />}
                  {crumb.label}
                </span>
              ) : (
                <Link
                  to={crumb.path}
                  className="flex items-center gap-1.5 text-[11px] font-bold text-gray-400 uppercase tracking-widest 
                    hover:text-sky-500 transition-colors duration-200"
                >
                  {crumb.isHome && <HomeIcon />}
                  {crumb.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
