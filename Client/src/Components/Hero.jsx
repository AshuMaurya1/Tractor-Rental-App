import { Link } from "react-router-dom";
import { assets } from "../assets/assets";
import { useAppContext } from "../context/AppContext";
import { ArrowRight, Check, PlusCircle, Search } from "lucide-react";

const Hero = () => {
  const { user, isOwner, language = "en", t } = useAppContext();
  const role = String(user?.role || "").toLowerCase();
  const listEquipmentTo =
    user && (isOwner || role === "owner")
      ? "/owner/add-tractor"
      : user
      ? "/owner/add-tractor"
      : "/signup?role=owner";

  return (
    <section className="border-b border-[#DCE2DC] bg-[#F8F7F2] py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left: Clean Value Proposition & Actions */}
          <div className="lg:col-span-7 space-y-5">
            <h1 className="text-3xl font-extrabold tracking-tight text-[#26332B] sm:text-4xl lg:text-[42px] lg:leading-[1.15]">
              {t("heroHeading")}
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#26332B]/80 sm:text-lg">
              {t("heroDescription")}
            </p>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#26332B]/80">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-[#245B36]" />
                <span>{language === "hi" ? "स्थानीय सत्यापित मालिक" : "Verified local owners"}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-[#245B36]" />
                <span>{language === "hi" ? "स्पष्ट दैनिक व प्रति घंटा दरें" : "Clear hourly, daily & per-acre pricing"}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-[#245B36]" />
                <span>{language === "hi" ? "सरल ऑनलाइन बुकिंग" : "Direct booking request"}</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/tractor"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#245B36] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1B4629]"
              >
                <Search className="h-4 w-4" />
                <span>{t("findEquipment")}</span>
              </Link>

              <Link
                to={listEquipmentTo}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#245B36] bg-white px-5 py-3 text-sm font-semibold text-[#245B36] transition hover:bg-[#E8F1E5]"
              >
                <PlusCircle className="h-4 w-4" />
                <span>{t("listYourEquipment")}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Right: Realistic Agricultural Photograph */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-lg border border-[#DCE2DC] bg-white p-2 shadow-xs">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-md bg-[#E8F1E5]">
                <img
                  src={assets.Ace || assets.Banner1 || assets.download2}
                  alt={language === "hi" ? "खेत के काम के लिए तैयार कृषि ट्रैक्टर" : "Agricultural tractor prepared for field work"}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex items-center justify-between px-2 pt-2.5 pb-1 text-xs text-[#26332B]/75">
                <span className="font-medium">
                  {language === "hi" ? "ट्रैक्टर, रोटावेटर, हार्वेस्टर और अन्य यंत्र" : "Tractors, harvesters, rotavators & farm implements"}
                </span>
                <span className="font-semibold text-[#245B36]">
                  {language === "hi" ? "सीधे मालिकों से" : "Direct from owners"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
