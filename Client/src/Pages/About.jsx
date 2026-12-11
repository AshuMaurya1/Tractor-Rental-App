import { Link } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { ShieldCheck, Tractor, Users, ArrowRight } from "lucide-react";

const About = () => {
  const { language = "en" } = useAppContext();

  return (
    <div className="min-h-screen bg-[#F8F7F2] py-12 text-[#26332B]">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="rounded-lg border border-[#DCE2DC] bg-white p-6 sm:p-10">
          <span className="text-xs font-bold uppercase tracking-wider text-[#245B36]">
            {language === "hi" ? "हमारे बारे में" : "About KrishiRent"}
          </span>
          <h1 className="mt-2 text-2xl sm:text-4xl font-bold tracking-tight text-[#26332B]">
            {language === "hi"
              ? "भारतीय किसानों के लिए सरल और पारदर्शी कृषि मशीनरी किराया मंच"
              : "Connecting farmers with local agricultural equipment owners."}
          </h1>
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#26332B]/80">
            {language === "hi"
              ? "KrishiRent का उद्देश्य किसानों को बुवाई, जुताई, सिंचाई और कटाई के समय नज़दीकी क्षेत्रों से सही ट्रैक्टर और कृषि उपकरण उचित व स्पष्ट दरों पर उपलब्ध कराना है, ताकि छोटे और मध्यम किसानों को महंगी मशीनें खरीदने के लिए बड़ा कर्ज न लेना पड़े।"
              : "KrishiRent helps farmers find and book tractors, harvesters, rotavators, seed drills, and irrigation equipment from verified local owners at transparent rates—eliminating middlemen and making timely mechanization accessible for every farm size."}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-lg border border-[#DCE2DC] bg-white p-6">
            <Tractor className="h-6 w-6 text-[#245B36]" />
            <h2 className="mt-3 text-base font-bold">
              {language === "hi" ? "स्थानीय उपकरण नेटवर्क" : "Local Equipment Network"}
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-[#26332B]/75 leading-relaxed">
              {language === "hi"
                ? "राज्य, जिला, ब्लॉक और ग्राम स्तर पर उपकरण खोजें ताकि परिवहन समय और खर्च कम हो।"
                : "Discover machinery by state, district, block, and village to reduce transit delays and fuel costs."}
            </p>
          </div>

          <div className="rounded-lg border border-[#DCE2DC] bg-white p-6">
            <ShieldCheck className="h-6 w-6 text-[#245B36]" />
            <h2 className="mt-3 text-base font-bold">
              {language === "hi" ? "सत्यापित पहचान व गुणवत्ता" : "Verified Owners & Listings"}
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-[#26332B]/75 leading-relaxed">
              {language === "hi"
                ? "हर उपकरण सूची और मालिक KYC की समीक्षा एडमिन टीम द्वारा की जाती है।"
                : "Every equipment listing and owner KYC submission goes through administrative verification before going live."}
            </p>
          </div>

          <div className="rounded-lg border border-[#DCE2DC] bg-white p-6">
            <Users className="h-6 w-6 text-[#245B36]" />
            <h2 className="mt-3 text-base font-bold">
              {language === "hi" ? "किसान और मालिक दोनों का लाभ" : "Built for Farmers & Owners"}
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-[#26332B]/75 leading-relaxed">
              {language === "hi"
                ? "किसानों को समय पर मशीन मिलती है और मालिकों को अपने खाली उपकरणों से अतिरिक्त आय प्राप्त होती है।"
                : "Farmers get timely field support while equipment owners earn reliable income during idle weeks."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/tractor"
            className="inline-flex items-center gap-2 rounded-lg bg-[#245B36] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1B4629]"
          >
            <span>{language === "hi" ? "उपकरण खोजें" : "Explore Equipment"}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/help"
            className="inline-flex items-center gap-2 rounded-lg border border-[#DCE2DC] bg-white px-5 py-2.5 text-sm font-semibold text-[#26332B] hover:border-[#245B36]"
          >
            <span>{language === "hi" ? "सहायता केंद्र" : "Visit Help & Support"}</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default About;
