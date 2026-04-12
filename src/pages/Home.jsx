import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const Home = () => {
  const { allowedModules, selectedSociety, user } = useAuth();
  const isPlotted = selectedSociety?.settings?.is_plotted;

  // Determine if current user is admin in this society
  const currentSocietyPivot = selectedSociety && user?.societies
    ? user.societies.find(s => s.id === selectedSociety.id)?.pivot
    : null;
  const isAdmin = user?.is_superadmin || currentSocietyPivot?.role_id === 1;

  // Show premium screen only if user has NO license AND is not a superadmin
  if (!user?.is_superadmin && !user?.license_id) {
    return (
      <div className="clay-card p-12 text-center max-w-2xl mx-auto mt-12 bg-white/50 backdrop-blur-sm">
        <div className="w-24 h-24 bg-linear-to-br from-indigo-500 to-purple-600 rounded-3xl mx-auto mb-8 flex items-center justify-center text-white shadow-2xl rotate-3">
          <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
        </div>
        <h2 className="text-3xl font-black text-slate-800 mb-4 tracking-tight">Premium Subscription Required</h2>
        <p className="text-slate-500 mb-10 leading-relaxed text-lg">
          Your society <span className="font-bold text-slate-700">"{selectedSociety?.name}"</span> is currently on a trial or limited access mode. 
          To unlock the full potential of our management suite, please assign a valid license.
        </p>
        <div className="space-y-4">
          <button className="w-full bg-linear-to-r from-sky-500 to-indigo-600 text-white font-bold py-4 rounded-2xl shadow-xl hover:shadow-sky-500/20 hover:-translate-y-0.5 transition-all">
            Upgrade Now
          </button>
          <p className="text-xs text-slate-400 font-medium">
            Contact your administrator if you believe this is an error.
          </p>
        </div>
      </div>
    );
  }

  const cards = [
    { 
      name: 'Infrastructure', 
      path: '/infrastructure', 
      module: 'infrastructure',
      description: `Wings, ${isPlotted ? 'Plots' : 'Units'}, and Parking allocations.`,
      color: 'sky',
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M13 3l3 3m0 0l-3 3m3-3H8" />
    },
    { 
      name: 'Meetings', 
      path: '/meetings', 
      module: 'meetings',
      description: 'Schedule and record society meetings.',
      color: 'fuchsia',
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
    },
    { 
      name: 'Accounting', 
      path: '/accounting', 
      module: 'accounting',
      description: 'Ledger, Invoices, and Payments.',
      color: 'indigo',
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
    },
    { 
      name: 'Complaints', 
      path: '/complaints', 
      module: 'complaints',
      description: 'Raise and track maintenance requests.',
      color: 'emerald',
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
    },
    { 
      name: 'Visitors', 
      path: '/visitors', 
      module: 'visitors',
      description: 'Pre-approvals and check-in logs.',
      color: 'amber',
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2m12-10a4 4 0 11-8 0 4 4 0 018 0z" />
    },
    { 
      name: 'Facility Booking', 
      path: '/bookings', 
      module: 'bookings',
      description: 'Reserve clubhouse, gym, and pool.',
      color: 'rose',
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    },
    { 
      name: 'Asset Management', 
      path: '/assets', 
      module: 'assets',
      description: 'Inventory and maintenance of assets.',
      color: 'teal',
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    },
    { 
      name: 'Parking', 
      path: '/parking', 
      module: 'parking',
      description: 'Manage slots and vehicle tags.',
      color: 'lime',
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
    },
    { 
      name: 'Communication', 
      path: '/communication', 
      module: 'communication',
      description: 'Notices, Polls, and Announcements.',
      color: 'violet',
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A1.76 1.76 0 017 15.143V5.41a1.76 1.76 0 011.564 1.733M18 13a3 3 0 100-6V7a3 3 0 013 3v2a3 3 0 01-3 3z" />
    },
    { 
      name: 'Members', 
      path: '/members', 
      module: 'members',
      description: 'Resident directory and documents.',
      color: 'cyan',
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
    },
    { 
      name: 'Staff & Vendors', 
      path: '/staff', 
      module: 'staff',
      description: 'Manage service providers and staff.',
      color: 'orange',
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    },
    { 
      name: 'Documents', 
      path: '/documents', 
      module: 'documents',
      description: 'Society bylaws and certificates.',
      color: 'gray',
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    },
    { 
      name: 'Security & Users', 
      path: '/security', 
      module: 'security',
      description: 'Manage Council Members and Staff roles.',
      color: 'rose',
      adminOnly: true,
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    },
    { 
      name: 'Module Access', 
      path: '/module-access', 
      module: 'security',
      description: 'Control module visibility for Council &amp; Staff.',
      color: 'indigo',
      adminOnly: true,
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    },
  ];

  const filteredCards = cards.filter(card => {
    if (card.adminOnly && !isAdmin) return false;
    return allowedModules.includes(card.module);
  });

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {filteredCards.map(card => (
        <Link key={card.path} to={card.path} className="clay-card hover:-translate-y-1 transition-transform cursor-pointer group">
          <div className={`w-10 h-10 bg-${card.color}-100 rounded-xl mb-4 flex items-center justify-center text-${card.color}-600 group-hover:scale-110 transition-transform shadow-inner`}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {card.icon}
            </svg>
          </div>
          <h3 className="text-lg font-bold text-[#2c3e50]">{card.name}</h3>
          <p className="mt-2 text-xs text-gray-500 leading-relaxed">
            {card.description}
          </p>
        </Link>
      ))}
    </div>
  );
};

export default Home;
