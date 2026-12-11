import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Tractor, ShieldCheck, KeyRound } from "lucide-react";
import { useAppContext, normalizeRole } from "../../context/AppContext";
import { toast } from "react-hot-toast";

const LoginPage = () => {
  const { axios, setToken, setUser, setShowLogin, setIsOwner, language = "en" } = useAppContext();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [mfaRequired, setMfaRequired] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = { email: email.trim(), password };
      if (mfaRequired && mfaCode.trim()) {
        payload.mfaCode = mfaCode.trim();
      }
      const { data } = await axios.post("/api/user/login", payload);
      if (!data.success) throw new Error(data.message || "Invalid login attempt");

      localStorage.setItem("token", data.token);
      setToken(data.token);
      const userData = data.user || { role: "farmer" };
      const normalizedRole = normalizeRole(userData.role);
      setUser({ ...userData, role: normalizedRole });

      const isOwnerRole = normalizedRole === "owner";
      setIsOwner(isOwnerRole);
      localStorage.setItem("isOwner", String(isOwnerRole));

      toast.success(
        language === "hi"
          ? `स्वागत है, ${userData.name || "उपयोगकर्ता"}!`
          : `Welcome back, ${userData.name || "User"}!`
      );

      if (normalizedRole === "superadmin") navigate("/superadmin/dashboard");
      else if (normalizedRole === "admin") navigate("/admin/dashboard");
      else if (isOwnerRole) navigate("/owner/dashboard");
      else navigate("/farmer/dashboard");
    } catch (error) {
      const msg = error.response?.data?.message || error.message || "Login failed";
      if (msg.toLowerCase().includes("multi-factor")) {
        setMfaRequired(true);
      }
      toast.error(msg);
    } finally {
      setLoading(false);
      setShowLogin(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F2] px-4 py-10 text-[#26332B] flex items-center justify-center">
      <div className="mx-auto grid w-full max-w-4xl overflow-hidden rounded-lg border border-[#DCE2DC] bg-white shadow-xs lg:grid-cols-2">
        {/* Left Informational Column */}
        <div className="hidden bg-[#245B36] p-8 text-white lg:flex lg:flex-col lg:justify-between">
          <div>
            <Link to="/" className="inline-flex items-center gap-2 rounded-md bg-white/10 px-3 py-1.5 text-xs font-semibold">
              <Tractor className="h-4 w-4" />
              <span>KrishiRent</span>
            </Link>
            <h1 className="mt-8 text-3xl font-bold leading-tight">
              {language === "hi" ? "खेती के उपकरण अब आसान और पारदर्शी किराए पर।" : "Farm equipment rentals made simple."}
            </h1>
            <p className="mt-3 text-xs leading-relaxed text-[#E8F1E5]">
              {language === "hi"
                ? "अपनी बुकिंग देखने, उपकरण जोड़ने और सुरक्षित लेनदेन प्रबंधित करने के लिए लॉग इन करें।"
                : "Sign in to manage your equipment bookings, availability schedules, and rental invoices."}
            </p>
          </div>
          <div className="rounded-lg border border-white/15 bg-black/15 p-4 text-xs space-y-1.5">
            <div className="flex items-center gap-2 text-[#D6A63C] font-bold">
              <ShieldCheck className="h-4 w-4" />
              <span>{language === "hi" ? "सुरक्षित और सत्यापित मंच" : "Verified & Transparent Marketplace"}</span>
            </div>
            <p className="text-[#E8F1E5]/90 leading-normal">
              {language === "hi"
                ? "हर उपकरण सूची और मालिक की जांच की जाती है ताकि आपको सही समय पर विश्वसनीय मशीन मिल सके।"
                : "Every equipment listing and owner profile goes through review before becoming available for booking."}
            </p>
          </div>
        </div>

        {/* Right Form Column */}
        <div className="p-6 sm:p-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#245B36]">
                {language === "hi" ? "खाता लॉग इन" : "Account Sign In"}
              </span>
              <h2 className="mt-1 text-2xl font-bold text-[#26332B]">
                {language === "hi" ? "लॉग इन करें" : "Welcome Back"}
              </h2>
            </div>
            <Link to="/signup" className="text-xs font-semibold text-[#245B36] hover:underline">
              {language === "hi" ? "नया खाता बनाएं" : "Create account"}
            </Link>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="mb-1 block text-xs font-semibold text-[#26332B]">
                {language === "hi" ? "ईमेल पता" : "Email Address"}
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-2.5 text-sm text-[#26332B] outline-none transition focus:border-[#245B36] focus:bg-white"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label htmlFor="login-password" className="block text-xs font-semibold text-[#26332B]">
                  {language === "hi" ? "पासवर्ड" : "Password"}
                </label>
                <Link to="/forgot-password" className="text-xs font-medium text-[#245B36] hover:underline">
                  {language === "hi" ? "पासवर्ड भूल गए?" : "Forgot password?"}
                </Link>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-2.5 pr-10 text-sm text-[#26332B] outline-none transition focus:border-[#245B36] focus:bg-white"
                  placeholder={language === "hi" ? "पासवर्ड दर्ज करें" : "Enter your password"}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#26332B]/50 hover:text-[#26332B]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {mfaRequired && (
              <div className="rounded-lg border border-[#D6A63C]/50 bg-[#F8F7F2] p-3">
                <label htmlFor="login-mfa" className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#26332B]">
                  <KeyRound className="h-3.5 w-3.5 text-[#245B36]" />
                  <span>{language === "hi" ? "2FA सत्यापन कोड" : "Authenticator / MFA Code"}</span>
                </label>
                <input
                  id="login-mfa"
                  type="text"
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  placeholder="6-digit code"
                  className="w-full rounded-lg border border-[#DCE2DC] bg-white px-3 py-2 text-sm text-[#26332B] outline-none focus:border-[#245B36]"
                  required
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#245B36] py-2.5 px-4 text-sm font-semibold text-white transition hover:bg-[#1B4629] disabled:opacity-50 cursor-pointer"
            >
              {loading
                ? language === "hi"
                  ? "लॉग इन हो रहा है..."
                  : "Signing in..."
                : language === "hi"
                ? "लॉग इन करें"
                : "Sign In"}
            </button>
          </form>

          <div className="mt-6 border-t border-[#DCE2DC] pt-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#26332B]/70">
            <Link to="/" className="hover:text-[#245B36]">
              ← {language === "hi" ? "मुख्य पृष्ठ पर लौटें" : "Back to home"}
            </Link>
            <Link to="/admin/login" className="hover:text-[#245B36]">
              {language === "hi" ? "एडमिन लॉग इन" : "Administrator Login"}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
