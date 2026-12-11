import { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Loader from "../Components/Loader";
import CarCards from "../Components/CarCards";
import AvailabilityCalendar from "../Components/AvailabilityCalendar";
import PaymentModal from "../Components/PaymentModal";
import { useAppContext } from "../context/AppContext";
import { assets } from "../assets/assets";
import { CATEGORY_LABELS_HI } from "../constants/equipment";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  MapPin,
  ShieldCheck,
  Calendar,
  Clock,
  UserCheck,
  Truck,
  ArrowRight,
  Star,
  Heart,
  Scale,
  AlertCircle,
  CheckCircle2,
  FileText,
} from "lucide-react";

const TractorDetails = () => {
  const { id } = useParams();
  const {
    tractors,
    currency = "₹",
    axios,
    pickupDate,
    setPickupDate,
    returnDate,
    setReturnDate,
    language = "en",
    openAuthModal,
    token,
    user,
    favourites = [],
    toggleFavourite,
    compareIds = [],
    toggleCompare,
    t,
  } = useAppContext();
  const navigate = useNavigate();

  const [individualTractor, setIndividualTractor] = useState(null);
  const [loadingTractor, setLoadingTractor] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [bookedDates, setBookedDates] = useState([]);
  const [reviews, setReviews] = useState([]);

  const tractor = tractors.find((item) => (item._id || item.id) === id) || individualTractor;

  useEffect(() => {
    setSelectedImageIndex(0);
    if (!id) return;
    if (!tractor) {
      setLoadingTractor(true);
    }
    axios
      .get(`/api/user/tractor/${id}`)
      .then(({ data }) => {
        if (data.success && data.tractor) {
          setIndividualTractor(data.tractor);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingTractor(false));

    axios
      .get(`/api/booking/tractor/${id}/booked-dates`)
      .then(({ data }) => {
        if (data.success && Array.isArray(data.bookedDates)) {
          setBookedDates(data.bookedDates);
        }
      })
      .catch(() => {});

    axios
      .get(`/api/reviews/tractor/${id}`)
      .then(({ data }) => {
        if (data.success && Array.isArray(data.reviews)) {
          setReviews(data.reviews);
        }
      })
      .catch(() => {});
  }, [id, axios]);

  const [billingModel, setBillingModel] = useState("daily");
  const [acreageCount, setAcreageCount] = useState(2);
  const [engineHours, setEngineHours] = useState(4);
  const [includeDriver, setIncludeDriver] = useState(false);
  const [deliveryOption, setDeliveryOption] = useState("self_pickup");
  const [bookingNotes, setBookingNotes] = useState("");
  const [quote, setQuote] = useState(null);
  const [submittingBooking, setSubmittingBooking] = useState(false);

  const [createdBooking, setCreatedBooking] = useState(null);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);

  const days = useMemo(() => {
    if (!pickupDate || !returnDate) return 1;
    const start = new Date(pickupDate);
    const end = new Date(returnDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) return 1;
    return Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
  }, [pickupDate, returnDate]);

  // Fetch authoritative server quote whenever options change
  useEffect(() => {
    if (!tractor?._id) return;
    let active = true;
    axios
      .post("/api/booking/price-quote", {
        tractorId: tractor._id,
        startDate: pickupDate || undefined,
        endDate: returnDate || undefined,
        billingModel,
        acreageCount,
        engineHours,
        includeDriver,
        deliveryOption,
      })
      .then(({ data }) => {
        if (active && data.success && data.breakdown) {
          setQuote(data.breakdown);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [axios, tractor?._id, pickupDate, returnDate, billingModel, acreageCount, engineHours, includeDriver, deliveryOption]);

  const relatedEquipment = useMemo(() => {
    if (!tractor) return [];
    return (tractors || [])
      .filter(
        (item) =>
          item._id !== tractor._id &&
          item.status === "approved" &&
          (item.category === tractor.category || item.districtName === tractor.districtName)
      )
      .slice(0, 3);
  }, [tractors, tractor]);

  if (loadingTractor && !tractor) return <Loader />;
  if (!tractor) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
        <AlertCircle className="h-10 w-10 text-[#26332B]/40" />
        <h1 className="mt-3 text-lg font-bold text-[#26332B]">Equipment not found</h1>
        <button
          type="button"
          onClick={() => navigate("/tractor")}
          className="mt-4 rounded-lg bg-[#245B36] px-4 py-2 text-xs font-semibold text-white"
        >
          Browse All Equipment
        </button>
      </div>
    );
  }

  const dailyRate = Number(tractor.rentalPrice ?? tractor.pricePerDay ?? 0);
  const hourlyRate = Number(tractor.ratePerHour || 0);
  const acreRate = Number(tractor.ratePerAcre || 0);
  const weeklyRate = Number(tractor.weeklyPrice || 0);
  const monthlyRate = Number(tractor.monthlyPrice || 0);

  const fallbackBase =
    billingModel === "hourly"
      ? (hourlyRate || Math.round(dailyRate / 8)) * engineHours
      : billingModel === "acreage"
      ? (acreRate || 850) * acreageCount
      : billingModel === "weekly"
      ? (weeklyRate || Math.round(dailyRate * 7 * 0.9)) * Math.max(1, Math.ceil(days / 7))
      : billingModel === "monthly"
      ? (monthlyRate || Math.round(dailyRate * 30 * 0.8)) * Math.max(1, Math.ceil(days / 30))
      : dailyRate * days;

  const breakdown = quote || {
    days,
    baseAmount: fallbackBase,
    driverAmount: includeDriver ? Number(tractor.driverChargePerDay ?? 500) * days : 0,
    deliveryAmount:
      deliveryOption !== "self_pickup"
        ? Number(tractor.deliveryCharge || 0) * (deliveryOption === "pickup_return_service" ? 2 : 1)
        : 0,
    securityDeposit: Number(tractor.securityDeposit || 0),
    platformCommission: 0,
    taxAmount: 0,
    totalAmount:
      fallbackBase +
      (includeDriver ? Number(tractor.driverChargePerDay ?? 500) * days : 0) +
      (deliveryOption !== "self_pickup"
        ? Number(tractor.deliveryCharge || 0) * (deliveryOption === "pickup_return_service" ? 2 : 1)
        : 0) +
      Number(tractor.securityDeposit || 0),
  };

  const imagesList =
    Array.isArray(tractor.images) && tractor.images.length > 0
      ? tractor.images
      : [tractor.image || assets.Ace];

  const equipmentLocation =
    [tractor.villageName, tractor.blockName, tractor.districtName, tractor.stateName]
      .filter(Boolean)
      .join(", ") ||
    tractor.location ||
    "Location on request";

  const isOwnerVerified = tractor.owner?.kycStatus === "verified";
  const isSaved = favourites.includes(tractor._id);
  const isCompared = compareIds.includes(tractor._id);
  const isUnavailable = tractor.isAvailable === false;
  const isOwnEquipment = user?._id && tractor.owner?._id && String(user._id) === String(tractor.owner._id);

  const handleSubmitBooking = async (e) => {
    e.preventDefault();
    if (isUnavailable) {
      toast.error(language === "hi" ? "यह उपकरण अभी किराए के लिए उपलब्ध नहीं है" : "This equipment is currently unavailable.");
      return;
    }
    if (!token) {
      openAuthModal("login");
      toast.error(language === "hi" ? "बुकिंग करने के लिए कृपया लॉग इन करें" : "Please sign in to create a booking");
      return;
    }
    if (isOwnEquipment) {
      toast.error("You cannot book your own equipment.");
      return;
    }
    if (!pickupDate || !returnDate) {
      toast.error(language === "hi" ? "कृपया प्रारंभ और समाप्ति तारीख चुनें" : "Please select rental start and end dates");
      return;
    }
    if (new Date(returnDate) <= new Date(pickupDate)) {
      toast.error(language === "hi" ? "समाप्ति तारीख प्रारंभ तारीख के बाद होनी चाहिए" : "End date must be after start date");
      return;
    }

    setSubmittingBooking(true);
    try {
      const { data } = await axios.post("/api/booking/create", {
        tractorId: tractor._id,
        startDate: pickupDate,
        endDate: returnDate,
        bookingType: billingModel,
        billingModel,
        acreageCount: billingModel === "acreage" ? acreageCount : 0,
        engineHours: billingModel === "hourly" ? engineHours : 0,
        includeDriver,
        deliveryOption,
        notes: bookingNotes.trim(),
      });

      if (data.success && data.booking) {
        setCreatedBooking(data.booking);
        toast.success(
          language === "hi"
            ? "बुकिंग अनुरोध दर्ज हो गया! आप अभी ऑनलाइन भुगतान कर सकते हैं या मालिक की स्वीकृति की प्रतीक्षा कर सकते हैं।"
            : "Booking request created! You can pay online now or wait for owner confirmation."
        );
        setIsPaymentOpen(true);
      } else {
        toast.error(data.message || "Unable to submit booking request");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Booking submission failed.");
    } finally {
      setSubmittingBooking(false);
    }
  };

  const categoryDisplay =
    language === "hi" ? CATEGORY_LABELS_HI[tractor.category] || tractor.category : tractor.category;

  return (
    <div className="min-h-screen bg-[#F8F7F2] pb-16 text-[#26332B]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Top Back Bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#26332B]/75 hover:text-[#245B36] cursor-pointer"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{language === "hi" ? "उपकरण सूची पर लौटें" : "Back to Equipment"}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleCompare(tractor._id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                isCompared
                  ? "border-[#245B36] bg-[#245B36] text-white"
                  : "border-[#DCE2DC] bg-white text-[#26332B] hover:border-[#245B36]"
              }`}
            >
              <Scale className="h-3.5 w-3.5" />
              <span>{isCompared ? "In Compare" : "Compare"}</span>
            </button>

            <button
              type="button"
              onClick={() => toggleFavourite(tractor._id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                isSaved
                  ? "border-rose-300 bg-rose-50 text-rose-700"
                  : "border-[#DCE2DC] bg-white text-[#26332B] hover:border-rose-300"
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${isSaved ? "fill-rose-600 text-rose-600" : ""}`} />
              <span>{isSaved ? "Saved" : "Save"}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Images, Specs, Owner, Calendar, Policies, Reviews */}
          <div className="lg:col-span-8 space-y-6">
            {/* Image Gallery */}
            <div className="rounded-lg border border-[#DCE2DC] bg-white p-3">
              <div className="relative h-64 sm:h-96 w-full overflow-hidden rounded-md bg-[#E8F1E5]">
                <img
                  src={imagesList[selectedImageIndex] || imagesList[0]}
                  alt={`${tractor.brand} ${tractor.model}`}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = assets.Ace;
                  }}
                  className="h-full w-full object-cover"
                />
                <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[#26332B]/90 px-2.5 py-1 text-xs font-semibold text-white">
                    {categoryDisplay}
                    {tractor.manufacturingYear || tractor.year ? ` · ${tractor.manufacturingYear || tractor.year}` : ""}
                  </span>
                  {!isUnavailable ? (
                    <span className="rounded-md bg-[#245B36] px-2.5 py-1 text-xs font-semibold text-white">
                      {t("availableNow")}
                    </span>
                  ) : (
                    <span className="rounded-md bg-rose-700 px-2.5 py-1 text-xs font-semibold text-white">
                      {t("currentlyBooked")}
                    </span>
                  )}
                </div>
              </div>

              {imagesList.length > 1 && (
                <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
                  {imagesList.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`h-16 w-20 shrink-0 overflow-hidden rounded-md border-2 transition cursor-pointer ${
                        selectedImageIndex === idx ? "border-[#245B36]" : "border-[#DCE2DC] opacity-75 hover:opacity-100"
                      }`}
                    >
                      <img src={imgUrl} alt={`View ${idx + 1}`} className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Title, Location, Owner & Specifications */}
            <div className="rounded-lg border border-[#DCE2DC] bg-white p-5 sm:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[#DCE2DC] pb-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#26332B]">
                    {tractor.name || `${tractor.brand} ${tractor.model}`}
                  </h1>
                  <p className="mt-1 text-xs sm:text-sm font-medium text-[#26332B]/75">
                    {tractor.brand} {tractor.model}
                    {tractor.type ? ` · ${tractor.type}` : ""}
                  </p>
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#26332B]/75">
                    <MapPin className="h-4 w-4 text-[#245B36] shrink-0" />
                    <span>{equipmentLocation}</span>
                  </p>
                </div>

                <div className="sm:text-right">
                  {tractor.reviewCount > 0 && (
                    <div className="mb-1 inline-flex items-center gap-1 rounded bg-[#E8F1E5] px-2 py-0.5 text-xs font-semibold text-[#245B36]">
                      <Star className="h-3.5 w-3.5 fill-[#D6A63C] text-[#D6A63C]" />
                      <span>{Number(tractor.averageRating).toFixed(1)}</span>
                      <span className="text-[#26332B]/70">({tractor.reviewCount} reviews)</span>
                    </div>
                  )}
                  <div className="text-2xl font-extrabold text-[#245B36]">
                    {currency}
                    {dailyRate.toLocaleString("en-IN")}
                    <span className="text-xs font-medium text-[#26332B]/65"> / {tractor.priceUnit || "Day"}</span>
                  </div>
                </div>
              </div>

              {/* Owner Information */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] p-3.5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E8F1E5] text-[#245B36]">
                    <UserCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#26332B]/60 block">
                      {language === "hi" ? "उपकरण मालिक" : "Equipment Owner"}
                    </span>
                    <span className="text-sm font-bold text-[#26332B]">
                      {tractor.owner?.name || "Equipment Owner"}
                    </span>
                  </div>
                </div>
                {isOwnerVerified ? (
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#E8F1E5] border border-[#245B36]/20 px-2.5 py-1 text-xs font-semibold text-[#245B36]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>{language === "hi" ? "सत्यापित मालिक (KYC)" : "Verified Owner"}</span>
                  </span>
                ) : (
                  <span className="text-xs text-[#26332B]/60">
                    {language === "hi" ? "पंजीकृत मालिक" : "Registered Owner"}
                  </span>
                )}
              </div>

              {/* Specifications Grid */}
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#26332B]/70 mb-3">
                  {language === "hi" ? "मशीनरी विनिर्देश" : "Equipment Specifications"}
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] p-3">
                    <span className="text-[10px] uppercase font-semibold text-[#26332B]/60 block">
                      {language === "hi" ? "ब्रांड व मॉडल" : "Brand & Model"}
                    </span>
                    <span className="font-bold text-[#26332B] mt-0.5 block">
                      {tractor.brand} {tractor.model}
                    </span>
                  </div>
                  {tractor.horsepower ? (
                    <div className="rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] p-3">
                      <span className="text-[10px] uppercase font-semibold text-[#26332B]/60 block">
                        {language === "hi" ? "अश्वशक्ति" : "Horsepower"}
                      </span>
                      <span className="font-bold text-[#26332B] mt-0.5 block">{tractor.horsepower} HP</span>
                    </div>
                  ) : null}
                  <div className="rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] p-3">
                    <span className="text-[10px] uppercase font-semibold text-[#26332B]/60 block">
                      {language === "hi" ? "निर्माण वर्ष" : "Mfg. Year"}
                    </span>
                    <span className="font-bold text-[#26332B] mt-0.5 block">
                      {tractor.manufacturingYear || tractor.year || "—"}
                    </span>
                  </div>
                  <div className="rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] p-3">
                    <span className="text-[10px] uppercase font-semibold text-[#26332B]/60 block">
                      {language === "hi" ? "स्थिति" : "Condition"}
                    </span>
                    <span className="font-bold text-[#26332B] mt-0.5 block">{tractor.condition || "Good"}</span>
                  </div>
                  {tractor.fuelType && (
                    <div className="rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] p-3">
                      <span className="text-[10px] uppercase font-semibold text-[#26332B]/60 block">
                        {language === "hi" ? "ईंधन" : "Fuel Type"}
                      </span>
                      <span className="font-bold text-[#26332B] mt-0.5 block">{tractor.fuelType}</span>
                    </div>
                  )}
                  {tractor.transmission && (
                    <div className="rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] p-3">
                      <span className="text-[10px] uppercase font-semibold text-[#26332B]/60 block">
                        Transmission
                      </span>
                      <span className="font-bold text-[#26332B] mt-0.5 block">{tractor.transmission}</span>
                    </div>
                  )}
                  {tractor.specification && (
                    <div className="col-span-2 rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] p-3">
                      <span className="text-[10px] uppercase font-semibold text-[#26332B]/60 block">
                        {language === "hi" ? "अतिरिक्त विवरण" : "Additional Specs"}
                      </span>
                      <span className="font-bold text-[#26332B] mt-0.5 block">{tractor.specification}</span>
                    </div>
                  )}
                </div>
              </div>

              {tractor.description && (
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#26332B]/70 mb-1.5">
                    {language === "hi" ? "विवरण" : "Description"}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#26332B]/80 leading-relaxed">{tractor.description}</p>
                </div>
              )}
            </div>

            {/* Availability Calendar */}
            <div className="rounded-lg border border-[#DCE2DC] bg-white p-5 sm:p-6 space-y-3">
              <div>
                <h2 className="text-sm font-bold text-[#26332B] flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#245B36]" />
                  <span>{t("availabilityCalendar")}</span>
                </h2>
                <p className="text-xs text-[#26332B]/70 mt-0.5">
                  {language === "hi"
                    ? "उपलब्ध तारीखें चुनें। लाल रंग की तारीखें पहले से बुक या अवरुद्ध हैं।"
                    : "Click a start date and an end date on the calendar. Highlighted red dates are already reserved."}
                </p>
              </div>
              <AvailabilityCalendar
                pickupDate={pickupDate}
                returnDate={returnDate}
                bookedDates={bookedDates}
                onSelectDates={(start, end) => {
                  setPickupDate(start);
                  setReturnDate(end);
                }}
              />
            </div>

            {/* Rental & Cancellation Policies */}
            <div className="rounded-lg border border-[#DCE2DC] bg-white p-5 sm:p-6 space-y-4">
              <h2 className="text-sm font-bold text-[#26332B] flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#245B36]" />
                <span>{language === "hi" ? "किराया व रद्दीकरण नीति" : "Rental & Cancellation Policies"}</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] p-3.5 space-y-1">
                  <p className="font-bold text-[#26332B]">
                    {language === "hi" ? "किराया एवं ईंधन नियम" : "Rental & Handover Policy"}
                  </p>
                  <p className="text-[#26332B]/75 leading-relaxed">
                    {tractor.fuelIncluded
                      ? "Fuel is included in the listed rate."
                      : "Fuel is borne by the renter unless specified otherwise."}
                    {" "}Minimum duration: {tractor.minRentalDays || 1} day(s). Inspect equipment condition before starting work.
                  </p>
                </div>
                <div className="rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] p-3.5 space-y-1">
                  <p className="font-bold text-[#26332B]">
                    {language === "hi" ? "रद्दीकरण एवं रिफंड नियम" : "Cancellation & Refund Policy"}
                  </p>
                  <p className="text-[#26332B]/75 leading-relaxed">
                    {language === "hi"
                      ? "7+ दिन पहले: 100% रिफंड · 2–6 दिन पहले: 80% रिफंड · 1 दिन पहले: 50% रिफंड।"
                      : "7+ days before start: 100% refund · 2–6 days before: 80% refund · 1 day before: 50% refund."}
                  </p>
                </div>
              </div>
            </div>

            {/* Genuine Reviews */}
            <div className="rounded-lg border border-[#DCE2DC] bg-white p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[#DCE2DC] pb-3">
                <h2 className="text-sm font-bold text-[#26332B]">
                  {language === "hi" ? "किसानों की समीक्षाएं" : "Verified Renter Reviews"} ({reviews.length})
                </h2>
                {tractor.reviewCount > 0 && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#245B36]">
                    <Star className="h-3.5 w-3.5 fill-[#D6A63C] text-[#D6A63C]" />
                    {Number(tractor.averageRating).toFixed(1)} / 5
                  </span>
                )}
              </div>

              {reviews.length === 0 ? (
                <p className="text-xs text-[#26332B]/65 py-2">
                  {language === "hi"
                    ? "इस उपकरण के लिए अभी तक कोई समीक्षा नहीं है। पूर्ण बुकिंग के बाद किसान रेटिंग दे सकते हैं।"
                    : "No reviews yet. Reviews can only be posted by farmers after completing a rental."}
                </p>
              ) : (
                <div className="space-y-3">
                  {reviews.map((rev) => (
                    <div key={rev._id} className="rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] p-3.5 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#26332B]">{rev.user?.name || "Farmer"}</span>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#245B36]">
                          <Star className="h-3.5 w-3.5 fill-[#D6A63C] text-[#D6A63C]" />
                          {rev.rating}
                        </span>
                      </div>
                      {rev.comment && <p className="text-xs text-[#26332B]/80">{rev.comment}</p>}
                      <p className="text-[10px] text-[#26332B]/55">
                        {new Date(rev.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Booking Summary & Checkout */}
          <div className="lg:col-span-4 bg-white rounded-lg p-5 sm:p-6 border border-[#DCE2DC] shadow-xs lg:sticky lg:top-20 space-y-5">
            <div className="flex items-baseline justify-between border-b border-[#DCE2DC] pb-3">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#26332B]/60 block">
                  {language === "hi" ? "किराया दर" : "Rental Rate"}
                </span>
                <div className="text-2xl font-extrabold text-[#245B36]">
                  {currency}
                  {dailyRate.toLocaleString("en-IN")}
                  <span className="text-xs font-medium text-[#26332B]/65"> / day</span>
                </div>
              </div>
              {isOwnerVerified && (
                <span className="inline-flex items-center gap-1 rounded bg-[#E8F1E5] px-2 py-0.5 text-[11px] font-semibold text-[#245B36]">
                  <CheckCircle2 className="h-3 w-3" /> Verified
                </span>
              )}
            </div>

            <form onSubmit={handleSubmitBooking} className="space-y-4">
              {/* Billing Mode */}
              <div>
                <label htmlFor="booking-billing-model" className="block text-xs font-semibold text-[#26332B] mb-1">
                  {language === "hi" ? "किराया मॉडल" : "Rental Billing Mode"}
                </label>
                <select
                  id="booking-billing-model"
                  value={billingModel}
                  onChange={(e) => setBillingModel(e.target.value)}
                  className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-2 text-xs font-medium text-[#26332B] outline-none focus:border-[#245B36] focus:bg-white"
                >
                  <option value="daily">Daily ({currency}{dailyRate}/day)</option>
                  {hourlyRate > 0 && <option value="hourly">Hourly ({currency}{hourlyRate}/hr)</option>}
                  {acreRate > 0 && <option value="acreage">Per Acre ({currency}{acreRate}/acre)</option>}
                  <option value="weekly">Weekly Package</option>
                  <option value="monthly">Monthly Package</option>
                </select>
              </div>

              {billingModel === "hourly" && (
                <div>
                  <label htmlFor="booking-hours" className="block text-xs font-semibold text-[#26332B] mb-1">
                    Estimated Hours
                  </label>
                  <input
                    id="booking-hours"
                    type="number"
                    min="1"
                    max="24"
                    value={engineHours}
                    onChange={(e) => setEngineHours(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-2 text-xs outline-none focus:border-[#245B36] focus:bg-white"
                  />
                </div>
              )}

              {billingModel === "acreage" && (
                <div>
                  <label htmlFor="booking-acres" className="block text-xs font-semibold text-[#26332B] mb-1">
                    Field Area (Acres)
                  </label>
                  <input
                    id="booking-acres"
                    type="number"
                    min="1"
                    max="500"
                    value={acreageCount}
                    onChange={(e) => setAcreageCount(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-2 text-xs outline-none focus:border-[#245B36] focus:bg-white"
                  />
                </div>
              )}

              {/* Start & End Dates */}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="details-pickup-date" className="block text-xs font-semibold text-[#26332B] mb-1">
                    {language === "hi" ? "प्रारंभ तारीख" : "Start Date"}
                  </label>
                  <input
                    id="details-pickup-date"
                    type="date"
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    min={new Date().toISOString().split("T")[0]}
                    className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-2.5 py-2 text-xs text-[#26332B] focus:border-[#245B36] focus:bg-white outline-none"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="details-return-date" className="block text-xs font-semibold text-[#26332B] mb-1">
                    {language === "hi" ? "समाप्ति तारीख" : "End Date"}
                  </label>
                  <input
                    id="details-return-date"
                    type="date"
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    min={pickupDate || new Date().toISOString().split("T")[0]}
                    className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-2.5 py-2 text-xs text-[#26332B] focus:border-[#245B36] focus:bg-white outline-none"
                    required
                  />
                </div>
              </div>

              {/* Driver Option */}
              <label className="flex items-start gap-2.5 rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeDriver}
                  onChange={(e) => setIncludeDriver(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-[#DCE2DC] text-[#245B36] focus:ring-[#245B36]"
                />
                <div className="text-xs">
                  <span className="font-semibold text-[#26332B] block">{t("needDriver")}</span>
                  <span className="text-[#26332B]/70">
                    +{currency}
                    {Number(tractor.driverChargePerDay ?? 500).toLocaleString("en-IN")} / day
                  </span>
                </div>
              </label>

              {/* Delivery / Pickup Option */}
              <div>
                <label htmlFor="booking-delivery" className="block text-xs font-semibold text-[#26332B] mb-1">
                  <span className="inline-flex items-center gap-1">
                    <Truck className="h-3.5 w-3.5 text-[#245B36]" />
                    <span>{language === "hi" ? "डिलीवरी विकल्प" : "Pickup / Delivery Option"}</span>
                  </span>
                </label>
                <select
                  id="booking-delivery"
                  value={deliveryOption}
                  onChange={(e) => setDeliveryOption(e.target.value)}
                  className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-2 text-xs font-medium text-[#26332B] outline-none focus:border-[#245B36] focus:bg-white"
                >
                  <option value="self_pickup">Self-Pickup from Owner Location (Free)</option>
                  {tractor.deliveryAvailable && (
                    <>
                      <option value="owner_delivery">
                        Owner Delivery to Farm (+{currency}{Number(tractor.deliveryCharge || 0)})
                      </option>
                      <option value="pickup_return_service">
                        Delivery & Return Service (+{currency}{Number(tractor.deliveryCharge || 0) * 2})
                      </option>
                    </>
                  )}
                </select>
              </div>

              {/* Optional Notes */}
              <div>
                <label htmlFor="booking-notes" className="block text-xs font-semibold text-[#26332B] mb-1">
                  {language === "hi" ? "खेत का पता या संदेश (वैकल्पिक)" : "Field Location / Notes (Optional)"}
                </label>
                <input
                  id="booking-notes"
                  type="text"
                  value={bookingNotes}
                  onChange={(e) => setBookingNotes(e.target.value)}
                  placeholder={language === "hi" ? "गांव या खेत का पता..." : "Village landmark or crop work..."}
                  className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-2 text-xs outline-none focus:border-[#245B36] focus:bg-white"
                />
              </div>

              {/* Authoritative Price Breakdown */}
              <div className="rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] p-3.5 space-y-2 text-xs">
                <div className="flex justify-between text-[#26332B]/80">
                  <span>
                    Base Rental ({breakdown.days || days} {breakdown.days === 1 ? "day" : "days"})
                  </span>
                  <span className="font-semibold text-[#26332B]">
                    {currency}
                    {Number(breakdown.baseAmount || 0).toLocaleString("en-IN")}
                  </span>
                </div>

                {breakdown.driverAmount > 0 && (
                  <div className="flex justify-between text-[#26332B]/80">
                    <span>Driver Charges</span>
                    <span className="font-semibold text-[#26332B]">
                      +{currency}
                      {breakdown.driverAmount.toLocaleString("en-IN")}
                    </span>
                  </div>
                )}

                {breakdown.deliveryAmount > 0 && (
                  <div className="flex justify-between text-[#26332B]/80">
                    <span>Transportation / Delivery</span>
                    <span className="font-semibold text-[#26332B]">
                      +{currency}
                      {breakdown.deliveryAmount.toLocaleString("en-IN")}
                    </span>
                  </div>
                )}

                {breakdown.securityDeposit > 0 && (
                  <div className="flex justify-between text-[#26332B]/80">
                    <span>Refundable Security Deposit</span>
                    <span className="font-semibold text-[#26332B]">
                      +{currency}
                      {breakdown.securityDeposit.toLocaleString("en-IN")}
                    </span>
                  </div>
                )}

                {breakdown.taxAmount > 0 && (
                  <div className="flex justify-between text-[#26332B]/80">
                    <span>Applicable Taxes</span>
                    <span className="font-semibold text-[#26332B]">
                      +{currency}
                      {breakdown.taxAmount.toLocaleString("en-IN")}
                    </span>
                  </div>
                )}

                <div className="border-t border-[#DCE2DC] pt-2 flex justify-between font-bold text-sm text-[#26332B]">
                  <span>{language === "hi" ? "कुल देय राशि" : "Total Payable"}</span>
                  <span className="text-[#245B36] text-lg font-extrabold">
                    {currency}
                    {Number(breakdown.totalAmount || 0).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submittingBooking || isUnavailable}
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#245B36] py-3 px-4 text-sm font-semibold text-white transition hover:bg-[#1B4629] disabled:opacity-50 cursor-pointer"
              >
                <span>
                  {isUnavailable
                    ? language === "hi"
                      ? "वर्तमान में अनुपलब्ध"
                      : "Currently Unavailable"
                    : submittingBooking
                    ? language === "hi"
                      ? "अनुरोध भेजा जा रहा है..."
                      : "Submitting Request..."
                    : language === "hi"
                    ? "बुकिंग अनुरोध भेजें"
                    : "Request Booking"}
                </span>
                {!isUnavailable && <ArrowRight className="h-4 w-4" />}
              </button>

              <p className="text-[11px] text-center text-[#26332B]/65">
                {language === "hi"
                  ? "मालिक की पुष्टि के बाद या अभी Razorpay से सुरक्षित भुगतान करें।"
                  : "Owner confirms dates; pay securely online via Razorpay."}
              </p>
            </form>
          </div>
        </div>

        {/* Related Equipment */}
        {relatedEquipment.length > 0 && (
          <section className="mt-12 pt-8 border-t border-[#DCE2DC]">
            <h2 className="text-xl font-bold text-[#26332B] mb-5">
              {language === "hi" ? "समान या नज़दीकी उपकरण" : "Related Equipment"}
            </h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {relatedEquipment.map((item) => (
                <CarCards key={item._id} tractor={item} />
              ))}
            </div>
          </section>
        )}

        {/* Payment Modal for newly created booking */}
        <PaymentModal
          isOpen={isPaymentOpen}
          onClose={() => {
            setIsPaymentOpen(false);
            if (createdBooking) navigate("/farmer/dashboard");
          }}
          booking={createdBooking}
          onPaymentVerified={() => {
            setIsPaymentOpen(false);
            navigate("/farmer/dashboard");
          }}
        />
      </div>
    </div>
  );
};

export default TractorDetails;
