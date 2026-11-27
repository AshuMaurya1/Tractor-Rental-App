import { Menu, LogOut, ShieldCheck } from 'lucide-react';

const SuperAdminNavbar = ({ mobileOpen, setMobileOpen, logout }) => {
  return (
    <header className="sticky top-0 z-20 border-b border-stone-200 bg-white">
      <div className="flex items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            className="rounded-lg border border-stone-200 p-2 text-stone-700 hover:bg-stone-50 lg:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation"
          >
            <Menu className="h-4 w-4" />
          </button>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">SuperAdmin Workspace</p>
            <h2 className="text-base font-bold text-stone-800">Platform Control Center</h2>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-semibold text-emerald-800 sm:flex">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
            <span>Root SuperAdmin</span>
          </div>
          <button
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default SuperAdminNavbar;
