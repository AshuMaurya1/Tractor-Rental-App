import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import Hero from "../Components/Hero";
import FeatureSection from "../Components/FeatureSection";
import Banner from "../Components/Banner";
import { EQUIPMENT_CATEGORIES, CATEGORY_LABELS_HI, FARMING_ACTIVITIES } from "../constants/equipment";
import { cityList } from "../assets/assets";
import {
  Tractor,
  Wheat,
  Layers,
  Wrench,
  Sprout,
  Droplets,
  Truck,
  ShieldCheck,
  CheckCircle2,
  Search,
  MapPin,
  Calendar,
  ArrowRight,
  ChevronDown,
  Package,
  Scissors,
  Cog,
} from "lucide-react";

const CATEGORY_ICONS = {
  Tractors: Tractor,
  Harvesters: Wheat,
  Rotavators: Layers,
  Cultivators: Wrench,
  "Seed Drills": Sprout,
  Ploughs: Cog,
  Threshers: Package,
  Sprayers: Droplets,
  Balers: Scissors,
  Trailers: Truck,
  "Irrigation Equipment": Droplets,
  "Other Farm Equipment": Wrench,
};

const Home = () => {
  const { language = "en", pickupDate, setPickupDate, returnDate, setReturnDate, t } = useAppContext();
  const navigate = useNavigate();

  const [searchLocation, setSearchLocation] = useState("");
  const [searchCategory, setSearchCategory] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchKeyword.trim()) params.set("search", searchKeyword.trim());
    if (searchLocation.trim()) params.set("pickupLocation", searchLocation.trim());
    if (searchCategory) params.set("category", searchCategory);
    if (pickupDate) params.set("pickupDate", pickupDate);
    if (returnDate) params.set("returnDate", returnDate);
    navigate(`/tractor?${params.toString()}`);
  };

  const steps = [
    {
      number: "01",
      title: language === "hi" ? "उपकरण और तारीख खोजें" : "Search equipment & dates",
      description:
        language === "hi"
          ? "अपने राज्य, जिले और खेती के काम के अनुसार ट्रैक्टर या कृषि यंत्र खोजें और खाली तारीखें देखें।"
          : "Filter tractors and implements by district, horsepower, farming activity, and availability dates.",
    },
    {
      number: "02",
      title: language === "hi" ? "किराया विकल्प और कुल राशि देखें" : "Choose options & review price",
      description:
        language === "hi"
          ? "प्रति घंटा, प्रति दिन या प्रति एकड़ दर, ड्राइवर व डिलीवरी विकल्प चुनकर पूरा मूल्य विवरण देखें।"
          : "Pick hourly, daily, or per-acre billing along with driver or delivery preferences before confirming.",
    },
    {
      number: "03",
      title: language === "hi" ? "बुकिंग अनुरोध और खेत पर काम" : "Confirm booking & start field work",
      description:
        language === "hi"
          ? "मालिक से बुकिंग स्वीकृति मिलते ही समय पर उपकरण प्राप्त करें और काम पूरा होने के बाद इनवॉइस डाउनलोड करें।"
          : "Receive owner confirmation, inspect the machinery before work begins, and download your invoice anytime.",
    },
  ];

  const farmerBenefits = [
    {
      title: language === "hi" ? "बड़ा पूंजी निवेश नहीं" : "No heavy machinery loans",
      desc:
        language === "hi"
          ? "केवल जुताई, बुवाई या कटाई के दिनों का किराया दें—नया ट्रैक्टर खरीदने या रखरखाव का खर्च बचाएं।"
          : "Pay only for the days or hours you actually need machinery instead of taking loans for year-round ownership.",
    },
    {
      title: language === "hi" ? "सही काम के लिए सही मशीन" : "Right machine for every crop stage",
      desc:
        language === "hi"
          ? "रोटावेटर, सीड ड्रिल, स्प्रेयर, थ्रेशर और भारी ट्रैक्टर एक ही जगह से किराए पर पाएं।"
          : "Access specialized implements like rotavators, seed drills, sprayers, and harvesters when your field needs them.",
    },
    {
      title: language === "hi" ? "पारदर्शी किराया और चालान" : "Transparent rates & invoices",
      desc:
        language === "hi"
          ? "बुकिंग से पहले ही किराया, ड्राइवर शुल्क और डिलीवरी खर्च स्पष्ट दिखते हैं।"
          : "See exact rental, driver, delivery, and fee breakdowns upfront with downloadable booking invoices.",
    },
  ];

  const trustPoints = [
    {
      title: language === "hi" ? "सत्यापित मालिक (KYC)" : "Verified owner KYC",
      desc:
        language === "hi"
          ? "मालिक की पहचान और पंजीकरण दस्तावेज़ एडमिन द्वारा जांचे जाते हैं और निजी रूप से सुरक्षित रखे जाते हैं।"
          : "Owner identity and equipment documents are reviewed by administrators and kept strictly private.",
    },
    {
      title: language === "hi" ? "पूर्व और पश्चात निरीक्षण" : "Pre- & post-rental checks",
      desc:
        language === "hi"
          ? "काम शुरू होने से पहले और बाद में मशीन की स्थिति की जांच करने की स्पष्ट प्रक्रिया।"
          : "Clear condition checks at handover and return protect both the renting farmer and the equipment owner.",
    },
    {
      title: language === "hi" ? "वास्तविक किसान समीक्षाएं" : "Genuine completed-rental reviews",
      desc:
        language === "hi"
          ? "केवल वे किसान रेटिंग दे सकते हैं जिन्होंने वास्तव में बुकिंग पूरी की हो।"
          : "Ratings and reviews can only be submitted by farmers after a completed booking.",
    },
    {
      title: language === "hi" ? "खेत SOS व सहायता" : "Breakdown & dispute support",
      desc:
        language === "hi"
          ? "खेत में खराबी या किसी समस्या की स्थिति में तुरंत सहायता टिकट और स्पष्ट रद्दीकरण नियम।"
          : "Dedicated breakdown reporting, transparent cancellation refunds, and admin dispute resolution.",
    },
  ];

  const faqs = [
    {
      q: language === "hi" ? "बुकिंग कैसे होती है और कब कन्फर्म मानी जाती है?" : "How do bookings and owner approvals work?",
      a:
        language === "hi"
          ? "तारीखें और विकल्प चुनने के बाद आपका बुकिंग अनुरोध उपकरण मालिक को भेजा जाता है। मालिक की स्वीकृति और भुगतान (या निर्धारित मोड) के बाद बुकिंग कन्फर्म हो जाती है।"
          : "After you choose dates and options, your booking request is sent to the equipment owner. Once the owner confirms availability (and payment is verified when paying online), your reservation is confirmed.",
    },
    {
      q: language === "hi" ? "क्या ड्राइवर और खेत तक डिलीवरी मिल सकती है?" : "Can I request a driver or doorstep field delivery?",
      a:
        language === "hi"
          ? "हाँ। उपकरण विवरण पेज पर आप देख सकते हैं कि मालिक ड्राइवर या डिलीवरी सुविधा देता है या नहीं, और बुकिंग के समय उन्हें जोड़ सकते हैं।"
          : "Yes. On the equipment details page, you can select an experienced operator/driver and choose between self-pickup or owner delivery if offered for that listing.",
    },
    {
      q: language === "hi" ? "यदि बुकिंग रद्द करनी पड़े तो रिफंड नियम क्या हैं?" : "What is the cancellation and refund policy?",
      a:
        language === "hi"
          ? "किराया शुरू होने से 7 दिन या अधिक पहले रद्द करने पर 80% रिफंड, 2–6 दिन पहले 80% / 50% (नियम के अनुसार) और 24 घंटे पहले 50% रिफंड लागू होता है।"
          : "Cancellations made well in advance qualify for automatic partial/full refunds calculated clearly before you confirm cancellation, and tracked in your Farmer Dashboard.",
    },
    {
      q: language === "hi" ? "मैं अपना ट्रैक्टर या कृषि उपकरण कैसे लिस्ट कर सकता हूँ?" : "How can an equipment owner list their machinery?",
      a:
        language === "hi"
          ? "'उपकरण मालिक' के रूप में खाता बनाएं, मालिक डैशबोर्ड से 'उपकरण जोड़ें' फॉर्म भरें और अपनी KYC जांच पूरी करें। एडमिन सत्यापन के बाद आपका उपकरण किसानों को दिखने लगेगा।"
          : "Register as an Equipment Owner, complete the Add Equipment form with clear photos and rates, and submit KYC verification. Once approved by an admin, farmers can find and book your equipment.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F7F2] text-[#26332B]">
      {/* 2. Hero Section */}
      <Hero />

      {/* 3. Equipment Search Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-5 relative z-10">
        <form
          onSubmit={handleQuickSearch}
          className="rounded-lg border border-[#DCE2DC] bg-white p-4 sm:p-5 shadow-sm"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 items-end">
            <div>
              <label htmlFor="home-search-keyword" className="mb-1 block text-xs font-semibold text-[#26332B]">
                {language === "hi" ? "उपकरण या ब्रांड" : "Equipment or Brand"}
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#26332B]/45" />
                <input
                  id="home-search-keyword"
                  type="text"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  placeholder={language === "hi" ? "महिंद्रा, रोटावेटर..." : "Mahindra, Rotavator..."}
                  className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] py-2.5 pl-9 pr-3 text-xs font-medium text-[#26332B] outline-none focus:border-[#245B36] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label htmlFor="home-search-location" className="mb-1 block text-xs font-semibold text-[#26332B]">
                {t("selectLocation")}
              </label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#26332B]/45" />
                <select
                  id="home-search-location"
                  value={searchLocation}
                  onChange={(e) => setSearchLocation(e.target.value)}
                  className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] py-2.5 pl-9 pr-3 text-xs font-medium text-[#26332B] outline-none focus:border-[#245B36] focus:bg-white"
                >
                  <option value="">{t("allLocations")}</option>
                  {cityList.map((city) => (
                    <option key={city.name} value={city.name}>
                      {city.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="home-search-category" className="mb-1 block text-xs font-semibold text-[#26332B]">
                {t("selectCategory")}
              </label>
              <select
                id="home-search-category"
                value={searchCategory}
                onChange={(e) => setSearchCategory(e.target.value)}
                className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-2.5 text-xs font-medium text-[#26332B] outline-none focus:border-[#245B36] focus:bg-white"
              >
                <option value="">{t("allCategories")}</option>
                {EQUIPMENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {language === "hi" ? CATEGORY_LABELS_HI[cat] || cat : cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="home-start-date" className="mb-1 block text-xs font-semibold text-[#26332B]">
                  {t("pickupDate")}
                </label>
                <div className="relative">
                  <Calendar className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#26332B]/45 hidden sm:block" />
                  <input
                    id="home-start-date"
                    type="date"
                    value={pickupDate}
                    min={new Date().toISOString().split("T")[0]}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] py-2.5 px-2.5 sm:pl-8 text-xs font-medium text-[#26332B] outline-none focus:border-[#245B36] focus:bg-white"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="home-end-date" className="mb-1 block text-xs font-semibold text-[#26332B]">
                  {t("returnDate")}
                </label>
                <input
                  id="home-end-date"
                  type="date"
                  value={returnDate}
                  min={pickupDate || new Date().toISOString().split("T")[0]}
                  onChange={(e) => setReturnDate(e.target.value)}
                  className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] py-2.5 px-2.5 text-xs font-medium text-[#26332B] outline-none focus:border-[#245B36] focus:bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#245B36] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1B4629] cursor-pointer"
            >
              <Search className="h-4 w-4" />
              <span>{t("searchEquipment")}</span>
            </button>
          </div>
        </form>
      </section>

      {/* 4. Equipment Categories (12 Practical Categories) */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between border-b border-[#DCE2DC] pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#245B36]">
              {language === "hi" ? "उपकरण श्रेणियां" : "Equipment Categories"}
            </span>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#26332B] sm:text-3xl">
              {language === "hi" ? "कृषि उपकरण के अनुसार खोजें" : "Browse by Equipment Category"}
            </h2>
          </div>

          <Link
            to="/tractor"
            className="mt-2 sm:mt-0 inline-flex items-center gap-1.5 text-xs font-semibold text-[#245B36] hover:underline"
          >
            <span>{t("viewAllEquipment")}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {EQUIPMENT_CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICONS[category] || Tractor;
            return (
              <Link
                key={category}
                to={`/tractor?category=${encodeURIComponent(category)}`}
                className="group flex flex-col items-start rounded-lg border border-[#DCE2DC] bg-white p-4 transition hover:border-[#245B36] hover:bg-[#E8F1E5]/35"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#E8F1E5] text-[#245B36] transition group-hover:bg-[#245B36] group-hover:text-white">
                  <Icon className="h-4 w-4" />
                </div>
                <span className="mt-3 text-xs sm:text-sm font-semibold text-[#26332B] leading-snug">
                  {language === "hi" ? CATEGORY_LABELS_HI[category] || category : category}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 5. Nearby or Featured Equipment */}
      <FeatureSection />

      {/* 6. Browse by Farming Activity */}
      <section className="py-12 bg-white border-y border-[#DCE2DC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#245B36]">
              {language === "hi" ? "खेती के काम के अनुसार" : "Browse by Farming Activity"}
            </span>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#26332B] sm:text-3xl">
              {language === "hi" ? "आपको खेत में कौन सा काम करना है?" : "What work do you need done on your farm?"}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#26332B]/70">
              {language === "hi"
                ? "अपनी खेती की गतिविधि चुनें और उससे जुड़े सभी उपयुक्त उपकरण तुरंत देखें।"
                : "Select a farming task to discover compatible tractors and implements."}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FARMING_ACTIVITIES.map((activity) => (
              <Link
                key={activity.id}
                to={`/tractor?activity=${encodeURIComponent(activity.id)}`}
                className="group rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] p-5 transition hover:border-[#245B36] hover:bg-white"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-[#26332B] group-hover:text-[#245B36]">
                    {language === "hi" ? activity.nameHi : activity.nameEn}
                  </h3>
                  <ArrowRight className="h-4 w-4 text-[#245B36] opacity-70 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
                </div>
                <p className="mt-1.5 text-xs text-[#26332B]/70 leading-relaxed">
                  {language === "hi" ? activity.descHi : activity.descEn}
                </p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {activity.categories.slice(0, 3).map((cat) => (
                    <span
                      key={cat}
                      className="rounded bg-[#E8F1E5] px-2 py-0.5 text-[11px] font-medium text-[#245B36]"
                    >
                      {language === "hi" ? CATEGORY_LABELS_HI[cat] || cat : cat}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. How Renting Works */}
      <section id="how-it-works" className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-wider text-[#245B36]">
            {language === "hi" ? "सरल किराया प्रक्रिया" : "How Renting Works"}
          </span>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#26332B] sm:text-3xl">
            {language === "hi" ? "कुछ आसान चरणों में ट्रैक्टर बुक करें" : "Book a tractor in a few simple steps"}
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {steps.map((step) => (
            <div key={step.number} className="rounded-lg border border-[#DCE2DC] bg-white p-6">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#E8F1E5] text-sm font-bold text-[#245B36]">
                {step.number}
              </span>
              <h3 className="mt-4 text-base font-bold text-[#26332B]">{step.title}</h3>
              <p className="mt-2 text-xs sm:text-sm text-[#26332B]/75 leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 8. Benefits for Farmers */}
      <section id="benefits" className="py-12 bg-white border-y border-[#DCE2DC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#245B36]">
              {language === "hi" ? "किसानों के लिए लाभ" : "Benefits for Farmers"}
            </span>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#26332B] sm:text-3xl">
              {language === "hi" ? "जरूरत के समय उपकरण किराए पर क्यों लें?" : "Why rent equipment when you need it?"}
            </h2>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            {farmerBenefits.map((item, idx) => (
              <div key={idx} className="rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] p-5">
                <CheckCircle2 className="h-5 w-5 text-[#245B36]" />
                <h3 className="mt-3 text-base font-bold text-[#26332B]">{item.title}</h3>
                <p className="mt-1.5 text-xs sm:text-sm text-[#26332B]/75 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Benefits for Equipment Owners */}
      <Banner />

      {/* 10. Trust and Safety */}
      <section id="trust-safety" className="py-12 bg-white border-y border-[#DCE2DC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#245B36]">
              {language === "hi" ? "भरोसा व सुरक्षा" : "Trust & Safety"}
            </span>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#26332B] sm:text-3xl">
              {language === "hi" ? "किसानों और मालिकों दोनों की सुरक्षा के लिए मानक" : "Built for safe, reliable rentals"}
            </h2>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {trustPoints.map((pt, idx) => (
              <div key={idx} className="rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] p-5">
                <ShieldCheck className="h-5 w-5 text-[#245B36]" />
                <h3 className="mt-3 text-sm font-bold text-[#26332B]">{pt.title}</h3>
                <p className="mt-1.5 text-xs text-[#26332B]/75 leading-relaxed">{pt.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Frequently Asked Questions */}
      <section id="faq" className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-[#245B36]">
            {language === "hi" ? "अक्सर पूछे जाने वाले प्रश्न" : "Frequently Asked Questions"}
          </span>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#26332B] sm:text-3xl">
            {language === "hi" ? "किराए से जुड़े सामान्य सवाल" : "Common questions about renting"}
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={idx} className="rounded-lg border border-[#DCE2DC] bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[#26332B] hover:bg-[#F8F7F2]/60"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#245B36] transition-transform ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[#DCE2DC] px-5 py-3.5 text-xs sm:text-sm text-[#26332B]/80 leading-relaxed bg-[#F8F7F2]/40">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Home;
