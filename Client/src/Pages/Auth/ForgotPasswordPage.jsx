import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { KeyRound, ArrowLeft } from "lucide-react";
import { useAppContext } from "../../context/AppContext";
import { toast } from "react-hot-toast";

const ForgotPasswordPage = () => {
  const { axios, language = "en" } = useAppContext();
  const navigate = useNavigate();
  const [step, setStep] = useState("request"); // 'request' | 'reset'
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await axios.post("/api/user/forgot-password", { email: email.trim() });
      if (data.success) {
        toast.success(data.message || "Reset instructions generated.");
        if (data.resetToken) {
          setToken(data.resetToken);
        }
        setStep("reset");
      } else {
        toast.error(data.message || "Unable to initiate password reset.");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to request password reset.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error(language === "hi" ? "पासवर्ड मेल नहीं खा रहे हैं।" : "Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const { data } = await axios.post("/api/user/reset-password", {
        token: token.trim(),
        newPassword,
        confirmPassword,
      });
      if (data.success) {
        toast.success(data.message || "Password reset successfully!");
        navigate("/login");
      } else {
        toast.error(data.message || "Unable to reset password.");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Password reset failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F2] px-4 py-12 flex items-center justify-center text-[#26332B]">
      <div className="w-full max-w-md rounded-lg border border-[#DCE2DC] bg-white p-6 sm:p-8 shadow-xs space-y-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E8F1E5] text-[#245B36]">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#26332B]">
              {language === "hi" ? "पासवर्ड रीसेट करें" : "Reset Password"}
            </h1>
            <p className="text-xs text-[#26332B]/70">
              {step === "request"
                ? language === "hi"
                  ? "अपना पंजीकृत ईमेल पता दर्ज करें"
                  : "Enter your registered email address to reset your password"
                : language === "hi"
                ? "रीसेट टोकन और नया पासवर्ड दर्ज करें"
                : "Enter your reset token and choose a new password"}
            </p>
          </div>
        </div>

        {step === "request" ? (
          <form onSubmit={handleRequestReset} className="space-y-4">
            <div>
              <label htmlFor="reset-email" className="mb-1 block text-xs font-semibold">
                {language === "hi" ? "ईमेल पता" : "Email Address"}
              </label>
              <input
                id="reset-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-2.5 text-sm outline-none focus:border-[#245B36] focus:bg-white"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#245B36] py-2.5 text-sm font-semibold text-white hover:bg-[#1B4629] disabled:opacity-50"
            >
              {loading ? "Sending..." : language === "hi" ? "रीसेट कोड भेजें" : "Request Reset Token"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label htmlFor="reset-token" className="mb-1 block text-xs font-semibold">
                {language === "hi" ? "रीसेट टोकन" : "Reset Token"}
              </label>
              <input
                id="reset-token"
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                required
                placeholder="Paste reset token"
                className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-2 text-xs font-mono outline-none focus:border-[#245B36] focus:bg-white"
              />
            </div>
            <div>
              <label htmlFor="reset-new-pass" className="mb-1 block text-xs font-semibold">
                {language === "hi" ? "नया पासवर्ड" : "New Password"}
              </label>
              <input
                id="reset-new-pass"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                placeholder="8+ chars with upper, lower, number, symbol"
                className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-2 text-sm outline-none focus:border-[#245B36] focus:bg-white"
              />
            </div>
            <div>
              <label htmlFor="reset-confirm-pass" className="mb-1 block text-xs font-semibold">
                {language === "hi" ? "नया पासवर्ड दोहराएं" : "Confirm New Password"}
              </label>
              <input
                id="reset-confirm-pass"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-2 text-sm outline-none focus:border-[#245B36] focus:bg-white"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#245B36] py-2.5 text-sm font-semibold text-white hover:bg-[#1B4629] disabled:opacity-50"
            >
              {loading ? "Updating..." : language === "hi" ? "पासवर्ड बदलें" : "Update Password"}
            </button>
          </form>
        )}

        <div className="border-t border-[#DCE2DC] pt-4 text-xs">
          <Link to="/login" className="inline-flex items-center gap-1.5 font-semibold text-[#245B36] hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{language === "hi" ? "लॉग इन पर वापस जाएं" : "Back to Sign In"}</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
