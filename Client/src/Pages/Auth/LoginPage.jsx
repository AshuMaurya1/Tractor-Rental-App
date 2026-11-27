import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Tractor, ShieldCheck } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { toast } from 'react-hot-toast';

const LoginPage = () => {
  const { axios, setToken, setUser, setShowLogin, setIsOwner } = useAppContext();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data } = await axios.post('/api/user/login', { email, password });
      if (!data.success) throw new Error(data.message || 'Invalid login attempt');

      localStorage.setItem('token', data.token);
      setToken(data.token);
      const user = data.user || { role: 'farmer' };
      setUser(user);
      toast.success(`Welcome back, ${user.name || 'User'}!`);

      const normalizedRole = ['user', 'customer'].includes(String(user.role || '').toLowerCase()) ? 'farmer' : String(user.role || '').toLowerCase();
      const isOwnerRole = normalizedRole === 'owner';
      setIsOwner(isOwnerRole);
      localStorage.setItem('isOwner', String(isOwnerRole));

      if (normalizedRole === 'admin') navigate('/admin/dashboard');
      else if (isOwnerRole) navigate('/owner/dashboard');
      else navigate('/farmer/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Login failed');
    } finally {
      setLoading(false);
      setShowLogin(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 px-4 py-12 text-stone-800 flex items-center justify-center">
      <div className="mx-auto grid w-full max-w-4xl overflow-hidden rounded-xl border border-stone-200 bg-white shadow-xs lg:grid-cols-2">
        {/* Left Informational Column */}
        <div className="hidden bg-emerald-800 p-8 text-white lg:flex lg:flex-col lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-lg bg-emerald-900/60 px-3 py-1.5 text-xs font-semibold">
              <Tractor className="h-4 w-4" />
              <span>TractorRental</span>
            </div>
            <h1 className="mt-8 text-3xl font-bold leading-tight">
              Agricultural machinery made accessible.
            </h1>
            <p className="mt-3 text-xs leading-relaxed text-emerald-100">
              Rent equipment when you need it, without buying it. Book verified tractors from local owners with transparent daily rates.
            </p>
          </div>
          <div className="rounded-lg border border-emerald-700/60 bg-emerald-900/40 p-4 text-xs space-y-1.5">
            <div className="flex items-center gap-2 text-emerald-300 font-bold">
              <ShieldCheck className="h-4 w-4" />
              <span>Field Verification Standard</span>
            </div>
            <p className="text-emerald-100 leading-normal">
              Every tractor listing is checked for hydraulic fitness, PTO functionality, and transparent owner documentation.
            </p>
          </div>
        </div>

        {/* Right Form Column */}
        <div className="p-6 sm:p-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">Account Sign In</span>
              <h2 className="mt-1 text-2xl font-bold text-stone-900">Welcome Back</h2>
            </div>
            <Link to="/signup" className="text-xs font-bold text-emerald-800 hover:underline">
              Create account
            </Link>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-xs text-stone-900 outline-none transition focus:border-emerald-700 focus:bg-white"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 pr-9 text-xs text-stone-900 outline-none transition focus:border-emerald-700 focus:bg-white"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-emerald-800 py-2.5 px-4 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-emerald-900 disabled:opacity-50"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 border-t border-stone-100 pt-4 text-center">
            <Link to="/admin/login" className="text-xs text-stone-500 hover:text-stone-800">
              Staff or Administrator? Sign in here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
