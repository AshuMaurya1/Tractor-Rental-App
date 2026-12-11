import { assets } from "../assets/assets";
import { Link } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { ArrowRight, CheckCircle2 } from "lucide-react";

const Banner = () => {
  const { user, isOwner, language = "en" } = useAppContext();
  const role = String(user?.role || "").toLowerCase();
  const targetLink = user && (isOwner || role === "owner") ? "/owner/add-tractor" : "/signup?role=owner";

  const ownerBenefits = [
    {
      title: language === "hi" ? "खाली समय में अतिरिक्त आय" : "Earn from idle machinery",
      desc:
        language === "hi"
          ? "जब आपका ट्रैक्टर या उपकरण खेत में खाली हो, तब आसपास के किसानों को किराए पर दें।"
          : "Rent out tractors and implements between your own crop cycles to farmers in your district.",
    },
    {
      title: language === "hi" ? "बुकिंग व तारीख पर पूरा नियंत्रण" : "Full control over dates & rates",
      desc:
        language === "hi"
          ? "प्रति घंटा, प्रति दिन या प्रति एकड़ दर स्वयं तय करें और बुकिंग अनुरोध स्वीकार या अस्वीकार करें।"
          : "Set your own hourly, daily, or per-acre rates and approve only the booking requests that fit your schedule.",
    },
    {
      title: language === "hi" ? "सीधा भुगतान व रिकॉर्ड" : "Clear invoices & earnings tracking",
      desc:
        language === "hi"
          ? "हर बुकिंग का पूरा हिसाब, भुगतान स्थिति और डिजिटल रसीद एक डैशबोर्ड में देखें।"
          : "Track completed jobs, rental payouts, and maintenance logs cleanly in one owner workspace.",
    },
  ];

  return (
    <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="rounded-lg border border-[#DCE2DC] bg-white p-6 sm:p-8 shadow-xs">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#245B36]">
                {language === "hi" ? "उपकरण मालिकों के लिए लाभ" : "Benefits for Equipment Owners"}
              </span>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#26332B]">
                {language === "hi"
                  ? "अपने ट्रैक्टर और कृषि उपकरण से नियमित आय कमाएं"
                  : "Put your tractors and farm equipment to work"}
              </h2>
            </div>

            <div className="space-y-3">
              {ownerBenefits.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#245B36] mt-0.5 shrink-0" />
                  <div>
                    <h3 className="text-sm font-semibold text-[#26332B]">{item.title}</h3>
                    <p className="text-xs text-[#26332B]/70 mt-0.5 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-1">
              <Link
                to={targetLink}
                className="inline-flex items-center gap-2 rounded-lg bg-[#245B36] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1B4629]"
              >
                <span>{language === "hi" ? "अपना उपकरण लिस्ट करें" : "List Your Equipment"}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-lg border border-[#DCE2DC] bg-[#F8F7F2]">
              <img
                src={assets.Banner1 || assets.download4}
                alt={language === "hi" ? "कृषि उपकरण मालिक फ्लीट" : "Agricultural equipment owner"}
                className="h-60 w-full object-cover sm:h-72"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Banner;
