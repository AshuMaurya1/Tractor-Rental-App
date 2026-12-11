import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarCheck,
  Heart,
  CreditCard,
  FileText,
  Bell,
  HelpCircle,
  User,
  LogOut,
  Tractor,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Menu,
  X,
  ShieldAlert,
  Star,
  RotateCcw,
  Send,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useAppContext } from "../../context/AppContext";
import { assets } from "../../assets/assets";
import InvoiceModal from "../../Components/InvoiceModal";
import PaymentModal from "../../Components/PaymentModal";
import SosBreakdownModal from "../../Components/SosBreakdownModal";
import CarCards from "../../Components/CarCards";

const formatDate = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

const formatCurrency = (amount, currency = "₹") =>
  `${currency}${Number(amount || 0).toLocaleString("en-IN")}`;

const FarmerDashboard = () => {
  const { user, setUser, axios, logout, currency = "₹", language = "en" } = useAppContext();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [bookings, setBookings] = useState([]);
  const [bookingFilter, setBookingFilter] = useState("all");
  const [savedEquipment, setSavedEquipment] = useState([]);
  const [payments, setPayments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [invoiceBooking, setInvoiceBooking] = useState(null);
  const [paymentBooking, setPaymentBooking] = useState(null);
  const [sosBooking, setSosBooking] = useState(null);
  const [reviewBooking, setReviewBooking] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  // Support form
  const [supportSubject, setSupportSubject] = useState("");
  const [supportDesc, setSupportDesc] = useState("");
  const [submittingSupport, setSubmittingSupport] = useState(false);

  // Profile form
  const [profileName, setProfileName] = useState(user?.name || "");
  const [profilePhone, setProfilePhone] = useState(user?.phone || "");
  const [profileAddress, setProfileAddress] = useState(user?.address || "");
  const [updatingProfile, setUpdatingProfile] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [bRes, fRes, pRes, nRes, cRes] = await Promise.allSettled([
        axios.get("/api/booking/user"),
        axios.get("/api/user/favourites"),
        axios.get("/api/user/payments"),
        axios.get("/api/notifications"),
        axios.get("/api/booking/complaints/mine"),
      ]);

      if (bRes.status === "fulfilled" && bRes.value.data?.success) {
        setBookings(bRes.value.data.bookings || []);
      }
      if (fRes.status === "fulfilled" && fRes.value.data?.success) {
        setSavedEquipment(fRes.value.data.favourites || []);
      }
      if (pRes.status === "fulfilled" && pRes.value.data?.success) {
        setPayments(pRes.value.data.payments || []);
      }
      if (nRes.status === "fulfilled" && nRes.value.data?.success) {
        setNotifications(nRes.value.data.notifications || []);
      }
      if (cRes.status === "fulfilled" && cRes.value.data?.success) {
        setComplaints(cRes.value.data.complaints || []);
      }
    } finally {
      setLoading(false);
    }
  }, [axios]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  useEffect(() => {
    if (user) {
      setProfileName(user.name || "");
      setProfilePhone(user.phone || "");
      setProfileAddress(user.address || "");
    }
  }, [user]);

  const counts = useMemo(() => {
    const now = new Date();
    const upcoming = bookings.filter(
      (b) => ["pending", "confirmed"].includes(b.status) && new Date(b.startDate) > now
    );
    const active = bookings.filter(
      (b) => ["pending", "confirmed"].includes(b.status) && new Date(b.startDate) <= now
    );
    const completed = bookings.filter((b) => b.status === "completed");
    const cancelled = bookings.filter((b) => ["cancelled", "rejected"].includes(b.status));
    return { upcoming, active, completed, cancelled };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    if (bookingFilter === "upcoming") return counts.upcoming;
    if (bookingFilter === "active") return counts.active;
    if (bookingFilter === "completed") return counts.completed;
    if (bookingFilter === "cancelled") return counts.cancelled;
    return bookings;
  }, [bookings, bookingFilter, counts]);

  const unreadNotifCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  const handleCancelBooking = async (bookingId) => {
    const reason = window.prompt(
      language === "hi" ? "रद्द करने का कारण लिखें (वैकल्पिक):" : "Enter reason for cancellation (optional):",
      "Schedule changed"
    );
    if (reason === null) return;

    try {
      const { data } = await axios.post("/api/booking/change-status", {
        bookingId,
        status: "cancelled",
        reason,
      });
      if (data.success) {
        toast.success("Booking cancelled.");
        fetchAll();
      } else {
        toast.error(data.message || "Unable to cancel booking.");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Cancellation failed.");
    }
  };

  const handleReleaseEscrow = async (bookingId) => {
    if (!window.confirm("Confirm that field work is completed? This will mark the rental as completed.")) return;
    try {
      const { data } = await axios.post("/api/booking/release-escrow", { bookingId });
      if (data.success) {
        toast.success("Rental marked completed!");
        fetchAll();
      } else {
        toast.error(data.message || "Action failed.");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed.");
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewBooking) return;
    setSubmittingReview(true);
    try {
      const { data } = await axios.post("/api/reviews", {
        bookingId: reviewBooking._id,
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      if (data.success) {
        toast.success("Thank you for rating this equipment!");
        setReviewBooking(null);
        setReviewComment("");
        setReviewRating(5);
      } else {
        toast.error(data.message || "Unable to submit review.");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await axios.patch("/api/notifications/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      toast.success("All notifications marked as read.");
    } catch {
      toast.error("Unable to update notifications.");
    }
  };

  const handleSubmitSupport = async (e) => {
    e.preventDefault();
    if (!supportSubject.trim() || !supportDesc.trim()) return;
    setSubmittingSupport(true);
    try {
      const { data } = await axios.post("/api/booking/complaints", {
        subject: supportSubject.trim(),
        description: supportDesc.trim(),
        type: "customer",
      });
      if (data.success) {
        toast.success("Complaint / support request submitted.");
        setSupportSubject("");
        setSupportDesc("");
        fetchAll();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit.");
    } finally {
      setSubmittingSupport(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setUpdatingProfile(true);
    try {
      const { data } = await axios.put("/api/user/profile", {
        name: profileName.trim(),
        phone: profilePhone.trim(),
        address: profileAddress.trim(),
      });
      if (data.success && data.user) {
        setUser(data.user);
        toast.success("Profile updated.");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed.");
    } finally {
      setUpdatingProfile(false);
    }
  };

  const navItems = [
    { id: "overview", label: language === "hi" ? "सारांश" : "Overview", icon: LayoutDashboard },
    { id: "bookings", label: language === "hi" ? "मेरी बुकिंग" : "My Bookings", icon: CalendarCheck, badge: bookings.length },
    { id: "saved", label: language === "hi" ? "सहेजे गए उपकरण" : "Saved Equipment", icon: Heart, badge: savedEquipment.length },
    { id: "payments", label: language === "hi" ? "भुगतान" : "Payments", icon: CreditCard },
    { id: "invoices", label: language === "hi" ? "इनवॉइस" : "Invoices", icon: FileText },
    { id: "notifications", label: language === "hi" ? "सूचनाएं" : "Notifications", icon: Bell, badge: unreadNotifCount },
    { id: "support", label: language === "hi" ? "सहायता" : "Help & Support", icon: HelpCircle },
    { id: "profile", label: language === "hi" ? "प्रोफ़ाइल" : "My Profile", icon: User },
  ];

  const statusBadge = (status) => {
    const s = String(status || "").toLowerCase();
    const map = {
      confirmed: "bg-[#E8F1E5] text-[#245B36] border-[#245B36]/20",
      completed: "bg-emerald-50 text-emerald-800 border-emerald-200",
      pending: "bg-amber-50 text-amber-800 border-amber-200",
      cancelled: "bg-stone-100 text-stone-700 border-stone-200",
      rejected: "bg-rose-50 text-rose-700 border-rose-200",
    };
    return (
      <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold capitalize ${map[s] || map.pending}`}>
        {s}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-[#F8F7F2] text-[#26332B] flex flex-col md:flex-row">
      <InvoiceModal isOpen={Boolean(invoiceBooking)} onClose={() => setInvoiceBooking(null)} booking={invoiceBooking} />
      <PaymentModal
        isOpen={Boolean(paymentBooking)}
        onClose={() => setPaymentBooking(null)}
        booking={paymentBooking}
        onPaymentVerified={() => {
          setPaymentBooking(null);
          fetchAll();
        }}
      />
      <SosBreakdownModal isOpen={Boolean(sosBooking)} onClose={() => setSosBooking(null)} booking={sosBooking} />

      {/* Review Modal */}
      {reviewBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#26332B]/50">
          <form onSubmit={handleSubmitReview} className="w-full max-w-md rounded-lg border border-[#DCE2DC] bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Rate Completed Rental</h3>
              <button type="button" onClick={() => setReviewBooking(null)} className="text-[#26332B]/60 hover:text-[#26332B]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-[#26332B]/70">
              {reviewBooking.tractor?.brand} {reviewBooking.tractor?.model}
            </p>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  className="p-1 cursor-pointer"
                >
                  <Star className={`h-6 w-6 ${star <= reviewRating ? "fill-[#D6A63C] text-[#D6A63C]" : "text-stone-300"}`} />
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share your experience with the equipment and owner..."
              className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] p-3 text-xs outline-none focus:border-[#245B36] focus:bg-white"
            />
            <button
              type="submit"
              disabled={submittingReview}
              className="w-full rounded-lg bg-[#245B36] py-2.5 text-xs font-semibold text-white hover:bg-[#1B4629]"
            >
              {submittingReview ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        </div>
      )}

      {/* Mobile Header */}
      <header className="md:hidden sticky top-0 z-30 flex items-center justify-between border-b border-[#DCE2DC] bg-white px-4 py-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg border border-[#DCE2DC] p-2 text-[#26332B]"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <span className="font-bold text-sm text-[#26332B]">Farmer Dashboard</span>
        </div>
        <Link to="/tractor" className="rounded-lg bg-[#245B36] px-3 py-1.5 text-xs font-semibold text-white">
          Find Equipment
        </Link>
      </header>

      {mobileMenuOpen && (
        <div onClick={() => setMobileMenuOpen(false)} className="fixed inset-0 z-40 bg-[#26332B]/40 md:hidden" />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-50 md:z-20 h-screen flex flex-col justify-between border-r border-[#DCE2DC] bg-white transition-all ${
          sidebarCollapsed ? "md:w-20" : "md:w-64"
        } ${mobileMenuOpen ? "w-72 translate-x-0" : "-translate-x-full md:translate-x-0"}`}
      >
        <div className="flex flex-col flex-1 overflow-y-auto">
          <div className="flex items-center justify-between border-b border-[#DCE2DC] p-4">
            <Link to="/" className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#245B36] text-white">
                <Tractor size={18} />
              </div>
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <span className="text-sm font-bold text-[#26332B] block truncate">KrishiRent</span>
                  <span className="text-[10px] font-semibold text-[#245B36] uppercase">Farmer</span>
                </div>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="hidden md:flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE2DC] text-[#26332B]/60 hover:text-[#26332B]"
            >
              {sidebarCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            </button>
          </div>

          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-semibold transition cursor-pointer ${
                    isActive
                      ? "bg-[#245B36] text-white"
                      : "text-[#26332B]/80 hover:bg-[#E8F1E5]/60 hover:text-[#245B36]"
                  } ${sidebarCollapsed ? "justify-center px-2" : ""}`}
                >
                  <Icon size={17} className="shrink-0" />
                  {!sidebarCollapsed && <span className="flex-1 text-left">{item.label}</span>}
                  {!sidebarCollapsed && item.badge > 0 && (
                    <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${isActive ? "bg-white/20 text-white" : "bg-[#E8F1E5] text-[#245B36]"}`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-[#DCE2DC] p-3 space-y-1">
          <Link
            to="/tractor"
            className={`w-full flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-semibold text-[#245B36] hover:bg-[#E8F1E5]/60 ${
              sidebarCollapsed ? "justify-center px-2" : ""
            }`}
          >
            <Tractor size={17} />
            {!sidebarCollapsed && <span>Explore Equipment</span>}
          </Link>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate("/");
            }}
            className={`w-full flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer ${
              sidebarCollapsed ? "justify-center px-2" : ""
            }`}
          >
            <LogOut size={17} />
            {!sidebarCollapsed && <span>{language === "hi" ? "लॉग आउट" : "Logout"}</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        <div className="mx-auto max-w-6xl space-y-6">
          {/* OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border border-[#DCE2DC] bg-white p-6">
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold text-[#26332B]">
                    {language === "hi" ? `नमस्ते, ${user?.name || "किसान"}` : `Welcome, ${user?.name || "Farmer"}`}
                  </h1>
                  <p className="text-xs sm:text-sm text-[#26332B]/70 mt-1">
                    {language === "hi"
                      ? "अपनी आगामी, सक्रिय और पूर्ण बुकिंग तथा रसीदें यहाँ देखें।"
                      : "Track your upcoming, active, and completed equipment rentals."}
                  </p>
                </div>
                <Link
                  to="/tractor"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#245B36] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1B4629] self-start"
                >
                  <Tractor size={16} />
                  <span>{language === "hi" ? "उपकरण खोजें" : "Find Equipment"}</span>
                </Link>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-lg border border-[#DCE2DC] bg-white p-4">
                  <span className="text-xs font-semibold text-[#26332B]/65">Upcoming Rentals</span>
                  <p className="mt-2 text-2xl font-bold text-[#26332B]">{counts.upcoming.length}</p>
                </div>
                <div className="rounded-lg border border-[#DCE2DC] bg-white p-4">
                  <span className="text-xs font-semibold text-[#26332B]/65">Active Rentals</span>
                  <p className="mt-2 text-2xl font-bold text-[#245B36]">{counts.active.length}</p>
                </div>
                <div className="rounded-lg border border-[#DCE2DC] bg-white p-4">
                  <span className="text-xs font-semibold text-[#26332B]/65">Completed</span>
                  <p className="mt-2 text-2xl font-bold text-[#26332B]">{counts.completed.length}</p>
                </div>
                <div className="rounded-lg border border-[#DCE2DC] bg-white p-4">
                  <span className="text-xs font-semibold text-[#26332B]/65">Saved Equipment</span>
                  <p className="mt-2 text-2xl font-bold text-[#26332B]">{savedEquipment.length}</p>
                </div>
              </div>

              <div className="rounded-lg border border-[#DCE2DC] bg-white p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-[#DCE2DC] pb-3">
                  <h2 className="text-sm font-bold">Recent Bookings</h2>
                  <button type="button" onClick={() => setActiveTab("bookings")} className="text-xs font-semibold text-[#245B36] hover:underline">
                    View all
                  </button>
                </div>
                {loading ? (
                  <p className="text-xs text-[#26332B]/60">Loading bookings...</p>
                ) : bookings.length === 0 ? (
                  <p className="text-xs text-[#26332B]/65 py-4">No bookings yet. Explore available equipment to get started.</p>
                ) : (
                  <div className="divide-y divide-[#DCE2DC]">
                    {bookings.slice(0, 5).map((b) => (
                      <div key={b._id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div>
                          <p className="font-bold text-[#26332B]">
                            {b.tractor?.brand} {b.tractor?.model}
                          </p>
                          <p className="text-[#26332B]/70">
                            {formatDate(b.startDate)} → {formatDate(b.endDate)} · {formatCurrency(b.price, currency)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {statusBadge(b.status)}
                          <button
                            type="button"
                            onClick={() => setInvoiceBooking(b)}
                            className="rounded border border-[#DCE2DC] px-2.5 py-1 text-[11px] font-semibold hover:border-[#245B36]"
                          >
                            Invoice
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MY BOOKINGS */}
          {activeTab === "bookings" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-xl font-bold">My Bookings</h1>
                <div className="flex flex-wrap gap-1.5">
                  {["all", "upcoming", "active", "completed", "cancelled"].map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setBookingFilter(tab)}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize cursor-pointer ${
                        bookingFilter === tab ? "bg-[#245B36] text-white" : "bg-white border border-[#DCE2DC] text-[#26332B]"
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              {filteredBookings.length === 0 ? (
                <div className="rounded-lg border border-[#DCE2DC] bg-white p-8 text-center text-xs text-[#26332B]/70">
                  No bookings in this category.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredBookings.map((b) => (
                    <div key={b._id} className="rounded-lg border border-[#DCE2DC] bg-white p-5 space-y-4">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                          <img
                            src={b.tractor?.images?.[0] || b.tractor?.image || assets.Ace}
                            alt={b.tractor?.model || "Equipment"}
                            className="h-16 w-20 rounded-md object-cover border border-[#DCE2DC] shrink-0"
                          />
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-sm font-bold text-[#26332B]">
                                {b.tractor?.brand} {b.tractor?.model}
                              </h3>
                              {statusBadge(b.status)}
                              <span className="rounded bg-[#F8F7F2] border border-[#DCE2DC] px-2 py-0.5 text-[10px] font-semibold uppercase">
                                Payment: {b.paymentStatus || "pending"}
                              </span>
                            </div>
                            <p className="text-xs text-[#26332B]/70 mt-1">
                              {formatDate(b.startDate)} → {formatDate(b.endDate)} · Owner: {b.owner?.name || "—"}
                            </p>
                            {b.status === "cancelled" && b.refundInfo?.refundAmount > 0 && (
                              <p className="text-xs text-[#245B36] font-medium mt-1">
                                Refund: {formatCurrency(b.refundInfo.refundAmount, currency)} ({b.refundInfo.status})
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="text-left md:text-right">
                          <span className="text-[11px] text-[#26332B]/60 block">Total Amount</span>
                          <span className="text-lg font-extrabold text-[#245B36]">
                            {formatCurrency(b.price, currency)}
                          </span>
                        </div>
                      </div>

                      {/* Simple Status Timeline */}
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#26332B]/75 bg-[#F8F7F2] rounded-md px-3 py-2 border border-[#DCE2DC]">
                        <span className="inline-flex items-center gap-1 font-semibold text-[#245B36]">
                          <CheckCircle2 size={12} /> Requested
                        </span>
                        <span>→</span>
                        <span className={`inline-flex items-center gap-1 ${["confirmed", "completed"].includes(b.status) ? "font-semibold text-[#245B36]" : ""}`}>
                          <Clock size={12} /> {b.status === "rejected" ? "Rejected" : "Owner Confirmed"}
                        </span>
                        <span>→</span>
                        <span className={`inline-flex items-center gap-1 ${b.status === "completed" ? "font-semibold text-[#245B36]" : ""}`}>
                          <CheckCircle2 size={12} /> Completed
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {b.paymentStatus === "pending" && ["pending", "confirmed"].includes(b.status) && (
                          <button
                            type="button"
                            onClick={() => setPaymentBooking(b)}
                            className="rounded-md bg-[#245B36] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1B4629] cursor-pointer"
                          >
                            Pay Online
                          </button>
                        )}
                        {b.status === "confirmed" && (
                          <button
                            type="button"
                            onClick={() => handleReleaseEscrow(b._id)}
                            className="rounded-md border border-[#245B36] bg-[#E8F1E5] px-3 py-1.5 text-xs font-semibold text-[#245B36] cursor-pointer"
                          >
                            Confirm Work Completed
                          </button>
                        )}
                        {["pending", "confirmed"].includes(b.status) && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleCancelBooking(b._id)}
                              className="rounded-md border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 cursor-pointer"
                            >
                              Cancel Booking
                            </button>
                            <button
                              type="button"
                              onClick={() => setSosBooking(b)}
                              className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 cursor-pointer"
                            >
                              <ShieldAlert size={13} /> Breakdown SOS
                            </button>
                          </>
                        )}
                        {b.status === "completed" && (
                          <button
                            type="button"
                            onClick={() => setReviewBooking(b)}
                            className="inline-flex items-center gap-1 rounded-md border border-[#DCE2DC] bg-white px-3 py-1.5 text-xs font-semibold text-[#26332B] hover:border-[#245B36] cursor-pointer"
                          >
                            <Star size={13} className="text-[#D6A63C]" /> Rate Rental
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setInvoiceBooking(b)}
                          className="inline-flex items-center gap-1 rounded-md border border-[#DCE2DC] bg-white px-3 py-1.5 text-xs font-semibold text-[#26332B] hover:border-[#245B36] cursor-pointer"
                        >
                          <FileText size={13} /> Invoice
                        </button>
                        {b.tractor?._id && (
                          <Link
                            to={`/tractor-details/${b.tractor._id}`}
                            className="inline-flex items-center gap-1 rounded-md border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-1.5 text-xs font-semibold text-[#26332B] hover:border-[#245B36]"
                          >
                            <RotateCcw size={13} /> Book Again
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SAVED EQUIPMENT */}
          {activeTab === "saved" && (
            <div className="space-y-4">
              <h1 className="text-xl font-bold">Saved Equipment</h1>
              {savedEquipment.length === 0 ? (
                <div className="rounded-lg border border-[#DCE2DC] bg-white p-8 text-center text-xs text-[#26332B]/70">
                  No saved equipment yet. Tap the heart icon on any equipment card to save it here.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {savedEquipment.map((item) => (
                    <CarCards key={item._id} tractor={item} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PAYMENTS */}
          {activeTab === "payments" && (
            <div className="space-y-4">
              <h1 className="text-xl font-bold">Payment History</h1>
              <div className="rounded-lg border border-[#DCE2DC] bg-white overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#DCE2DC] bg-[#F8F7F2] text-[#26332B]/70 uppercase text-[10px]">
                    <tr>
                      <th className="p-3">Equipment</th>
                      <th className="p-3">Amount</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Ref / Payment ID</th>
                      <th className="p-3">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCE2DC]">
                    {payments.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-6 text-center text-[#26332B]/65">
                          No payment records found.
                        </td>
                      </tr>
                    ) : (
                      payments.map((p) => (
                        <tr key={p.bookingId}>
                          <td className="p-3 font-semibold">{p.equipment}</td>
                          <td className="p-3 font-bold text-[#245B36]">{formatCurrency(p.amount, currency)}</td>
                          <td className="p-3 capitalize">{p.paymentStatus}</td>
                          <td className="p-3 font-mono text-[11px]">{p.paymentId || p.invoiceNumber}</td>
                          <td className="p-3 text-[#26332B]/70">{formatDate(p.createdAt)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* INVOICES */}
          {activeTab === "invoices" && (
            <div className="space-y-4">
              <h1 className="text-xl font-bold">Invoices</h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {bookings.length === 0 ? (
                  <div className="rounded-lg border border-[#DCE2DC] bg-white p-8 text-center text-xs text-[#26332B]/70 sm:col-span-2">
                    No invoices available yet.
                  </div>
                ) : (
                  bookings.map((b) => (
                    <div key={b._id} className="rounded-lg border border-[#DCE2DC] bg-white p-4 flex items-center justify-between">
                      <div>
                        <p className="font-bold text-sm">{b.tractor?.brand} {b.tractor?.model}</p>
                        <p className="text-xs text-[#26332B]/70">{formatDate(b.startDate)} · {formatCurrency(b.price, currency)}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setInvoiceBooking(b)}
                        className="rounded-lg bg-[#245B36] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1B4629] cursor-pointer"
                      >
                        Download
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* NOTIFICATIONS */}
          {activeTab === "notifications" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="text-xl font-bold">Notifications</h1>
                {unreadNotifCount > 0 && (
                  <button type="button" onClick={handleMarkAllRead} className="text-xs font-semibold text-[#245B36] hover:underline">
                    Mark all read
                  </button>
                )}
              </div>
              <div className="space-y-2.5">
                {notifications.length === 0 ? (
                  <div className="rounded-lg border border-[#DCE2DC] bg-white p-8 text-center text-xs text-[#26332B]/65">
                    No notifications yet.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n._id}
                      className={`rounded-lg border p-4 text-xs ${
                        n.isRead ? "border-[#DCE2DC] bg-white" : "border-[#245B36]/40 bg-[#E8F1E5]/40"
                      }`}
                    >
                      <div className="flex justify-between font-bold">
                        <span>{n.title}</span>
                        <span className="text-[11px] font-normal text-[#26332B]/60">{formatDate(n.createdAt)}</span>
                      </div>
                      <p className="mt-1 text-[#26332B]/80">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* HELP & SUPPORT */}
          {activeTab === "support" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form onSubmit={handleSubmitSupport} className="rounded-lg border border-[#DCE2DC] bg-white p-5 space-y-4">
                <h2 className="text-base font-bold">Submit a Complaint or Support Request</h2>
                <input
                  type="text"
                  value={supportSubject}
                  onChange={(e) => setSupportSubject(e.target.value)}
                  placeholder="Subject"
                  required
                  className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-2 text-xs outline-none focus:border-[#245B36] focus:bg-white"
                />
                <textarea
                  rows={4}
                  value={supportDesc}
                  onChange={(e) => setSupportDesc(e.target.value)}
                  placeholder="Describe your issue..."
                  required
                  className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-2 text-xs outline-none focus:border-[#245B36] focus:bg-white"
                />
                <button
                  type="submit"
                  disabled={submittingSupport}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#245B36] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1B4629]"
                >
                  <Send size={14} />
                  <span>{submittingSupport ? "Submitting..." : "Submit Ticket"}</span>
                </button>
              </form>

              <div className="rounded-lg border border-[#DCE2DC] bg-white p-5 space-y-3">
                <h2 className="text-base font-bold">My Support Tickets</h2>
                {complaints.length === 0 ? (
                  <p className="text-xs text-[#26332B]/65">No support tickets submitted.</p>
                ) : (
                  <div className="space-y-2.5">
                    {complaints.map((c) => (
                      <div key={c._id} className="rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] p-3 text-xs">
                        <div className="flex justify-between font-bold">
                          <span>{c.subject}</span>
                          <span className="text-[#245B36]">{c.status}</span>
                        </div>
                        <p className="mt-1 text-[#26332B]/75">{c.description}</p>
                        {c.resolution && <p className="mt-1 text-[11px] font-medium text-[#245B36]">Resolution: {c.resolution}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* PROFILE */}
          {activeTab === "profile" && (
            <form onSubmit={handleUpdateProfile} className="max-w-xl rounded-lg border border-[#DCE2DC] bg-white p-6 space-y-4">
              <h1 className="text-xl font-bold">My Profile</h1>
              <div>
                <label className="block text-xs font-semibold mb-1">Full Name</label>
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  required
                  className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-2 text-sm outline-none focus:border-[#245B36] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Phone Number</label>
                <input
                  type="text"
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-2 text-sm outline-none focus:border-[#245B36] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Village / Address</label>
                <input
                  type="text"
                  value={profileAddress}
                  onChange={(e) => setProfileAddress(e.target.value)}
                  className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-2 text-sm outline-none focus:border-[#245B36] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Email (Read-only)</label>
                <input
                  type="email"
                  value={user?.email || ""}
                  disabled
                  className="w-full rounded-lg border border-[#DCE2DC] bg-stone-100 px-3 py-2 text-sm text-[#26332B]/60"
                />
              </div>
              <button
                type="submit"
                disabled={updatingProfile}
                className="rounded-lg bg-[#245B36] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1B4629]"
              >
                {updatingProfile ? "Saving..." : "Save Profile"}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
};

export default FarmerDashboard;
