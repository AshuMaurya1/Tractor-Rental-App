import { useEffect, useState } from "react";
import { useAppContext } from "../../context/AppContext";
import Title from "../../Components/owner/Title";
import { ShieldCheck, Upload, CheckCircle2, Clock, XCircle } from "lucide-react";
import { toast } from "react-hot-toast";

const OwnerVerification = () => {
  const { axios, fetchUser } = useAppContext();
  const [kyc, setKyc] = useState(null);
  const [documentType, setDocumentType] = useState("aadhaar");
  const [files, setFiles] = useState([]);
  const [consent, setConsent] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadKyc = async () => {
    try {
      const { data } = await axios.get("/api/kyc/mine");
      if (data.success) setKyc(data.kyc);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadKyc();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!files.length) {
      toast.error("Please select at least one verification document.");
      return;
    }
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("documentType", documentType);
      formData.append("consentGiven", String(consent));
      files.forEach((f) => formData.append("documents", f));

      const { data } = await axios.post("/api/kyc/submit", formData);
      if (data.success) {
        toast.success("KYC documents submitted for admin review.");
        setFiles([]);
        loadKyc();
        fetchUser();
      } else {
        toast.error(data.message || "Submission failed.");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit KYC.");
    } finally {
      setSubmitting(false);
    }
  };

  const status = kyc?.verificationStatus || "not_submitted";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Title
        title="Owner KYC Verification"
        subtitle="Verify your identity and equipment ownership to earn the Verified Owner badge."
      />

      <div className="rounded-lg border border-[#DCE2DC] bg-white p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-[#DCE2DC] pb-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#245B36]" />
            <span className="text-sm font-bold text-[#26332B]">Current Verification Status</span>
          </div>
          {status === "verified" ? (
            <span className="inline-flex items-center gap-1 rounded-md bg-[#E8F1E5] px-2.5 py-1 text-xs font-bold text-[#245B36]">
              <CheckCircle2 size={14} /> Verified
            </span>
          ) : status === "pending" ? (
            <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800">
              <Clock size={14} /> Pending Review
            </span>
          ) : status === "rejected" ? (
            <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700">
              <XCircle size={14} /> Rejected
            </span>
          ) : (
            <span className="rounded-md bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-700">
              Not Submitted
            </span>
          )}
        </div>

        {status === "rejected" && kyc?.rejectionReason && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
            <strong>Rejection Reason:</strong> {kyc.rejectionReason}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Document Type</label>
            <select
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
              className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-2 text-sm outline-none focus:border-[#245B36]"
            >
              <option value="aadhaar">Aadhaar Card</option>
              <option value="pan">PAN Card</option>
              <option value="driving_licence">Driving Licence</option>
              <option value="vehicle_rc">Vehicle RC (Registration Certificate)</option>
              <option value="ownership_proof">Equipment Ownership Proof</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Upload Document (JPG, PNG, WebP, or PDF, max 5MB)</label>
            <input
              type="file"
              accept="image/*,.pdf"
              multiple
              onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 5))}
              className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] p-2.5 text-xs"
            />
          </div>

          <label className="flex items-start gap-2 text-xs text-[#26332B]/80">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              required
              className="mt-0.5 h-4 w-4 rounded border-[#DCE2DC] text-[#245B36]"
            />
            <span>
              I consent to private verification of my documents by platform administrators. Documents are never exposed publicly.
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-lg bg-[#245B36] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1B4629] disabled:opacity-50 cursor-pointer"
          >
            <Upload size={14} /> {submitting ? "Uploading..." : "Submit for Verification"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default OwnerVerification;
