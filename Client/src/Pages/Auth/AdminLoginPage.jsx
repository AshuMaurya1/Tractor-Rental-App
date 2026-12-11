import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { useAppContext, normalizeRole } from "../../context/AppContext";
import { toast } from "react-hot-toast";

const AdminLoginPage = () => {
  const { axios, setToken, setUser } = useAppContext();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data } = await axios.post("/api/admin/login", { email: email.trim(), password });
      if (!data.success) throw new Error(data.message || "Admin login failed");

      const normalizedRole = normalizeRole(data.user?.role);
      localStorage.setItem("token", data.token);
      localStorage.setItem("isOwner", "false");
      setToken(data.token);
      setUser({ ...data.user, role: normalizedRole });
      toast.success("Admin login successful!");
      navigate(normalizedRole === "superadmin" ? "/superadmin/dashboard" : "/admin/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Admin access denied");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8F7F2] px-4 text-[#26332B]">
      <div className="w-full max-w-md rounded-lg border border-[#DCE2DC] bg-white p-8 shadow-xs">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-[#E8F1E5] text-[#245B36]">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <p className="text-center text-xs font-bold uppercase tracking-wider text-[#245B36]">
          Platform Administration
        </p>
        <h1 className="mt-2 text-center text-2xl font-bold text-[#26332B]">Admin Sign In</h1>
        <p className="mt-1 text-center text-xs text-[#26332B]/70">
          Authorized administrators and SuperAdmins only.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-email" className="mb-1 block text-xs font-semibold text-[#26332B]">
              Administrator Email
            </label>
            <input
              id="admin-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3.5 py-2.5 text-sm text-[#26332B] outline-none transition focus:border-[#245B36] focus:bg-white"
              placeholder="admin@tractorental.in"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-1 block text-xs font-semibold text-[#26332B]">
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3.5 py-2.5 pr-10 text-sm text-[#26332B] outline-none transition focus:border-[#245B36] focus:bg-white"
                placeholder="Enter password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#26332B]/50 hover:text-[#26332B]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#245B36] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1B4629] disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Signing in..." : "Sign In to Console"}
          </button>
        </form>

        <div className="mt-5 border-t border-[#DCE2DC] pt-4 text-center text-xs">
          <Link to="/" className="text-[#26332B]/70 hover:text-[#245B36]">
            ← Return to Marketplace
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
