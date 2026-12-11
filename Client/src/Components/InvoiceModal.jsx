import { Printer, X, Tractor, ShieldCheck } from "lucide-react";
import { useAppContext } from "../context/AppContext";

const InvoiceModal = ({ isOpen, onClose, booking }) => {
  const { currency = "₹" } = useAppContext();

  if (!isOpen || !booking) return null;

  const invoiceNo =
    booking.invoiceNumber || `INV-${String(booking._id || booking.id || "").slice(-6).toUpperCase()}`;
  const issueDate = new Date(booking.createdAt || Date.now()).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const start = booking.startDate ? new Date(booking.startDate) : null;
  const end = booking.endDate ? new Date(booking.endDate) : null;
  const computedDays =
    start && end && !Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end > start
      ? Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)))
      : 1;

  const days = booking.pricingBreakdown?.days || booking.totalDays || computedDays;
  const tractorName = booking.tractor
    ? `${booking.tractor.brand || ""} ${booking.tractor.model || ""}`.trim()
    : "Agricultural Equipment";
  const price = Number(booking.price || booking.totalAmount || 0);
  const breakdown = booking.pricingBreakdown || {};

  const customerName = booking.user?.name || booking.customerName || "Farmer";
  const customerPhone = booking.user?.phone || booking.customerPhone || "—";
  const equipmentLocation =
    [booking.tractor?.districtName, booking.tractor?.stateName].filter(Boolean).join(", ") ||
    booking.tractor?.location ||
    "—";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#26332B]/60 antialiased overflow-y-auto print:p-0 print:bg-white print:static">
      <div className="relative w-full max-w-2xl bg-white rounded-lg shadow-lg border border-[#DCE2DC] p-6 sm:p-8 my-6 print:shadow-none print:border-none print:m-0 print:p-4 print:max-w-none">
        {/* Actions bar */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#DCE2DC] print:hidden">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#245B36]" />
            <span className="text-xs font-bold text-[#26332B]">Rental Invoice & Receipt</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#245B36] hover:bg-[#1B4629] text-white rounded-md text-xs font-semibold transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Download PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close invoice"
              className="p-1.5 text-[#26332B]/50 hover:text-[#26332B] hover:bg-[#F8F7F2] rounded-md transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Invoice */}
        <div id="printable-invoice" className="space-y-5 text-[#26332B] text-xs">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[#DCE2DC]">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded bg-[#245B36] text-white flex items-center justify-center">
                  <Tractor className="w-4 h-4" />
                </div>
                <h1 className="text-lg font-bold tracking-tight text-[#26332B]">KrishiRent</h1>
              </div>
              <p className="text-[11px] text-[#26332B]/70 mt-1">Agricultural Equipment Rental Marketplace</p>
            </div>

            <div className="sm:text-right">
              <span className="px-2.5 py-0.5 bg-[#E8F1E5] text-[#245B36] text-[10px] font-bold rounded uppercase">
                {booking.paymentStatus === "paid" || booking.paymentStatus === "escrow_released"
                  ? "Paid"
                  : `Payment: ${booking.paymentStatus || "pending"}`}
              </span>
              <p className="font-mono font-bold text-[#26332B] text-xs mt-1.5">{invoiceNo}</p>
              <p className="text-[11px] text-[#26332B]/65">Issued: {issueDate}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F8F7F2] p-3.5 rounded-lg border border-[#DCE2DC]">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#26332B]/60 block mb-0.5">
                Renter
              </span>
              <p className="font-bold text-xs text-[#26332B]">{customerName}</p>
              <p className="text-[#26332B]/75 mt-0.5">{customerPhone}</p>
              <p className="text-[#26332B]/65 text-[11px]">Location: {equipmentLocation}</p>
            </div>

            <div className="sm:text-right">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#26332B]/60 block mb-0.5">
                Rental Period
              </span>
              <p className="font-bold text-[#26332B]">{days} {days === 1 ? "Day" : "Days"}</p>
              <p className="text-[#26332B]/70 text-[11px]">
                {booking.startDate ? String(booking.startDate).split("T")[0] : "—"} →{" "}
                {booking.endDate ? String(booking.endDate).split("T")[0] : "—"}
              </p>
            </div>
          </div>

          <div className="border border-[#DCE2DC] rounded-lg overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F7F2] text-[#26332B]/70 font-bold uppercase text-[10px] border-b border-[#DCE2DC]">
                <tr>
                  <th className="py-2.5 px-3">Item</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE2DC]">
                <tr>
                  <td className="py-2.5 px-3">
                    <p className="font-bold text-[#26332B]">{tractorName}</p>
                    <p className="text-[10px] text-[#26332B]/65">
                      Billing: {booking.billingModel || "daily"} · {days} day(s)
                    </p>
                  </td>
                  <td className="py-2.5 px-3 text-right font-semibold">
                    {currency}
                    {Number(breakdown.baseAmount || price).toLocaleString("en-IN")}
                  </td>
                </tr>
                {Number(breakdown.driverAmount) > 0 && (
                  <tr>
                    <td className="py-2 px-3">Operator / Driver Charges</td>
                    <td className="py-2 px-3 text-right">
                      {currency}
                      {Number(breakdown.driverAmount).toLocaleString("en-IN")}
                    </td>
                  </tr>
                )}
                {Number(breakdown.deliveryAmount) > 0 && (
                  <tr>
                    <td className="py-2 px-3">Delivery & Transportation</td>
                    <td className="py-2 px-3 text-right">
                      {currency}
                      {Number(breakdown.deliveryAmount).toLocaleString("en-IN")}
                    </td>
                  </tr>
                )}
                {Number(breakdown.securityDeposit) > 0 && (
                  <tr>
                    <td className="py-2 px-3">Refundable Security Deposit</td>
                    <td className="py-2 px-3 text-right">
                      {currency}
                      {Number(breakdown.securityDeposit).toLocaleString("en-IN")}
                    </td>
                  </tr>
                )}
                {Number(breakdown.taxAmount) > 0 && (
                  <tr>
                    <td className="py-2 px-3">Taxes</td>
                    <td className="py-2 px-3 text-right">
                      {currency}
                      {Number(breakdown.taxAmount).toLocaleString("en-IN")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end pt-2">
            <div className="w-full sm:w-60 space-y-1 text-xs">
              <div className="border-t border-[#DCE2DC] pt-2 flex justify-between font-bold text-sm text-[#26332B]">
                <span>Total Amount:</span>
                <span className="text-[#245B36] font-extrabold">
                  {currency}
                  {price.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#DCE2DC] flex items-center justify-between text-[10px] text-[#26332B]/65">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#245B36]" />
              <span>Computer-generated booking receipt.</span>
            </div>
            <span>Ref: #{String(booking._id || "").slice(-8).toUpperCase()}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceModal;
