import { useState } from "react";
import { useAppContext } from "../context/AppContext";
import { PhoneCall, Mail, Clock, ShieldCheck, Send } from "lucide-react";
import { toast } from "react-hot-toast";

const HelpSupport = () => {
  const { axios, user, language = "en", openAuthModal } = useAppContext();
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmitTicket = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error(language === "hi" ? "सहायता टिकट भेजने के लिए कृपया लॉग इन करें" : "Please sign in to submit a support request");
      openAuthModal("login");
      return;
    }
    if (!subject.trim() || !description.trim()) {
      toast.error(language === "hi" ? "कृपया विषय और विवरण भरें" : "Please fill in both subject and details");
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await axios.post("/api/booking/complaints", {
        subject: subject.trim(),
        description: description.trim(),
        type: user.role === "owner" ? "owner" : "customer",
      });
      if (data.success) {
        toast.success(language === "hi" ? "आपका सहायता अनुरोध दर्ज हो गया है।" : "Support request submitted successfully.");
        setSubject("");
        setDescription("");
      } else {
        toast.error(data.message || "Unable to submit support ticket");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to submit support request");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F2] py-12 text-[#26332B]">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#245B36]">
            {language === "hi" ? "सहायता एवं संपर्क" : "Help & Support"}
          </span>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-[#26332B]">
            {language === "hi" ? "हम आपकी क्या मदद कर सकते हैं?" : "How can we help you?"}
          </h1>
          <p className="mt-1 text-sm text-[#26332B]/75">
            {language === "hi"
              ? "बुकिंग, भुगतान, रिफंड या उपकरण सूची से जुड़े किसी भी प्रश्न के लिए हमसे संपर्क करें।"
              : "Reach out for help with bookings, payments, cancellations, or equipment verification."}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Contact Details */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-lg border border-[#DCE2DC] bg-white p-5 space-y-4">
              <h2 className="text-base font-bold text-[#26332B]">
                {language === "hi" ? "किसान हेल्पलाइन" : "Support Channels"}
              </h2>
              <div className="space-y-3 text-xs sm:text-sm text-[#26332B]/80">
                <div className="flex items-start gap-3">
                  <PhoneCall className="h-4 w-4 text-[#245B36] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-[#26332B]">1800-889-3276</p>
                    <p className="text-xs text-[#26332B]/65">
                      {language === "hi" ? "टोल-फ्री किसान सहायता नंबर" : "Toll-Free Farmer & Owner Helpline"}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 text-[#245B36] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-[#26332B]">support@tractorental.in</p>
                    <p className="text-xs text-[#26332B]/65">
                      {language === "hi" ? "ईमेल सहायता (24 घंटे के भीतर उत्तर)" : "Email support (response within 24 hours)"}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="h-4 w-4 text-[#245B36] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-[#26332B]">Mon – Sat, 7:00 AM – 8:00 PM</p>
                    <p className="text-xs text-[#26332B]/65">
                      {language === "hi" ? "क्षेत्रीय कार्य समय" : "Regional support hours"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-[#DCE2DC] bg-[#E8F1E5]/60 p-5 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-[#245B36]">
                <ShieldCheck className="h-4 w-4" />
                <span>{language === "hi" ? "रद्दीकरण और रिफंड नियम" : "Cancellation & Refund Policy"}</span>
              </div>
              <p className="text-[#26332B]/80 leading-relaxed">
                {language === "hi"
                  ? "प्रारंभ तिथि से 2 दिन या अधिक पहले रद्द करने पर 80% रिफंड और 1 दिन पहले रद्द करने पर 50% रिफंड लागू होता है।"
                  : "Cancellations made 2 or more days before the start date receive an 80% refund; cancellations 1 day before receive a 50% refund."}
              </p>
            </div>
          </div>

          {/* Submit Support Ticket */}
          <div className="lg:col-span-7 rounded-lg border border-[#DCE2DC] bg-white p-6">
            <h2 className="text-base font-bold text-[#26332B]">
              {language === "hi" ? "सहायता या शिकायत दर्ज करें" : "Submit a Support Request"}
            </h2>
            <p className="mt-1 text-xs text-[#26332B]/65">
              {language === "hi"
                ? "आपका अनुरोध सीधे हमारी सहायता टीम को भेजा जाएगा।"
                : "Your ticket is logged directly for our platform support and admin team."}
            </p>

            <form onSubmit={handleSubmitTicket} className="mt-4 space-y-4">
              <div>
                <label htmlFor="support-subject" className="mb-1 block text-xs font-semibold text-[#26332B]">
                  {language === "hi" ? "विषय" : "Subject"}
                </label>
                <input
                  id="support-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={language === "hi" ? "जैसे: बुकिंग रिफंड या उपकरण समस्या" : "e.g., Booking refund inquiry or equipment issue"}
                  className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3.5 py-2.5 text-sm text-[#26332B] outline-none focus:border-[#245B36] focus:bg-white"
                  required
                />
              </div>

              <div>
                <label htmlFor="support-desc" className="mb-1 block text-xs font-semibold text-[#26332B]">
                  {language === "hi" ? "विस्तृत विवरण" : "Details"}
                </label>
                <textarea
                  id="support-desc"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={language === "hi" ? "अपनी बुकिंग आईडी या समस्या का विवरण लिखें..." : "Describe your issue, booking ID, or question..."}
                  className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3.5 py-2.5 text-sm text-[#26332B] outline-none focus:border-[#245B36] focus:bg-white"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-lg bg-[#245B36] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1B4629] disabled:opacity-50 cursor-pointer"
              >
                <Send className="h-4 w-4" />
                <span>{submitting ? (language === "hi" ? "भेजा जा रहा है..." : "Submitting...") : (language === "hi" ? "अनुरोध भेजें" : "Send Request")}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpSupport;
