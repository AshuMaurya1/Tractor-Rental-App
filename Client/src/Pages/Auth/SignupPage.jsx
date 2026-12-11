import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Tractor, ShieldCheck, Eye, EyeOff } from "lucide-react";
import { useAppContext, normalizeRole } from "../../context/AppContext";
import { toast } from "react-hot-toast";

const SignupPage = () => {
  const { axios, setToken, setUser, setIsOwner, language = "en" } = useAppContext();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get("role") === "owner" ? "owner" : "farmer";

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    role: initialRole,
    acceptTerms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const paramRole = searchParams.get("role");
    if (paramRole === "owner" || paramRole === "farmer") {
      setForm((prev) => ({ ...prev, role: paramRole }));
    }
  }, [searchParams]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.acceptTerms) {
      toast.error(language === "hi" ? "कृपया नियम और शर्तें स्वीकार करें।" : "Please accept the terms and conditions.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error(language === "hi" ? "पासवर्ड मेल नहीं खा रहे हैं।" : "Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const { data } = await axios.post("/api/user/register", {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
        role: form.role,
      });

      if (!data.success) throw new Error(data.message || "Registration failed");

      const userData = data.user || { role: form.role, name: form.name };
      const role = normalizeRole(userData.role);
      const isOwnerRole = role === "owner";

      localStorage.setItem("token", data.token);
      localStorage.setItem("isOwner", String(isOwnerRole));
      setToken(data.token);
      setIsOwner(isOwnerRole);
      setUser({ ...userData, role });

      toast.success(
        language === "hi" ? "पंजीकरण सफल रहा! आपका स्वागत है।" : "Registration successful! Welcome to KrishiRent."
      );
      navigate(isOwnerRole ? "/owner/dashboard" : "/farmer/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F2] px-4 py-10 text-[#26332B] flex items-center justify-center">
      <div className="mx-auto grid w-full max-w-4xl overflow-hidden rounded-lg border border-[#DCE2DC] bg-white shadow-xs lg:grid-cols-2">
        {/* Left Column */}
        <div className="hidden bg-[#245B36] p-8 text-white lg:flex lg:flex-col lg:justify-between">
          <div>
            <Link to="/" className="inline-flex items-center gap-2 rounded-md bg-white/10 px-3 py-1.5 text-xs font-semibold">
              <Tractor className="h-4 w-4" />
              <span>KrishiRent</span>
            </Link>
            <h1 className="mt-8 text-3xl font-bold leading-tight">
              {language === "hi" ? "स्थानीय कृषि उपकरण नेटवर्क से जुड़ें।" : "Join your local farm equipment network."}
            </h1>
            <p className="mt-3 text-xs leading-relaxed text-[#E8F1E5]">
              {language === "hi"
                ? "किसान के रूप में किराए पर ट्रैक्टर लें या उपकरण मालिक के रूप में अपने यंत्र सूचीबद्ध करें।"
                : "Create an account as a farmer to book equipment or as an equipment owner to list your machinery."}
            </p>
          </div>
          <div className="rounded-lg border border-white/15 bg-black/15 p-4 text-xs space-y-1.5">
            <div className="flex items-center gap-2 text-[#D6A63C] font-bold">
              <ShieldCheck className="h-4 w-4" />
              <span>{language === "hi" ? "किसान और मालिक के लिए अलग डैशबोर्ड" : "Dedicated Role Workspaces"}</span>
            </div>
            <p className="text-[#E8F1E5]/90 leading-normal">
              {language === "hi"
                ? "सार्वजनिक पंजीकरण केवल किसान और उपकरण मालिक खातों के लिए उपलब्ध है।"
                : "Public registration is dedicated strictly to Farmer and Equipment Owner accounts."}
            </p>
          </div>
        </div>

        {/* Right Form Column */}
        <div className="p-6 sm:p-8">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#245B36]">
                {language === "hi" ? "नया खाता" : "New Registration"}
              </span>
              <h2 className="mt-1 text-2xl font-bold text-[#26332B]">
                {language === "hi" ? "अकाउंट बनाएं" : "Create Account"}
              </h2>
            </div>
            <Link to="/login" className="text-xs font-semibold text-[#245B36] hover:underline">
              {language === "hi" ? "पहले से खाता है?" : "Already registered?"}
            </Link>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label htmlFor="signup-name" className="mb-1 block text-xs font-semibold text-[#26332B]">
                {language === "hi" ? "पूरा नाम" : "Full Name"}
              </label>
              <input
                id="signup-name"
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-2 text-sm text-[#26332B] outline-none focus:border-[#245B36] focus:bg-white"
                placeholder="Ramesh Patel"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="signup-email" className="mb-1 block text-xs font-semibold text-[#26332B]">
                  {language === "hi" ? "ईमेल पता" : "Email Address"}
                </label>
                <input
                  id="signup-email"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-2 text-sm text-[#26332B] outline-none focus:border-[#245B36] focus:bg-white"
                  placeholder="ramesh@example.com"
                />
              </div>

              <div>
                <label htmlFor="signup-phone" className="mb-1 block text-xs font-semibold text-[#26332B]">
                  {language === "hi" ? "10-अंकीय मोबाइल नंबर" : "Phone Number (10 digits)"}
                </label>
                <input
                  id="signup-phone"
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-2 text-sm text-[#26332B] outline-none focus:border-[#245B36] focus:bg-white"
                  placeholder="9876543210"
                />
              </div>
            </div>

            <div>
              <span className="mb-1 block text-xs font-semibold text-[#26332B]">
                {language === "hi" ? "मैं खाता बनाना चाहता हूँ:" : "I want to register as:"}
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, role: "farmer" }))}
                  className={`rounded-lg border p-2.5 text-center text-xs font-semibold transition cursor-pointer ${
                    form.role === "farmer"
                      ? "border-[#245B36] bg-[#E8F1E5] text-[#245B36]"
                      : "border-[#DCE2DC] bg-[#F8F7F2] text-[#26332B]/75 hover:bg-white"
                  }`}
                >
                  {language === "hi" ? "किसान / किराएदार" : "Farmer / Customer"}
                </button>
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, role: "owner" }))}
                  className={`rounded-lg border p-2.5 text-center text-xs font-semibold transition cursor-pointer ${
                    form.role === "owner"
                      ? "border-[#245B36] bg-[#E8F1E5] text-[#245B36]"
                      : "border-[#DCE2DC] bg-[#F8F7F2] text-[#26332B]/75 hover:bg-white"
                  }`}
                >
                  {language === "hi" ? "उपकरण मालिक" : "Equipment Owner"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="signup-password" className="mb-1 block text-xs font-semibold text-[#26332B]">
                  {language === "hi" ? "पासवर्ड" : "Password"}
                </label>
                <div className="relative">
                  <input
                    id="signup-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-2 pr-9 text-sm text-[#26332B] outline-none focus:border-[#245B36] focus:bg-white"
                    placeholder="Min 8 chars"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#26332B]/50"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="signup-confirm" className="mb-1 block text-xs font-semibold text-[#26332B]">
                  {language === "hi" ? "पासवर्ड की पुष्टि करें" : "Confirm Password"}
                </label>
                <input
                  id="signup-confirm"
                  type="password"
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-2 text-sm text-[#26332B] outline-none focus:border-[#245B36] focus:bg-white"
                  placeholder="Repeat password"
                />
              </div>
            </div>

            <p className="text-[11px] text-[#26332B]/65">
              {language === "hi"
                ? "पासवर्ड में कम से कम 8 अक्षर, एक बड़ा अक्षर, एक छोटा अक्षर, एक अंक और एक विशेष चिन्ह (@#$!) होना चाहिए।"
                : "Password must be 8+ characters and include uppercase, lowercase, a number, and a special character."}
            </p>

            <div className="flex items-center gap-2 pt-1 text-xs text-[#26332B]/80">
              <input
                type="checkbox"
                id="terms"
                name="acceptTerms"
                checked={form.acceptTerms}
                onChange={handleChange}
                className="h-4 w-4 rounded border-[#DCE2DC] text-[#245B36] focus:ring-[#245B36]"
                required
              />
              <label htmlFor="terms">
                {language === "hi" ? "मैं किराया नियम और सुरक्षा नीति से सहमत हूँ।" : "I agree to the Rental Terms & Safety Policy."}
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#245B36] py-2.5 px-4 text-sm font-semibold text-white transition hover:bg-[#1B4629] disabled:opacity-50 cursor-pointer"
            >
              {loading
                ? language === "hi"
                  ? "खाता बन रहा है..."
                  : "Registering..."
                : language === "hi"
                ? "खाता बनाएं"
                : "Create Account"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
