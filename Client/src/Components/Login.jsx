import { useEffect, useState } from "react";
import { useAppContext, normalizeRole } from "../context/AppContext";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { X, Mail, Lock, User, Phone, Tractor, KeyRound } from "lucide-react";

const Login = () => {
  const { setShowLogin, setToken, setUser, axios, language = "en", authMode, setAuthMode, setIsOwner } =
    useAppContext();
  const navigate = useNavigate();
  const [state, setState] = useState(authMode || "login");
  const [role, setRole] = useState("farmer");

  useEffect(() => {
    setState(authMode || "login");
  }, [authMode]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [mfaRequired, setMfaRequired] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const onsubmitHandler = async (event) => {
    event.preventDefault();
    if (isLoading) return;

    if (state === "register") {
      if (!name || !email || !phone || !password || !confirmPassword) {
        toast.error(language === "hi" ? "कृपया सभी आवश्यक विवरण भरें।" : "Please fill in all signup fields.");
        return;
      }
      if (password !== confirmPassword) {
        toast.error(language === "hi" ? "पासवर्ड मेल नहीं खा रहे हैं।" : "Passwords do not match.");
        return;
      }
    }

    setIsLoading(true);
    try {
      const requestBody =
        state === "register"
          ? { name: name.trim(), email: email.trim(), phone: phone.trim(), password, confirmPassword, role }
          : { email: email.trim(), password, ...(mfaRequired && mfaCode ? { mfaCode: mfaCode.trim() } : {}) };

      const { data } = await axios.post(`/api/user/${state}`, requestBody);
      if (data.success) {
        const authToken = data.token;
        const userData = data.user || { role: "farmer", name };
        const normalizedRole = normalizeRole(userData.role);
        const isOwnerUser = normalizedRole === "owner";

        setToken(authToken);
        setUser({ ...userData, role: normalizedRole });
        localStorage.setItem("token", authToken);
        setIsOwner(isOwnerUser);
        localStorage.setItem("isOwner", String(isOwnerUser));

        setShowLogin(false);
        toast.success(`Welcome ${userData.name || "User"}!`);
        if (normalizedRole === "superadmin") navigate("/superadmin/dashboard");
        else if (normalizedRole === "admin") navigate("/admin/dashboard");
        else if (isOwnerUser) navigate("/owner/dashboard");
        else navigate("/farmer/dashboard");
      } else {
        toast.error(data.message || "Authentication failed");
      }
    } catch (error) {
      const msg = error.response?.data?.message || error.message;
      if (msg?.toLowerCase().includes("multi-factor")) {
        setMfaRequired(true);
      }
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      onClick={() => {
        setShowLogin(false);
        setAuthMode("login");
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#26332B]/50 antialiased"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-sm bg-white rounded-lg shadow-lg border border-[#DCE2DC] p-6 sm:p-7 max-h-[92vh] overflow-y-auto"
      >
        <button
          type="button"
          onClick={() => {
            setShowLogin(false);
            setAuthMode("login");
          }}
          aria-label="Close dialog"
          className="absolute top-4 right-4 p-1.5 rounded-lg text-[#26332B]/50 hover:text-[#26332B] hover:bg-[#F8F7F2] transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-5">
          <div className="w-10 h-10 rounded-lg bg-[#245B36] text-white flex items-center justify-center mx-auto mb-2.5">
            <Tractor className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-[#26332B] tracking-tight">
            {state === "login"
              ? language === "hi"
                ? "लॉग इन करें"
                : "Sign In to KrishiRent"
              : language === "hi"
              ? "नया खाता बनाएं"
              : "Create Account"}
          </h2>
          <p className="text-xs text-[#26332B]/70 mt-0.5">
            {state === "login"
              ? language === "hi"
                ? "अपनी बुकिंग व उपकरण प्रबंधित करने के लिए लॉग इन करें"
                : "Sign in to book or manage equipment"
              : language === "hi"
              ? "किराए पर उपकरण लेने या जोड़ने के लिए पंजीकरण करें"
              : "Register to rent or list agricultural equipment"}
          </p>
        </div>

        <form onSubmit={onsubmitHandler} className="space-y-3.5">
          {state === "register" && (
            <>
              <div>
                <label className="block text-xs font-semibold text-[#26332B] mb-1">
                  {language === "hi" ? "पूरा नाम" : "Full Name"}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#26332B]/45 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    onChange={(e) => setName(e.target.value)}
                    value={name}
                    placeholder="Rameshwar Yadav"
                    className="w-full pl-9 pr-3 py-2 text-xs bg-[#F8F7F2] border border-[#DCE2DC] rounded-lg text-[#26332B] focus:outline-none focus:border-[#245B36] focus:bg-white"
                    type="text"
                    required
                  />
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#26332B] mb-1">
                  {language === "hi" ? "खाता प्रकार" : "Account Type"}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {["farmer", "owner"].map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setRole(option)}
                      className={`rounded-lg border px-2 py-2 text-xs font-semibold transition cursor-pointer ${
                        role === option
                          ? "border-[#245B36] bg-[#E8F1E5] text-[#245B36]"
                          : "border-[#DCE2DC] bg-white text-[#26332B]/70"
                      }`}
                    >
                      {option === "farmer"
                        ? language === "hi"
                          ? "किसान"
                          : "Farmer"
                        : language === "hi"
                        ? "उपकरण मालिक"
                        : "Equipment Owner"}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#26332B] mb-1">
                  {language === "hi" ? "मोबाइल नंबर" : "Phone Number"}
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#26332B]/45 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    onChange={(e) => setPhone(e.target.value)}
                    value={phone}
                    placeholder="9876543210"
                    className="w-full pl-9 pr-3 py-2 text-xs bg-[#F8F7F2] border border-[#DCE2DC] rounded-lg text-[#26332B] focus:outline-none focus:border-[#245B36] focus:bg-white"
                    type="tel"
                    required
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#26332B] mb-1">
              {language === "hi" ? "ईमेल पता" : "Email Address"}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#26332B]/45 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                onChange={(e) => setEmail(e.target.value)}
                value={email}
                placeholder="farmer@example.com"
                className="w-full pl-9 pr-3 py-2 text-xs bg-[#F8F7F2] border border-[#DCE2DC] rounded-lg text-[#26332B] focus:outline-none focus:border-[#245B36] focus:bg-white"
                type="email"
                required
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-[#26332B]">
                {language === "hi" ? "पासवर्ड" : "Password"}
              </label>
              {state === "login" && (
                <Link
                  to="/forgot-password"
                  onClick={() => setShowLogin(false)}
                  className="text-[11px] font-medium text-[#245B36] hover:underline"
                >
                  {language === "hi" ? "पासवर्ड भूल गए?" : "Forgot?"}
                </Link>
              )}
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#26332B]/45 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                onChange={(e) => setPassword(e.target.value)}
                value={password}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2 text-xs bg-[#F8F7F2] border border-[#DCE2DC] rounded-lg text-[#26332B] focus:outline-none focus:border-[#245B36] focus:bg-white"
                type="password"
                required
              />
            </div>
          </div>

          {state === "register" && (
            <div>
              <label className="block text-xs font-semibold text-[#26332B] mb-1">
                {language === "hi" ? "पासवर्ड की पुष्टि" : "Confirm Password"}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#26332B]/45 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  value={confirmPassword}
                  placeholder="Repeat password"
                  className="w-full pl-9 pr-3 py-2 text-xs bg-[#F8F7F2] border border-[#DCE2DC] rounded-lg text-[#26332B] focus:outline-none focus:border-[#245B36] focus:bg-white"
                  type="password"
                  required
                />
              </div>
            </div>
          )}

          {mfaRequired && state === "login" && (
            <div>
              <label className="block text-xs font-semibold text-[#26332B] mb-1">
                {language === "hi" ? "2FA कोड" : "MFA Code"}
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#26332B]/45 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  onChange={(e) => setMfaCode(e.target.value)}
                  value={mfaCode}
                  placeholder="6-digit code"
                  className="w-full pl-9 pr-3 py-2 text-xs bg-[#F8F7F2] border border-[#DCE2DC] rounded-lg text-[#26332B] focus:outline-none focus:border-[#245B36] focus:bg-white"
                  type="text"
                  required
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 px-4 bg-[#245B36] hover:bg-[#1B4629] disabled:opacity-50 text-white font-semibold text-xs rounded-lg transition cursor-pointer mt-2"
          >
            {isLoading
              ? "Please wait..."
              : state === "login"
              ? language === "hi"
                ? "लॉग इन"
                : "Sign In"
              : language === "hi"
              ? "खाता बनाएं"
              : "Create Account"}
          </button>
        </form>

        <div className="mt-4 pt-3 border-t border-[#DCE2DC] text-center">
          {state === "login" ? (
            <p className="text-xs text-[#26332B]/70">
              {language === "hi" ? "खाता नहीं है?" : "Don't have an account?"}{" "}
              <button
                type="button"
                onClick={() => {
                  setState("register");
                  setAuthMode("register");
                }}
                className="text-[#245B36] font-semibold hover:underline cursor-pointer"
              >
                {language === "hi" ? "रजिस्टर करें" : "Register now"}
              </button>
            </p>
          ) : (
            <p className="text-xs text-[#26332B]/70">
              {language === "hi" ? "पहले से खाता है?" : "Already have an account?"}{" "}
              <button
                type="button"
                onClick={() => {
                  setState("login");
                  setAuthMode("login");
                }}
                className="text-[#245B36] font-semibold hover:underline cursor-pointer"
              >
                {language === "hi" ? "लॉग इन करें" : "Sign in here"}
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
