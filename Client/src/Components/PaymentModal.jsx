import { useState } from "react";
import { X, ShieldCheck, Lock, CreditCard, Clock } from "lucide-react";
import { useAppContext } from "../context/AppContext";
import { toast } from "react-hot-toast";

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const PaymentModal = ({ isOpen, onClose, booking, onPaymentVerified }) => {
  const { axios, currency = "₹", language = "en", user } = useAppContext();
  const [processing, setProcessing] = useState(false);

  if (!isOpen || !booking) return null;

  const totalAmount = Number(booking.price || 0);
  const tractorName = booking.tractor
    ? `${booking.tractor.brand || ""} ${booking.tractor.model || ""}`.trim()
    : "Agricultural Equipment";

  const handlePayWithRazorpay = async () => {
    if (processing) return;
    setProcessing(true);

    try {
      const { data } = await axios.post("/api/payments/create-order", {
        bookingId: booking._id,
      });

      if (!data.success || !data.order) {
        toast.error(data.message || "Unable to initiate payment order.");
        setProcessing(false);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded) {
        toast.error("Unable to load Razorpay Checkout. Please check your internet connection.");
        setProcessing(false);
        return;
      }

      const options = {
        key: data.order.key,
        amount: data.order.amount,
        currency: data.order.currency || "INR",
        name: "KrishiRent",
        description: `Equipment Rental #${String(booking._id).slice(-6).toUpperCase()}`,
        order_id: data.order.id,
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
          contact: user?.phone || "",
        },
        theme: {
          color: "#245B36",
        },
        handler: async (response) => {
          try {
            const verifyRes = await axios.post("/api/payments/verify", {
              bookingId: booking._id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            if (verifyRes.data.success) {
              toast.success(
                language === "hi" ? "भुगतान सफलतापूर्वक सत्यापित हुआ!" : "Payment verified successfully!"
              );
              onPaymentVerified?.(verifyRes.data.booking);
            } else {
              toast.error(verifyRes.data.message || "Payment verification failed.");
            }
          } catch (err) {
            toast.error(err.response?.data?.message || "Payment verification failed.");
          } finally {
            setProcessing(false);
          }
        },
        modal: {
          ondismiss: () => {
            setProcessing(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Online payment is unavailable right now. Your booking request is saved."
      );
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#26332B]/50 antialiased">
      <div className="relative w-full max-w-md bg-white rounded-lg shadow-lg border border-[#DCE2DC] p-6 space-y-5">
        <button
          type="button"
          onClick={onClose}
          disabled={processing}
          aria-label="Close payment modal"
          className="absolute top-4 right-4 p-1.5 rounded-lg text-[#26332B]/50 hover:text-[#26332B] hover:bg-[#F8F7F2] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="border-b border-[#DCE2DC] pb-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#245B36] uppercase tracking-wider">
            <Lock className="w-3.5 h-3.5" />
            <span>{language === "hi" ? "सुरक्षित Razorpay भुगतान" : "Secured Razorpay Checkout"}</span>
          </div>
          <h3 className="mt-1 text-lg font-bold text-[#26332B]">
            {language === "hi" ? "बुकिंग भुगतान" : "Complete Booking Payment"}
          </h3>
          <p className="text-xs text-[#26332B]/70 mt-0.5">
            {tractorName} · Ref #{String(booking._id).slice(-6).toUpperCase()}
          </p>
        </div>

        <div className="rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] p-4 space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-[#26332B]/70">{language === "hi" ? "कुल देय राशि" : "Total Payable Amount"}</span>
            <span className="text-lg font-extrabold text-[#245B36]">
              {currency}
              {totalAmount.toLocaleString("en-IN")}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-[#26332B]/70 pt-1 border-t border-[#DCE2DC]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#245B36] shrink-0" />
            <span>
              {language === "hi"
                ? "सर्वर द्वारा सत्यापित मूल्य। भुगतान के बाद रसीद तुरंत उपलब्ध होगी।"
                : "Server-verified pricing. Invoice is generated automatically after payment."}
            </span>
          </div>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            disabled={processing}
            onClick={handlePayWithRazorpay}
            className="w-full py-2.5 px-4 bg-[#245B36] hover:bg-[#1B4629] disabled:opacity-50 text-white font-semibold text-sm rounded-lg transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <CreditCard className="w-4 h-4" />
            <span>
              {processing
                ? language === "hi"
                  ? "प्रक्रिया जारी है..."
                  : "Opening Razorpay..."
                : language === "hi"
                ? `Razorpay से ${currency}${totalAmount.toLocaleString("en-IN")} भुगतान करें`
                : `Pay ${currency}${totalAmount.toLocaleString("en-IN")} with Razorpay`}
            </span>
          </button>

          <button
            type="button"
            disabled={processing}
            onClick={onClose}
            className="w-full py-2.5 px-4 border border-[#DCE2DC] bg-white hover:bg-[#F8F7F2] text-[#26332B] font-semibold text-xs rounded-lg transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Clock className="w-3.5 h-3.5 text-[#245B36]" />
            <span>
              {language === "hi"
                ? "बाद में भुगतान करें (डैशबोर्ड पर जाएं)"
                : "Pay Later from Dashboard"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;
