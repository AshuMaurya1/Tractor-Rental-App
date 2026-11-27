import { NavLink } from 'react-router-dom';
import { Tractor, X } from 'lucide-react';

const links = [
  { label: 'Overview', to: '/superadmin/dashboard' },
  { label: 'Users', to: '/superadmin/users' },
  { label: 'Owners', to: '/superadmin/owners' },
  { label: 'Tractors', to: '/superadmin/tractors' },
  { label: 'Bookings', to: '/superadmin/bookings' },
  { label: 'Analytics', to: '/superadmin/analytics' },
  { label: 'Complaints', to: '/superadmin/complaints' },
  { label: 'Activity Logs', to: '/superadmin/activity-logs' },
  { label: 'Settings', to: '/superadmin/settings' },
  { label: 'Profile', to: '/superadmin/profile' },
];

const SuperAdminSidebar = ({ mobileOpen, setMobileOpen }) => {
  return (
    <>
      <aside className={`${mobileOpen ? 'translate-x-0' : '-translate-x-full'} fixed inset-y-0 left-0 z-40 w-64 border-r border-stone-800 bg-stone-900 text-stone-200 transition-transform duration-200 lg:static lg:translate-x-0`}>
        <div className="flex h-16 items-center justify-between border-b border-stone-800 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-800 text-white">
              <Tractor className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-emerald-400 leading-none">Root Workspace</p>
              <h1 className="text-base font-bold text-white mt-0.5">TractorRental</h1>
            </div>
          </div>
          <button
            className="rounded-lg border border-stone-700 p-1.5 text-stone-400 hover:text-white lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="space-y-1 p-3">
          {links.map(({ label, to }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-emerald-800 text-white font-bold shadow-xs'
                    : 'text-stone-300 hover:bg-stone-800 hover:text-white'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {mobileOpen && (
        <button
          aria-label="Close sidebar"
          className="fixed inset-0 z-30 bg-stone-950/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
    </>
  );
};

export default SuperAdminSidebar;
