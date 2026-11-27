import { useEffect, useState, useMemo } from 'react';
import { useAppContext } from '../../context/AppContext';
import { toast } from 'react-hot-toast';
import { 
  Users, 
  Tractor, 
  CalendarCheck, 
  ShieldCheck, 
  Search, 
  Filter, 
  RotateCcw, 
  AlertCircle, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  RefreshCw, 
  Edit3, 
  Settings, 
  Activity, 
  TrendingUp, 
  FileText,
  UserCheck
} from 'lucide-react';

const metricCard = 'rounded-xl border border-stone-200 bg-white p-5 shadow-xs';

const PageShell = ({ title, description, children, onRefresh, loading }) => (
  <div className="space-y-6 antialiased">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-stone-200 bg-white p-6 shadow-xs">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">SuperAdmin Operations</span>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">{title}</h1>
        <p className="mt-1 text-xs sm:text-sm text-stone-500">{description}</p>
      </div>
      {onRefresh && (
        <button
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg border border-stone-300 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 transition disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      )}
    </div>
    {children}
  </div>
);

// 1. Users Management Page
export const UsersPage = () => {
  const { axios } = useAppContext();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/api/superadmin/users');
      if (data.success && Array.isArray(data.users)) {
        setUsers(data.users);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleStatus = async (user) => {
    const isSuspended = user.isSuspended || user.accountStatus === 'Suspended';
    const nextStatus = isSuspended ? 'Active' : 'Suspended';
    const confirmAction = window.confirm(`Confirm: Change status of ${user.name} to ${nextStatus}?`);
    if (!confirmAction) return;

    try {
      const { data } = await axios.patch(`/api/superadmin/users/${user._id}/status`, {
        accountStatus: nextStatus,
        reason: 'SuperAdmin manual status toggle'
      });
      if (data.success) {
        toast.success(`User marked as ${nextStatus}`);
        fetchUsers();
      } else {
        toast.error(data.message || 'Status update failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchesSearch = !search || 
        (u.name && u.name.toLowerCase().includes(search.toLowerCase())) ||
        (u.email && u.email.toLowerCase().includes(search.toLowerCase())) ||
        (u.phone && u.phone.includes(search));
      const matchesRole = roleFilter === 'all' || u.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  const activeCount = users.filter(u => !u.isSuspended && u.accountStatus !== 'Suspended').length;
  const suspendedCount = users.filter(u => u.isSuspended || u.accountStatus === 'Suspended').length;

  return (
    <PageShell title="User Accounts" description="Manage all farmers, equipment owners, and staff across the marketplace." onRefresh={fetchUsers} loading={loading}>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className={metricCard}>
          <span className="text-xs font-semibold text-stone-500 uppercase">Total Registered</span>
          <h3 className="mt-1 text-2xl font-black text-stone-900">{users.length}</h3>
        </div>
        <div className={metricCard}>
          <span className="text-xs font-semibold text-emerald-700 uppercase">Active Accounts</span>
          <h3 className="mt-1 text-2xl font-black text-emerald-800">{activeCount}</h3>
        </div>
        <div className={metricCard}>
          <span className="text-xs font-semibold text-rose-700 uppercase">Suspended</span>
          <h3 className="mt-1 text-2xl font-black text-rose-700">{suspendedCount}</h3>
        </div>
      </div>

      <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative flex-1 w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-stone-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, phone..."
              className="w-full rounded-lg border border-stone-300 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-emerald-700"
            />
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <Filter className="h-3.5 w-3.5 text-stone-500" />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="rounded-lg border border-stone-300 bg-white py-1.5 px-2.5 text-xs font-semibold text-stone-700"
            >
              <option value="all">All Roles</option>
              <option value="farmer">Farmers</option>
              <option value="owner">Equipment Owners</option>
              <option value="admin">Administrators</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-stone-700 border-collapse">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-stone-500 uppercase tracking-wider text-[10px]">
                <th className="py-2.5 px-3">Name</th>
                <th className="py-2.5 px-3">Email</th>
                <th className="py-2.5 px-3">Phone</th>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Registered</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-stone-400">No users found matching query.</td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const isSusp = u.isSuspended || u.accountStatus === 'Suspended';
                  return (
                    <tr key={u._id} className="hover:bg-stone-50/60 transition">
                      <td className="py-3 px-3 font-semibold text-stone-900">{u.name}</td>
                      <td className="py-3 px-3 text-stone-600">{u.email}</td>
                      <td className="py-3 px-3 font-mono text-stone-600">{u.phone || '—'}</td>
                      <td className="py-3 px-3">
                        <span className="capitalize font-semibold text-stone-800 bg-stone-100 px-2 py-0.5 rounded text-[11px]">
                          {u.role || 'farmer'}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${isSusp ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'}`}>
                          {isSusp ? 'Suspended' : 'Active'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-stone-500">{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                      <td className="py-3 px-3 text-right">
                        {u.role !== 'superadmin' && (
                          <button
                            onClick={() => handleToggleStatus(u)}
                            className={`rounded px-2.5 py-1 text-[11px] font-bold border transition ${isSusp ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100' : 'border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100'}`}
                          >
                            {isSusp ? 'Reactivate' : 'Suspend'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </PageShell>
  );
};

// 2. Owners Management Page
export const OwnersPage = () => {
  const { axios, currency = '₹' } = useAppContext();
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchOwners = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/api/superadmin/owners');
      if (data.success && Array.isArray(data.owners)) {
        setOwners(data.owners);
      }
    } catch (err) {
      toast.error('Failed to load fleet owners');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOwners();
  }, []);

  const handleToggleStatus = async (owner) => {
    const isSusp = owner.isSuspended || owner.accountStatus === 'Suspended';
    const nextStatus = isSusp ? 'Active' : 'Suspended';
    if (!window.confirm(`Confirm: Change status of ${owner.name} to ${nextStatus}?`)) return;

    try {
      const { data } = await axios.patch(`/api/superadmin/owners/${owner._id}/status`, {
        accountStatus: nextStatus,
        reason: 'SuperAdmin owner moderation'
      });
      if (data.success) {
        toast.success(`Owner ${nextStatus}`);
        fetchOwners();
      }
    } catch {
      toast.error('Update failed');
    }
  };

  const filtered = useMemo(() => {
    return owners.filter((o) => {
      return !search || (o.name && o.name.toLowerCase().includes(search.toLowerCase())) ||
        (o.email && o.email.toLowerCase().includes(search.toLowerCase()));
    });
  }, [owners, search]);

  const totalFleetCount = owners.reduce((sum, o) => sum + (o.totalTractors || 0), 0);

  return (
    <PageShell title="Fleet Owners" description="Monitor registered equipment partners, fleet volume, and payouts." onRefresh={fetchOwners} loading={loading}>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className={metricCard}>
          <span className="text-xs font-semibold text-stone-500 uppercase">Registered Owners</span>
          <h3 className="mt-1 text-2xl font-black text-stone-900">{owners.length}</h3>
        </div>
        <div className={metricCard}>
          <span className="text-xs font-semibold text-emerald-800 uppercase">Total Machinery Listed</span>
          <h3 className="mt-1 text-2xl font-black text-emerald-800">{totalFleetCount}</h3>
        </div>
        <div className={metricCard}>
          <span className="text-xs font-semibold text-stone-500 uppercase">Active Rentals</span>
          <h3 className="mt-1 text-2xl font-black text-stone-900">
            {owners.reduce((sum, o) => sum + (o.activeBookings || 0), 0)}
          </h3>
        </div>
      </div>

      <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs space-y-4">
        <div className="relative max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-stone-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search owners..."
            className="w-full rounded-lg border border-stone-300 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-emerald-700"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-stone-500 uppercase tracking-wider text-[10px]">
                <th className="py-2.5 px-3">Owner</th>
                <th className="py-2.5 px-3">Email & Phone</th>
                <th className="py-2.5 px-3">Tractors Listed</th>
                <th className="py-2.5 px-3">Active Rentals</th>
                <th className="py-2.5 px-3">Total Earnings</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.map((o) => {
                const isSusp = o.isSuspended || o.accountStatus === 'Suspended';
                return (
                  <tr key={o._id} className="hover:bg-stone-50/60 transition">
                    <td className="py-3 px-3 font-bold text-stone-900">{o.name}</td>
                    <td className="py-3 px-3 text-stone-600">
                      <div>{o.email}</div>
                      <div className="text-[11px] font-mono text-stone-400">{o.phone || '—'}</div>
                    </td>
                    <td className="py-3 px-3 font-bold text-stone-900">{o.totalTractors || 0} machines</td>
                    <td className="py-3 px-3 text-stone-700">{o.activeBookings || 0}</td>
                    <td className="py-3 px-3 font-semibold text-emerald-800">{currency}{Number(o.totalEarnings || 0).toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${isSusp ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'}`}>
                        {isSusp ? 'Suspended' : 'Active'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => handleToggleStatus(o)}
                        className={`rounded px-2.5 py-1 text-[11px] font-bold border transition ${isSusp ? 'border-emerald-300 bg-emerald-50 text-emerald-800' : 'border-rose-300 bg-rose-50 text-rose-700'}`}
                      >
                        {isSusp ? 'Reactivate' : 'Suspend'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </PageShell>
  );
};

// 3. Tractors Moderation Page
export const TractorsPage = () => {
  const { axios, currency = '₹' } = useAppContext();
  const [tractors, setTractors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchTractors = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/api/superadmin/tractors');
      if (data.success && Array.isArray(data.tractors)) {
        setTractors(data.tractors);
      }
    } catch {
      toast.error('Failed to load tractors');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTractors();
  }, []);

  const handleUpdateStatus = async (tractorId, nextStatus) => {
    try {
      const { data } = await axios.patch(`/api/superadmin/tractors/${tractorId}/status`, {
        status: nextStatus,
        reason: `SuperAdmin moderation: ${nextStatus}`
      });
      if (data.success) {
        toast.success(`Tractor status updated to ${nextStatus}`);
        fetchTractors();
      }
    } catch {
      toast.error('Failed to update status');
    }
  };

  const filtered = useMemo(() => {
    return tractors.filter(t => statusFilter === 'all' || (t.status || 'pending').toLowerCase() === statusFilter);
  }, [tractors, statusFilter]);

  return (
    <PageShell title="Equipment Moderation" description="Review all listed machinery, approve new tractors, and moderate fleet safety." onRefresh={fetchTractors} loading={loading}>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className={metricCard}>
          <span className="text-xs font-semibold text-emerald-700 uppercase">Approved & Live</span>
          <h3 className="mt-1 text-2xl font-black text-emerald-800">
            {tractors.filter(t => t.status === 'approved').length}
          </h3>
        </div>
        <div className={metricCard}>
          <span className="text-xs font-semibold text-amber-700 uppercase">Pending Review</span>
          <h3 className="mt-1 text-2xl font-black text-amber-700">
            {tractors.filter(t => t.status === 'pending' || !t.status).length}
          </h3>
        </div>
        <div className={metricCard}>
          <span className="text-xs font-semibold text-rose-700 uppercase">Rejected / Flagged</span>
          <h3 className="mt-1 text-2xl font-black text-rose-700">
            {tractors.filter(t => t.status === 'rejected').length}
          </h3>
        </div>
      </div>

      <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Filter className="h-3.5 w-3.5 text-stone-500" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-stone-300 py-1.5 px-2.5 text-xs font-semibold text-stone-700"
          >
            <option value="all">All Statuses</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-stone-500 uppercase tracking-wider text-[10px]">
                <th className="py-2.5 px-3">Equipment</th>
                <th className="py-2.5 px-3">Owner</th>
                <th className="py-2.5 px-3">Power & Specs</th>
                <th className="py-2.5 px-3">Location</th>
                <th className="py-2.5 px-3">Daily Rate</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Moderation Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.map((t) => (
                <tr key={t._id} className="hover:bg-stone-50/60 transition">
                  <td className="py-3 px-3">
                    <div className="font-bold text-stone-900">{t.brand} {t.model}</div>
                    <div className="text-[11px] text-stone-500">{t.category}</div>
                  </td>
                  <td className="py-3 px-3 text-stone-700">{t.owner?.name || 'Owner'}</td>
                  <td className="py-3 px-3 text-stone-600">{t.horsepower ? `${t.horsepower} HP` : '—'}</td>
                  <td className="py-3 px-3 text-stone-600">{t.districtName || t.location || '—'}</td>
                  <td className="py-3 px-3 font-semibold text-stone-900">{currency}{t.rentalPrice || t.pricePerDay || 0}</td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      t.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                      t.status === 'rejected' ? 'bg-rose-100 text-rose-800' :
                      'bg-amber-100 text-amber-800'
                    }`}>
                      {t.status || 'Pending'}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right space-x-1.5">
                    {t.status !== 'approved' && (
                      <button
                        onClick={() => handleUpdateStatus(t._id, 'approved')}
                        className="rounded px-2.5 py-1 text-[11px] font-bold bg-emerald-700 text-white hover:bg-emerald-800"
                      >
                        Approve
                      </button>
                    )}
                    {t.status !== 'rejected' && (
                      <button
                        onClick={() => handleUpdateStatus(t._id, 'rejected')}
                        className="rounded px-2.5 py-1 text-[11px] font-bold bg-rose-100 text-rose-800 hover:bg-rose-200"
                      >
                        Reject
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </PageShell>
  );
};

// 4. Bookings Management Page
export const BookingsPage = () => {
  const { axios, currency = '₹' } = useAppContext();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/api/superadmin/bookings');
      if (data.success && Array.isArray(data.bookings)) {
        setBookings(data.bookings);
      }
    } catch {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCorrectBooking = async (bookingId, status) => {
    try {
      const { data } = await axios.patch(`/api/superadmin/bookings/${bookingId}/correction`, {
        status,
        reason: 'SuperAdmin status correction'
      });
      if (data.success) {
        toast.success(`Booking status changed to ${status}`);
        fetchBookings();
      }
    } catch {
      toast.error('Update failed');
    }
  };

  return (
    <PageShell title="Bookings & Reservations" description="Oversight of all active, pending, and completed platform rentals." onRefresh={fetchBookings} loading={loading}>
      <div className="grid gap-4 sm:grid-cols-4">
        <div className={metricCard}>
          <span className="text-xs font-semibold text-stone-500 uppercase">Total Bookings</span>
          <h3 className="mt-1 text-2xl font-black text-stone-900">{bookings.length}</h3>
        </div>
        <div className={metricCard}>
          <span className="text-xs font-semibold text-emerald-800 uppercase">Confirmed</span>
          <h3 className="mt-1 text-2xl font-black text-emerald-800">
            {bookings.filter(b => b.status === 'confirmed').length}
          </h3>
        </div>
        <div className={metricCard}>
          <span className="text-xs font-semibold text-amber-700 uppercase">Pending</span>
          <h3 className="mt-1 text-2xl font-black text-amber-700">
            {bookings.filter(b => b.status === 'pending').length}
          </h3>
        </div>
        <div className={metricCard}>
          <span className="text-xs font-semibold text-stone-500 uppercase">Completed</span>
          <h3 className="mt-1 text-2xl font-black text-stone-900">
            {bookings.filter(b => b.status === 'completed').length}
          </h3>
        </div>
      </div>

      <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-stone-500 uppercase tracking-wider text-[10px]">
                <th className="py-2.5 px-3">Ref ID</th>
                <th className="py-2.5 px-3">Tractor</th>
                <th className="py-2.5 px-3">Farmer</th>
                <th className="py-2.5 px-3">Dates</th>
                <th className="py-2.5 px-3">Amount</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Correct Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {bookings.map((b) => (
                <tr key={b._id} className="hover:bg-stone-50/60 transition">
                  <td className="py-3 px-3 font-mono font-bold text-stone-800">#{b._id.slice(-6).toUpperCase()}</td>
                  <td className="py-3 px-3 text-stone-900 font-semibold">{b.tractor?.brand} {b.tractor?.model}</td>
                  <td className="py-3 px-3 text-stone-700">{b.user?.name || 'Farmer'}</td>
                  <td className="py-3 px-3 text-stone-500">
                    {new Date(b.startDate).toLocaleDateString('en-IN')} → {new Date(b.endDate).toLocaleDateString('en-IN')}
                  </td>
                  <td className="py-3 px-3 font-black text-stone-900">{currency}{Number(b.price || 0).toLocaleString('en-IN')}</td>
                  <td className="py-3 px-3">
                    <span className="capitalize px-2 py-0.5 rounded text-[10px] font-bold bg-stone-100 text-stone-800 border border-stone-200">
                      {b.status || 'pending'}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <select
                      value={b.status || 'pending'}
                      onChange={(e) => handleCorrectBooking(b._id, e.target.value)}
                      className="rounded border border-stone-300 bg-white py-1 px-2 text-[11px] font-semibold text-stone-800"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </PageShell>
  );
};

// 5. Analytics Page
export const AnalyticsPage = () => {
  const { axios, currency = '₹' } = useAppContext();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/superadmin/analytics');
      if (res.data.success && res.data.analytics) {
        setData(res.data.analytics);
      }
    } catch {
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  return (
    <PageShell title="Marketplace Analytics" description="Gross transaction volume, rental performance, and platform unit economics." onRefresh={fetchAnalytics} loading={loading}>
      <div className="grid gap-4 sm:grid-cols-4">
        <div className={metricCard}>
          <span className="text-xs font-semibold text-stone-500 uppercase">Gross GMV</span>
          <h3 className="mt-1 text-2xl font-black text-stone-900">{currency}{Number(data?.grossRevenue || 0).toLocaleString('en-IN')}</h3>
        </div>
        <div className={metricCard}>
          <span className="text-xs font-semibold text-emerald-800 uppercase">Completed Revenue</span>
          <h3 className="mt-1 text-2xl font-black text-emerald-800">{currency}{Number(data?.completedRevenue || 0).toLocaleString('en-IN')}</h3>
        </div>
        <div className={metricCard}>
          <span className="text-xs font-semibold text-stone-500 uppercase">Average Booking Value</span>
          <h3 className="mt-1 text-2xl font-black text-stone-900">{currency}{Math.round(data?.averageBookingValue || 0).toLocaleString('en-IN')}</h3>
        </div>
        <div className={metricCard}>
          <span className="text-xs font-semibold text-stone-500 uppercase">Total Completed Rentals</span>
          <h3 className="mt-1 text-2xl font-black text-stone-900">{data?.totalCompletedBookings || 0}</h3>
        </div>
      </div>
    </PageShell>
  );
};

// 6. Complaints & Disputes Page
export const ComplaintsPage = () => {
  const { axios } = useAppContext();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/api/superadmin/complaints');
      if (data.success && Array.isArray(data.complaints)) {
        setComplaints(data.complaints);
      }
    } catch {
      toast.error('Failed to load complaints');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleUpdateStatus = async (id, status) => {
    try {
      const { data } = await axios.patch(`/api/superadmin/complaints/${id}`, {
        status,
        resolution: `Resolved by SuperAdmin: ${status}`
      });
      if (data.success) {
        toast.success(`Complaint status: ${status}`);
        fetchComplaints();
      }
    } catch {
      toast.error('Failed to update complaint');
    }
  };

  return (
    <PageShell title="Support & Dispute Resolution" description="Review farmer escalations, mechanical breakdowns, and booking disputes." onRefresh={fetchComplaints} loading={loading}>
      <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs">
        {complaints.length === 0 ? (
          <div className="py-8 text-center text-xs text-stone-500">
            No complaints or disputes currently open on the platform.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-stone-500 uppercase tracking-wider text-[10px]">
                  <th className="py-2.5 px-3">Issue Title</th>
                  <th className="py-2.5 px-3">Customer</th>
                  <th className="py-2.5 px-3">Tractor</th>
                  <th className="py-2.5 px-3">Reported Date</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {complaints.map((c) => (
                  <tr key={c._id} className="hover:bg-stone-50/60 transition">
                    <td className="py-3 px-3">
                      <div className="font-bold text-stone-900">{c.title || 'Dispute'}</div>
                      <div className="text-[11px] text-stone-500">{c.description}</div>
                    </td>
                    <td className="py-3 px-3 text-stone-700">{c.user?.name || 'Customer'}</td>
                    <td className="py-3 px-3 text-stone-700">{c.tractor?.brand} {c.tractor?.model}</td>
                    <td className="py-3 px-3 text-stone-500">{new Date(c.createdAt).toLocaleDateString('en-IN')}</td>
                    <td className="py-3 px-3">
                      <span className="capitalize px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                        {c.status || 'Open'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <select
                        value={c.status || 'Open'}
                        onChange={(e) => handleUpdateStatus(c._id, e.target.value)}
                        className="rounded border border-stone-300 bg-white py-1 px-2 text-[11px] font-semibold text-stone-800"
                      >
                        <option value="Open">Open</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PageShell>
  );
};

// 7. Activity Logs Page
export const ActivityLogsPage = () => {
  const { axios } = useAppContext();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/api/superadmin/activity-logs');
      if (data.success && Array.isArray(data.logs)) {
        setLogs(data.logs);
      }
    } catch {
      toast.error('Failed to load activity logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <PageShell title="Security & Activity Audit Logs" description="Real-time audit log of administrative decisions, account suspensions, and fleet moderation." onRefresh={fetchLogs} loading={loading}>
      <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs">
        {logs.length === 0 ? (
          <div className="py-8 text-center text-xs text-stone-500">No activity logs recorded yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-stone-500 uppercase tracking-wider text-[10px]">
                  <th className="py-2.5 px-3">Timestamp</th>
                  <th className="py-2.5 px-3">Admin</th>
                  <th className="py-2.5 px-3">Action</th>
                  <th className="py-2.5 px-3">Entity</th>
                  <th className="py-2.5 px-3">Reason / Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {logs.map((log) => (
                  <tr key={log._id} className="hover:bg-stone-50/60 transition">
                    <td className="py-2.5 px-3 text-stone-500 whitespace-nowrap">{new Date(log.timestamp).toLocaleString('en-IN')}</td>
                    <td className="py-2.5 px-3 font-semibold text-stone-900">{log.admin?.name || 'System'}</td>
                    <td className="py-2.5 px-3 font-bold text-emerald-800">{log.action}</td>
                    <td className="py-2.5 px-3 text-stone-600">{log.targetEntity}</td>
                    <td className="py-2.5 px-3 text-stone-500">{log.reason || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PageShell>
  );
};

// 8. Platform Settings Page
export const SettingsPage = () => {
  const { axios } = useAppContext();
  const [settings, setSettings] = useState({
    commissionRate: 5,
    platformFeeRate: 2,
    supportEmail: 'support@tractorrental.in',
    maintenanceMode: false
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const { data } = await axios.get('/api/superadmin/settings');
        if (data.success && data.settings) {
          setSettings(data.settings);
        }
      } catch {
        // use defaults
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, [axios]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await axios.patch('/api/superadmin/settings', settings);
      if (data.success) {
        toast.success('Platform settings updated successfully!');
      } else {
        toast.error(data.message || 'Update failed');
      }
    } catch {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageShell title="Platform Settings" description="Adjust commissions, marketplace policies, and operational maintenance.">
      <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-xs max-w-2xl">
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-stone-700 uppercase tracking-wider mb-1">
              Commission Rate (%)
            </label>
            <input
              type="number"
              min="0"
              max="50"
              value={settings.commissionRate || ''}
              onChange={(e) => setSettings({ ...settings, commissionRate: Number(e.target.value) })}
              className="w-full rounded-lg border border-stone-300 py-2 px-3 text-stone-800 outline-none focus:border-emerald-700"
            />
          </div>

          <div>
            <label className="block font-bold text-stone-700 uppercase tracking-wider mb-1">
              Support Helpline Email
            </label>
            <input
              type="email"
              value={settings.supportEmail || ''}
              onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
              className="w-full rounded-lg border border-stone-300 py-2 px-3 text-stone-800 outline-none focus:border-emerald-700"
            />
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="m-mode"
              checked={Boolean(settings.maintenanceMode)}
              onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
              className="h-4 w-4 rounded border-stone-300 text-emerald-800 focus:ring-emerald-600"
            />
            <label htmlFor="m-mode" className="font-semibold text-stone-800">
              Maintenance Mode (Prevent non-admin bookings)
            </label>
          </div>

          <div className="pt-4 border-t border-stone-100">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-emerald-800 py-2 px-5 text-xs font-bold text-white hover:bg-emerald-900 transition disabled:opacity-50"
            >
              {saving ? 'Saving Settings...' : 'Save Settings'}
            </button>
          </div>
        </form>
      </div>
    </PageShell>
  );
};

// 9. Profile Page
export const ProfilePage = () => {
  const { user } = useAppContext();

  return (
    <PageShell title="Administrator Profile" description="Your SuperAdmin identity and system privileges.">
      <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-xs max-w-xl space-y-4 text-xs">
        <div className="flex items-center gap-4 border-b border-stone-100 pb-4">
          <div className="h-14 w-14 rounded-full bg-emerald-800 text-white flex items-center justify-center font-bold text-xl">
            {user?.name?.[0]?.toUpperCase() || 'A'}
          </div>
          <div>
            <h2 className="text-base font-bold text-stone-900">{user?.name || 'Administrator'}</h2>
            <span className="text-emerald-800 font-semibold uppercase text-[10px] tracking-wider bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              SuperAdmin Privilege
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between py-1.5 border-b border-stone-100">
            <span className="text-stone-500">Email Address</span>
            <span className="font-semibold text-stone-800">{user?.email || 'admin@tractorrental.in'}</span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-stone-100">
            <span className="text-stone-500">Assigned Role</span>
            <span className="font-semibold text-stone-800 uppercase">{user?.role || 'admin'}</span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-stone-100">
            <span className="text-stone-500">System Permissions</span>
            <span className="font-semibold text-emerald-800">Unrestricted Full Root Access</span>
          </div>
        </div>
      </div>
    </PageShell>
  );
};
