import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Tractor, ShieldCheck } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { toast } from 'react-hot-toast';

const SignupPage = () => {
  const { axios, setToken, setUser, setIsOwner } = useAppContext();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'farmer',
    acceptTerms: false,
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.acceptTerms) {
      toast.error('Please accept the terms and conditions.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await axios.post('/api/user/register', {
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
        confirmPassword: form.confirmPassword,
        role: form.role,
      });

      if (!data.success) throw new Error(data.message || 'Registration failed');

      const userData = data.user || { role: form.role, name: form.name };
      const isOwnerRole = form.role === 'owner';
      localStorage.setItem('token', data.token);
      localStorage.setItem('isOwner', String(isOwnerRole));
      setToken(data.token);
      setIsOwner(isOwnerRole);
      setUser(userData);
      toast.success('Registration successful! Welcome to TractorRental.');
      navigate(isOwnerRole ? '/owner/dashboard' : '/farmer/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 px-4 py-10 text-stone-800 flex items-center justify-center">
      <div className="mx-auto grid w-full max-w-4xl overflow-hidden rounded-xl border border-stone-200 bg-white shadow-xs lg:grid-cols-2">
        {/* Left Column */}
        <div className="hidden bg-emerald-800 p-8 text-white lg:flex lg:flex-col lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-lg bg-emerald-900/60 px-3 py-1.5 text-xs font-semibold">
              <Tractor className="h-4 w-4" />
              <span>TractorRental</span>
            </div>
            <h1 className="mt-8 text-3xl font-bold leading-tight">Join India's Farm Machinery Network.</h1>
            <p className="mt-3 text-xs leading-relaxed text-emerald-100">
              Create a free account to hire farm machinery or list your tractors for verified local renters.
            </p>
          </div>
          <div className="rounded-lg border border-emerald-700/60 bg-emerald-900/40 p-4 text-xs space-y-1.5">
            <div className="flex items-center gap-2 text-emerald-300 font-bold">
              <ShieldCheck className="h-4 w-4" />
              <span>Simple, Direct Accounts</span>
            </div>
            <p className="text-emerald-100 leading-normal">
              Register as a Farmer to book field equipment, or as an Equipment Owner to start receiving rental requests.
            </p>
          </div>
        </div>

        {/* Right Form Column */}
        <div className="p-6 sm:p-8">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">New Registration</span>
              <h2 className="mt-1 text-2xl font-bold text-stone-900">Create Account</h2>
            </div>
            <Link to="/login" className="text-xs font-bold text-emerald-800 hover:underline">
              Already registered?
            </Link>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">Full Name</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-xs text-stone-900 outline-none focus:border-emerald-700 focus:bg-white"
                placeholder="Ramesh Patel"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-xs text-stone-900 outline-none focus:border-emerald-700 focus:bg-white"
                  placeholder="ramesh@example.com"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-xs text-stone-900 outline-none focus:border-emerald-700 focus:bg-white"
                  placeholder="9876543210"
                />
              </div>
            </div>

            {/* Role Selection */}
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">I want to register as:</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setForm(prev => ({ ...prev, role: 'farmer' }))}
                  className={`rounded-lg border p-2 text-center text-xs font-bold transition ${
                    form.role === 'farmer' 
                      ? 'border-emerald-800 bg-emerald-50 text-emerald-900 ring-1 ring-emerald-800' 
                      : 'border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  🌾 Farmer / Renter
                </button>
                <button
                  type="button"
                  onClick={() => setForm(prev => ({ ...prev, role: 'owner' }))}
                  className={`rounded-lg border p-2 text-center text-xs font-bold transition ${
                    form.role === 'owner' 
                      ? 'border-emerald-800 bg-emerald-50 text-emerald-900 ring-1 ring-emerald-800' 
                      : 'border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  🚜 Equipment Owner
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">Password</label>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-xs text-stone-900 outline-none focus:border-emerald-700 focus:bg-white"
                  placeholder="Create password"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">Confirm Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-xs text-stone-900 outline-none focus:border-emerald-700 focus:bg-white"
                  placeholder="Confirm password"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1 text-xs text-stone-600">
              <input
                type="checkbox"
                id="terms"
                name="acceptTerms"
                checked={form.acceptTerms}
                onChange={handleChange}
                className="h-4 w-4 rounded border-stone-300 text-emerald-800 focus:ring-emerald-700"
                required
              />
              <label htmlFor="terms">
                I agree to the <span className="font-semibold text-stone-800">Rental Terms & Safety Policy</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-emerald-800 py-2.5 px-4 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-emerald-900 disabled:opacity-50 mt-2"
            >
              {loading ? 'Registering...' : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
