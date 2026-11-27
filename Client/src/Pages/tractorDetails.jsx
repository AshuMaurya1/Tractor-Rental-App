import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Loader from "../Components/Loader";
import { useAppContext } from "../context/AppContext";
import toast from "react-hot-toast";
import { 
  ArrowLeft, 
  Users, 
  Fuel, 
  Gauge, 
  MapPin, 
  CheckCircle2, 
  ShieldCheck, 
  Calendar,
  Clock,
  UserCheck,
  Wrench,
  Check,
  Truck,
  Layers,
  Sprout,
  ArrowRight,
  Shield,
  MessageCircle,
  Award,
  AlertCircle
} from "lucide-react";
import AvailabilityCalendar from "../Components/AvailabilityCalendar";
import PaymentModal from "../Components/PaymentModal";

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
    t,
    openAuthModal,
    token
  } = useAppContext();
  const navigate = useNavigate();

  const [individualTractor, setIndividualTractor] = useState(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const tractor = tractors.find((item) => (item._id || item.id) === id) || individualTractor;

  useEffect(() => {
    if (!tractor && id) {
      axios.get(`/api/user/tractor/${id}`)
        .then(({ data }) => {
          if (data.success && data.tractor) {
            setIndividualTractor(data.tractor);
          }
        })
        .catch(() => {});
    }
  }, [id, tractor, axios]);

  // Multi-Model Billing State: 'daily' | 'acreage' | 'hourly'
  const [billingModel, setBillingModel] = useState('daily');
  const [acreageCount, setAcreageCount] = useState(5);
  const [engineHours, setEngineHours] = useState(8);

  // Micro-Insurance & Add-ons
  const [insuranceIncluded, setInsuranceIncluded] = useState(true);
  const [includeDriver, setIncludeDriver] = useState(false);
  const [selectedImplements, setSelectedImplements] = useState([]);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);

  const availableImplements = [
    { 
      id: "rotavator", 
      name: language === 'hi' ? "रोटावेटर (42-ब्लेड / 6 फीट)" : "Rotavator (42-Blades / 6ft)", 
      price: 450, 
      desc: language === 'hi' ? "गहरी मिट्टी जुताई व बीज तैयारी" : "Seedbed prep & stubble incorporation",
      icon: Layers 
    },
    { 
      id: "cultivator", 
      name: language === 'hi' ? "9-टाइन स्प्रिंग कल्टीवेटर" : "9-Tyne Spring Cultivator", 
      price: 300, 
      desc: language === 'hi' ? "प्राथमिक जुताई और खरपतवार नियंत्रण" : "Secondary tilling & weed aeration",
      icon: Sprout 
    },
    { 
      id: "trolley", 
      name: language === 'hi' ? "हैवी ड्यूटी 4-पहिया ट्रॉली" : "Heavy Duty 4-Wheel Trolley", 
      price: 600, 
      desc: language === 'hi' ? "अनाज व फसल परिवहन हेतु (8 टन)" : "Grain & crop haulage (8 Ton capacity)",
      icon: Truck 
    },
    { 
      id: "discHarrow", 
      name: language === 'hi' ? "14-डिस्क हैवी हैरो" : "Heavy Duty 14-Disc Harrow", 
      price: 350, 
      desc: language === 'hi' ? "कठोर मिट्टी व ढेलों को तोड़ना" : "Hardpan breaking & soil clod pulverization",
      icon: Wrench 
    },
  ];

  const toggleImplement = (implId) => {
    setSelectedImplements(prev => 
      prev.includes(implId) ? prev.filter(i => i !== implId) : [...prev, implId]
    );
  };

  const calculateDays = () => {
    if (!pickupDate || !returnDate) return 1;
    const start = new Date(pickupDate);
    const end = new Date(returnDate);
    const diffTime = Math.abs(end - start);
    return Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
  };

  const days = calculateDays();

  // Multi-Model Unit Rates
  const dailyRate = Number(tractor?.rentalPrice) || Number(tractor?.pricePerDay) || Number(tractor?.price) || 1400;
  const acreRate = Number(tractor?.ratePerAcre) || 600;
  const hourRate = Number(tractor?.ratePerHour) || 350;

  // Base Tractor Cost
  let baseTractorCost = dailyRate * days;
  if (billingModel === 'acreage') {
    baseTractorCost = acreRate * acreageCount;
  } else if (billingModel === 'hourly') {
    baseTractorCost = hourRate * engineHours;
  }

  // Driver Cost
  let driverCost = 0;
  if (includeDriver) {
    if (billingModel === 'daily') driverCost = 500 * days;
    else if (billingModel === 'acreage') driverCost = 150 * acreageCount;
    else if (billingModel === 'hourly') driverCost = 60 * engineHours;
  }

  // Implements Cost
  const rawImplementsCost = selectedImplements.reduce((sum, implId) => {
    const found = availableImplements.find(i => i.id === implId);
    if (!found) return sum;
    if (billingModel === 'daily') return sum + (found.price * days);
    if (billingModel === 'acreage') return sum + Math.round(found.price * (acreageCount / 4));
    return sum + Math.round(found.price * (engineHours / 6));
  }, 0);

  // Implement Combo Discount (15% if 2 or more attachments selected)
  const isComboEligible = selectedImplements.length >= 2;
  const comboDiscountAmount = isComboEligible ? Math.round(rawImplementsCost * 0.15) : 0;
  const implementsCost = Math.max(0, rawImplementsCost - comboDiscountAmount);

  // Micro-Insurance Cost
  const insuranceCost = insuranceIncluded ? (billingModel === 'daily' ? 99 * days : 99) : 0;

  // Grand Total
  const grandTotal = baseTractorCost + driverCost + implementsCost + insuranceCost;

  // Handle Calendar date selection
  const handleSelectCalendarDates = (start, end) => {
    setPickupDate(start);
    setReturnDate(end);
  };

  const onOpenCheckout = (e) => {
    e.preventDefault();
    if (!pickupDate || !returnDate) {
      toast.error(language === 'hi' ? 'कृपया प्रारंभ व वापसी की तारीख चुनें' : 'Please select rental start and return dates');
      return;
    }
    setIsPaymentOpen(true);
  };

  const handlePaymentSuccess = async (paymentDetails) => {
    setIsPaymentOpen(false);

    const selectedTractorId = tractor?._id || tractor?.id || id;
    const isValidMongoId = /^[0-9a-fA-F]{24}$/.test(String(selectedTractorId || ''));

    if (!token) {
      openAuthModal('login');
      toast.error(language === 'hi' ? 'बुकिंग जारी रखने के लिए कृपया लॉग इन करें' : 'Please log in to confirm booking');
      return;
    }

    if (!isValidMongoId) {
      const demoBookings = JSON.parse(localStorage.getItem('demoBookings') || '[]');
      const bookingRecord = {
        id: `booking-${Date.now()}`,
        tractor: tractor || { brand: 'Mahindra', model: 'Arjun 605' },
        startDate: pickupDate,
        endDate: returnDate,
        price: grandTotal,
        billingModel,
        acreageCount: billingModel === 'acreage' ? acreageCount : 0,
        engineHours: billingModel === 'hourly' ? engineHours : 0,
        insuranceIncluded,
        insuranceAmount: insuranceCost,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

      localStorage.setItem('demoBookings', JSON.stringify([bookingRecord, ...demoBookings]));
      toast.success(language === 'hi' ? 'बुकिंग अनुरोध सफलतापूर्वक दर्ज किया गया!' : 'Booking request sent successfully!');
      navigate('/mybooking');
      return;
    }

    try {
      const { data } = await axios.post('/api/booking/create', {
        tractorId: selectedTractorId,
        startDate: pickupDate,
        endDate: returnDate,
        price: grandTotal,
        billingModel,
        acreageCount: billingModel === 'acreage' ? acreageCount : 0,
        engineHours: billingModel === 'hourly' ? engineHours : 0,
        insuranceIncluded,
        comboDiscountPercent: isComboEligible ? 15 : 0,
        includeDriver,
        implements: selectedImplements,
        paymentDetails
      });

      if (data.success) {
        toast.success(language === 'hi' ? 'बुकिंग सफलतापूर्वक दर्ज हो गई!' : 'Booking confirmed successfully!');
        navigate('/mybooking');
      } else {
        toast.error(data.message || (language === 'hi' ? 'बुकिंग पूरी नहीं हो सकी' : 'Booking could not be completed'));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking submission failed. Please try again.');
    }
  };

  const imagesList = Array.isArray(tractor?.images) && tractor.images.length > 0
    ? tractor.images
    : [tractor?.image || '/assets/ACE_60HP.avif'];

  const equipmentLocation = [tractor?.villageName, tractor?.districtName, tractor?.stateName]
    .filter(Boolean)
    .join(', ') || tractor?.location || 'Regional Agricultural Hub';

  const ownerName = tractor?.owner?.name || tractor?.ownerName || (language === 'hi' ? 'सत्यापित फ्लीट पार्टनर' : 'Verified Fleet Partner');

  const safetyGuidelines = [
    {
      title: language === 'hi' ? 'खेत पर हैंडओवर निरीक्षण' : 'Handover Inspection',
      desc: language === 'hi' ? 'ट्रैक्टर पहुंचने पर डीजल स्तर, इंजन ऑयल, और टायर प्रेशर की जांच करें।' : 'Check engine oil, diesel level, and hydraulics with the owner/delivery driver on arrival.'
    },
    {
      title: language === 'hi' ? 'मानक परिचालन घंटे' : 'Standard Field Hours',
      desc: language === 'hi' ? 'दैनिक किराया सामान्यतः 8 से 10 सक्रिय कार्य घंटे प्रति दिवस के आधार पर है।' : 'Daily rentals cover standard field daylight hours (typically 8 to 10 operating hours).'
    },
    {
      title: language === 'hi' ? 'ईंधन नीति' : 'Fuel Responsibility',
      desc: language === 'hi' ? 'ट्रैक्टर डीजल के साथ मिलता है और वापसी पर समान स्तर पर दिया जाना अपेक्षित है।' : 'Delivered with tank filled; renter replaces consumed fuel during field operations.'
    }
  ];

  return tractor ? (
    <div className="min-h-screen bg-stone-50 pb-16 antialiased">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        
        {/* Back Link */}
        <button 
          type="button"
          className="inline-flex items-center gap-1.5 mb-5 text-xs font-semibold text-stone-600 hover:text-emerald-800 transition" 
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{language === 'hi' ? 'उपकरण सूची पर वापस जाएं' : 'Back to Equipment Listing'}</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column (8 Cols): Image Gallery, Specifications, Owner Info, Guidelines */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Image Gallery */}
            <div className="rounded-xl border border-stone-200 bg-white p-3 shadow-xs">
              <div className="relative h-72 sm:h-96 w-full overflow-hidden rounded-lg bg-stone-100">
                <img 
                  src={imagesList[selectedImageIndex] || imagesList[0]} 
                  alt={`${tractor.brand} ${tractor.model}`}  
                  className="h-full w-full object-cover"
                />
                
                {/* Availability Badge */}
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="rounded bg-stone-900/90 px-2.5 py-1 text-xs font-bold text-white shadow-xs">
                    {tractor.category || 'Tractor'} {tractor.manufacturingYear || tractor.year ? `· ${tractor.manufacturingYear || tractor.year}` : ''}
                  </span>
                  {tractor.isAvailable !== false ? (
                    <span className="rounded bg-emerald-800 px-2.5 py-1 text-xs font-bold text-white shadow-xs">
                      {language === 'hi' ? 'उपलब्ध है' : 'Available'}
                    </span>
                  ) : (
                    <span className="rounded bg-stone-700 px-2.5 py-1 text-xs font-bold text-white shadow-xs">
                      {language === 'hi' ? 'खेत में कार्यरत' : 'In Field Use'}
                    </span>
                  )}
                </div>
              </div>

              {/* Thumbnails if multiple images exist */}
              {imagesList.length > 1 && (
                <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
                  {imagesList.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`h-16 w-20 shrink-0 overflow-hidden rounded-md border-2 transition ${
                        selectedImageIndex === idx ? 'border-emerald-800' : 'border-stone-200 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={imgUrl} alt={`Thumbnail ${idx + 1}`} className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Equipment Header Info & Specifications Table */}
            <div className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">
                    {tractor.brand} {tractor.model}
                  </h1>
                  <p className="mt-1 flex items-center gap-1.5 text-xs sm:text-sm text-stone-500">
                    <MapPin className="h-4 w-4 text-emerald-800 shrink-0" />
                    <span>{equipmentLocation}</span>
                  </p>
                </div>

                <div className="sm:text-right">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 block">
                    {billingModel === 'daily' ? 'Daily Rental Rate' : billingModel === 'acreage' ? 'Acreage Rate' : 'Hourly Rate'}
                  </span>
                  <span className="text-2xl sm:text-3xl font-extrabold text-stone-900">
                    {currency}{billingModel === 'daily' ? dailyRate.toLocaleString('en-IN') : billingModel === 'acreage' ? acreRate : hourRate}
                    <span className="text-xs font-normal text-stone-500">
                      {billingModel === 'daily' ? ' / day' : billingModel === 'acreage' ? ' / acre' : ' / hr'}
                    </span>
                  </span>
                </div>
              </div>

              {/* Verified Owner Info */}
              <div className="flex items-center justify-between rounded-lg bg-stone-50 p-3.5 border border-stone-200/80">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
                    <UserCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                      {language === 'hi' ? 'उपकरण मालिक' : 'Equipment Owner'}
                    </span>
                    <span className="text-sm font-bold text-stone-900">{ownerName}</span>
                  </div>
                </div>
                <div className="inline-flex items-center gap-1 rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                  <span>{language === 'hi' ? 'सत्यापित खाता' : 'Verified Partner'}</span>
                </div>
              </div>

              {/* Machinery Specifications Table */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700 mb-3">
                  {language === 'hi' ? 'मशीनरी विनिर्देश (Specifications)' : 'Equipment Specifications'}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="rounded-lg border border-stone-200 bg-stone-50 p-3">
                    <span className="text-[10px] uppercase font-semibold text-stone-500 block">{language === 'hi' ? 'अश्वशक्ति' : 'Horsepower'}</span>
                    <span className="font-bold text-stone-800 mt-0.5 block">{tractor.horsepower ? `${tractor.horsepower} HP` : '50 HP'}</span>
                  </div>
                  <div className="rounded-lg border border-stone-200 bg-stone-50 p-3">
                    <span className="text-[10px] uppercase font-semibold text-stone-500 block">{language === 'hi' ? 'ट्रांसमिशन' : 'Transmission'}</span>
                    <span className="font-bold text-stone-800 mt-0.5 block">{tractor.transmission || 'Dual Clutch / 8F+2R'}</span>
                  </div>
                  <div className="rounded-lg border border-stone-200 bg-stone-50 p-3">
                    <span className="text-[10px] uppercase font-semibold text-stone-500 block">{language === 'hi' ? 'ईंधन प्रकार' : 'Fuel Type'}</span>
                    <span className="font-bold text-stone-800 mt-0.5 block">{tractor.fuelType || 'High-Efficiency Diesel'}</span>
                  </div>
                  <div className="rounded-lg border border-stone-200 bg-stone-50 p-3">
                    <span className="text-[10px] uppercase font-semibold text-stone-500 block">{language === 'hi' ? 'पीटीओ स्पीड' : 'PTO Speed'}</span>
                    <span className="font-bold text-stone-800 mt-0.5 block">{tractor.ptoSpeed || '540 Multi-Speed'}</span>
                  </div>
                </div>
              </div>

              {/* Description */}
              {tractor.description && (
                <div className="pt-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                    {language === 'hi' ? 'उपकरण विवरण' : 'Equipment Details'}
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                    {tractor.description}
                  </p>
                </div>
              )}
            </div>

            {/* Interactive Availability Calendar */}
            <div className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6 shadow-xs">
              <div className="mb-4">
                <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-emerald-800" />
                  <span>{t('availabilityCalendar')}</span>
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  {language === 'hi'
                    ? 'उपलब्धता देखने व तारीखें चुनने के लिए कैलेंडर का उपयोग करें।'
                    : 'Select rental start and return dates directly from the calendar below.'}
                </p>
              </div>

              <AvailabilityCalendar 
                pickupDate={pickupDate}
                returnDate={returnDate}
                onSelectDates={handleSelectCalendarDates}
              />
            </div>

            {/* Available Implements & Add-ons */}
            <div className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
              <div>
                <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-emerald-800" />
                  <span>{language === 'hi' ? 'जुताई व कटाई उपकरण अटैचमेंट' : 'Available Field Implements & Attachments'}</span>
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  {language === 'hi' ? 'ट्रैक्टर के साथ आवश्यक उपकरण जोड़ें (2 या अधिक पर 15% छूट):' : 'Add compatible implements to your tractor hire (15% combo discount on 2+):'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {availableImplements.map((impl) => {
                  const isSelected = selectedImplements.includes(impl.id);
                  const Icon = impl.icon;
                  return (
                    <div
                      key={impl.id}
                      onClick={() => toggleImplement(impl.id)}
                      className={`p-3.5 rounded-lg border transition cursor-pointer flex items-start justify-between gap-3 ${
                        isSelected 
                          ? 'border-emerald-800 bg-emerald-50/70 ring-1 ring-emerald-800' 
                          : 'border-stone-200 hover:border-stone-300 bg-stone-50'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <div className={`p-2 rounded-md ${isSelected ? 'bg-emerald-800 text-white' : 'bg-white text-stone-600 border border-stone-200'}`}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-bold text-stone-900 text-xs">{impl.name}</p>
                          <p className="text-[11px] text-stone-500 mt-0.5">{impl.desc}</p>
                          <p className="text-xs font-bold text-emerald-800 mt-1">+{currency}{impl.price} {t('perDay')}</p>
                        </div>
                      </div>
                      <div className={`h-4 w-4 rounded flex items-center justify-center border shrink-0 mt-0.5 ${
                        isSelected ? 'bg-emerald-800 border-emerald-800 text-white' : 'border-stone-300 bg-white'
                      }`}>
                        {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Driver Option */}
              <div className="p-3.5 rounded-lg border border-stone-200 bg-stone-50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                    <UserCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-900 text-xs">{t('needDriver')}</h4>
                    <p className="text-[11px] text-stone-500">{t('driverDesc')}</p>
                    <span className="text-xs font-bold text-emerald-800 block mt-0.5">
                      +{currency}500 / day
                    </span>
                  </div>
                </div>

                <input 
                  type="checkbox" 
                  checked={includeDriver} 
                  onChange={e => setIncludeDriver(e.target.checked)} 
                  className="h-5 w-5 rounded border-stone-300 text-emerald-800 focus:ring-emerald-600 cursor-pointer"
                />
              </div>
            </div>

            {/* Safety & Rental Guidelines */}
            <div className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6 shadow-xs space-y-3">
              <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-800" />
                <span>{language === 'hi' ? 'सुरक्षा व किराया दिशानिर्देश' : 'Rental Guidelines & Field Safety'}</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                {safetyGuidelines.map((guide, idx) => (
                  <div key={idx} className="rounded-lg border border-stone-200 bg-stone-50 p-3">
                    <span className="text-xs font-bold text-stone-800 block">{guide.title}</span>
                    <p className="text-[11px] text-stone-600 mt-1 leading-relaxed">{guide.desc}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Right Column (4 Cols): Sticky Booking Box & Pricing Breakdown */}
          <div className="lg:col-span-4 bg-white rounded-xl p-5 sm:p-6 border border-stone-300 shadow-sm sticky top-20 space-y-5">
            <div className="flex items-baseline justify-between border-b border-stone-200 pb-3">
              <div>
                <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
                  Daily Rental Rate
                </span>
                <div className="text-2xl font-black text-stone-900">
                  {currency}{dailyRate.toLocaleString('en-IN')}
                  <span className="text-xs font-normal text-stone-500"> / day</span>
                </div>
              </div>
              <span className="rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-xs font-bold text-emerald-800">
                Verified
              </span>
            </div>

            <form onSubmit={onOpenCheckout} className="space-y-4">
              {/* Pickup Date */}
              <div>
                <label htmlFor="details-pickup-date" className="block text-xs font-bold text-stone-700 mb-1">
                  {language === 'hi' ? 'किराया शुरू तारीख' : 'Rental Start Date'}
                </label>
                <div className="relative">
                  <Calendar className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
                  <input 
                    id="details-pickup-date"
                    type="date" 
                    value={pickupDate} 
                    onChange={(e) => setPickupDate(e.target.value)} 
                    min={new Date().toISOString().split('T')[0]} 
                    className="w-full rounded-lg border border-stone-300 bg-stone-50 py-2 pl-9 pr-3 text-xs text-stone-800 focus:border-emerald-600 focus:bg-white outline-none"
                    required 
                  />
                </div>
              </div>

              {/* Return Date */}
              <div>
                <label htmlFor="details-return-date" className="block text-xs font-bold text-stone-700 mb-1">
                  {language === 'hi' ? 'किराया समाप्ति तारीख' : 'Rental Return Date'}
                </label>
                <div className="relative">
                  <Clock className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
                  <input 
                    id="details-return-date"
                    type="date" 
                    value={returnDate} 
                    onChange={(e) => setReturnDate(e.target.value)} 
                    min={pickupDate || new Date().toISOString().split('T')[0]} 
                    className="w-full rounded-lg border border-stone-300 bg-stone-50 py-2 pl-9 pr-3 text-xs text-stone-800 focus:border-emerald-600 focus:bg-white outline-none"
                    required 
                  />
                </div>
              </div>

              {/* Pricing Breakdown */}
              <div className="rounded-lg border border-stone-200 bg-stone-50 p-3.5 space-y-2 text-xs">
                <div className="flex justify-between text-stone-600">
                  <span>Base Tractor ({currency}{dailyRate} × {days} d)</span>
                  <span className="font-semibold text-stone-900">{currency}{baseTractorCost.toLocaleString('en-IN')}</span>
                </div>

                {includeDriver && (
                  <div className="flex justify-between text-stone-600">
                    <span>Driver Assistance</span>
                    <span className="font-semibold text-stone-900">+{currency}{driverCost.toLocaleString('en-IN')}</span>
                  </div>
                )}

                {selectedImplements.length > 0 && (
                  <div className="flex justify-between text-stone-600">
                    <span>Implements ({selectedImplements.length} items)</span>
                    <span className="font-semibold text-stone-900">+{currency}{rawImplementsCost.toLocaleString('en-IN')}</span>
                  </div>
                )}

                {comboDiscountAmount > 0 && (
                  <div className="flex justify-between text-emerald-800 font-semibold">
                    <span>Combo Discount (-15%)</span>
                    <span>-{currency}{comboDiscountAmount.toLocaleString('en-IN')}</span>
                  </div>
                )}

                {insuranceIncluded && (
                  <div className="flex justify-between text-stone-600">
                    <span>Field Protection Cover</span>
                    <span className="font-semibold text-emerald-800">+{currency}{insuranceCost}</span>
                  </div>
                )}

                <div className="border-t border-stone-200 pt-2 flex justify-between font-bold text-sm text-stone-900">
                  <span>Total Rental:</span>
                  <span className="text-emerald-800 font-black text-lg">{currency}{grandTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Booking Action */}
              <button 
                type="submit"
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-emerald-800 py-2.5 px-4 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-emerald-900"
              >
                <span>{language === 'hi' ? 'आरक्षण जारी रखें' : 'Proceed to Book'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              {/* Direct Support Contact */}
              <div className="rounded-lg border border-stone-200 bg-stone-50 p-2.5 text-center">
                <span className="text-[11px] font-semibold text-stone-600 block">
                  {language === 'hi' ? 'कोई प्रश्न है? टोल-फ्री किसान कॉल: 1800-889-FARM' : 'Questions? Call Toll-Free Helpline: 1800-889-FARM'}
                </span>
              </div>
            </form>
          </div>

        </div>

        {/* Payment Modal */}
        <PaymentModal
          isOpen={isPaymentOpen}
          onClose={() => setIsPaymentOpen(false)}
          onPaymentSuccess={handlePaymentSuccess}
          bookingDetails={{
            tractor,
            days,
            totalAmount: grandTotal,
            pickupDate,
            returnDate,
            includeDriver,
            selectedImplements,
            billingModel,
            acreageCount,
            engineHours,
            insuranceIncluded,
            insuranceAmount: insuranceCost
          }}
        />

      </div>
    </div>
  ) : <Loader />;
};

export default TractorDetails;
