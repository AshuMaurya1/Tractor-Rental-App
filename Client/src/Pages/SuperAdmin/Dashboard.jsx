import { useEffect, useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { Users, Tractor, CalendarCheck, ShieldCheck, RefreshCw } from 'lucide-react';

const cardStyles = 'rounded-xl border border-stone-200 bg-white p-5 shadow-xs';

const SuperAdminDashboard = () => {
  const { token, axios, currency = '₹' } = useAppContext();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/superadmin/dashboard');
      setDashboard(response.data.dashboard);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchDashboard();
  }, [axios, token]);

  if (loading) {
    return (
      <div className="py-12 text-center text-xs text-stone-500">
        <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2 text-stone-400" />
        Loading platform control overview...
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center text-xs text-rose-700">
        Unable to load dashboard metrics. Please check network connection or verify authorization.
      </div>
    );
  }

  return (
    <div className="space-y-6 antialiased">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-stone-200 bg-white p-6 shadow-xs">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">Root Control Center</span>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">Platform Operations Overview</h1>
          <p className="mt-1 text-xs sm:text-sm text-stone-500">Live operational stats, booking queues, and system integrity metrics.</p>
        </div>
        <button
          onClick={fetchDashboard}
          className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg border border-stone-300 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 transition"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh Metrics</span>
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className={cardStyles}>
          <span className="text-xs font-semibold text-stone-500 uppercase">Total User Accounts</span>
          <h3 className="mt-1 text-2xl font-black text-stone-900">{dashboard.totalUsers}</h3>
          <p className="mt-1 text-[11px] text-stone-400">Farmers, owners & admins</p>
        </div>
        <div className={cardStyles}>
          <span className="text-xs font-semibold text-stone-500 uppercase">Verified Fleet Owners</span>
          <h3 className="mt-1 text-2xl font-black text-stone-900">{dashboard.totalOwners}</h3>
          <p className="mt-1 text-[11px] text-stone-400">Agricultural fleet partners</p>
        </div>
        <div className={cardStyles}>
          <span className="text-xs font-semibold text-stone-500 uppercase">Total Machinery Listed</span>
          <h3 className="mt-1 text-2xl font-black text-stone-900">{dashboard.totalTractors}</h3>
          <p className="mt-1 text-[11px] text-stone-400">Tractors & implements</p>
        </div>
        <div className={cardStyles}>
          <span className="text-xs font-semibold text-emerald-800 uppercase">Gross Booking Volume</span>
          <h3 className="mt-1 text-2xl font-black text-emerald-800">{currency}{Number(dashboard.totalRevenue || 0).toLocaleString('en-IN')}</h3>
          <p className="mt-1 text-[11px] text-stone-400">Total marketplace transactions</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Booking Summary */}
        <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-stone-800 border-b border-stone-100 pb-2">
            Booking & Reservation Status
          </h2>
          <div className="divide-y divide-stone-100 text-xs">
            <div className="flex justify-between py-2.5">
              <span className="text-stone-600">Active Rentals in Progress</span>
              <strong className="text-stone-900 font-black">{dashboard.activeBookings}</strong>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="text-amber-700 font-semibold">Pending Owner Confirmation</span>
              <strong className="text-amber-700 font-black">{dashboard.pendingBookings}</strong>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="text-emerald-800 font-semibold">Completed Rentals</span>
              <strong className="text-emerald-800 font-black">{dashboard.completedBookings}</strong>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="text-stone-500">Cancelled / Declined</span>
              <strong className="text-stone-700 font-black">{dashboard.cancelledBookings}</strong>
            </div>
          </div>
        </div>

        {/* Recent Admin & Activity Logs */}
        <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-stone-800 border-b border-stone-100 pb-2">
            Recent Administrative Actions
          </h2>
          <div className="space-y-2.5 text-xs">
            {dashboard.recentActivity?.length ? dashboard.recentActivity.slice(0, 5).map((log) => (
              <div key={log._id} className="rounded-lg bg-stone-50 p-2.5 border border-stone-200/60">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-stone-900">{log.action}</span>
                  <span className="text-[10px] text-stone-400">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <p className="text-[11px] text-stone-600 mt-0.5">
                  By {log.admin?.name || 'Administrator'} • {log.reason || 'Routine operation'}
                </p>
              </div>
            )) : (
              <p className="py-4 text-center text-stone-400">No recent activity logs found.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
