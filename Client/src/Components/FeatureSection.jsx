import CarCards from "./CarCards";
import { Link } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { ArrowRight, Tractor } from "lucide-react";

const FeatureSection = () => {
  const { tractors, tractorsLoading, language = "en", t } = useAppContext();

  const listToDisplay = (tractors || []).filter(
    (tractor) => tractor.status === "approved" || !tractor.status
  );

  return (
    <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-[#DCE2DC] pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#245B36]">
            {language === "hi" ? "प्रमुख व नज़दीकी उपकरण" : "Nearby & Featured Equipment"}
          </span>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#26332B] sm:text-3xl">
            {t("featuredTitle")}
          </h2>
          <p className="mt-1 max-w-2xl text-xs sm:text-sm text-[#26332B]/70">
            {t("featuredSubtitle")}
          </p>
        </div>

        <Link
          to="/tractor"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-[#DCE2DC] bg-white px-4 py-2 text-xs font-semibold text-[#26332B] transition hover:border-[#245B36] hover:text-[#245B36] sm:self-auto"
        >
          <span>{t("viewAllEquipment")}</span>
          <ArrowRight className="h-3.5 w-3.5 text-[#245B36]" />
        </Link>
      </div>

      {tractorsLoading ? (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="animate-pulse rounded-lg border border-[#DCE2DC] bg-white p-4">
              <div className="h-44 rounded-md bg-stone-200" />
              <div className="mt-4 h-4 w-3/4 rounded bg-stone-200" />
              <div className="mt-2 h-3 w-1/2 rounded bg-stone-200" />
            </div>
          ))}
        </div>
      ) : listToDisplay.length === 0 ? (
        <div className="mt-6 rounded-lg border border-[#DCE2DC] bg-white p-8 text-center">
          <Tractor className="mx-auto h-9 w-9 text-[#26332B]/35" />
          <h3 className="mt-2 text-sm font-bold text-[#26332B]">
            {language === "hi" ? "वर्तमान में कोई स्वीकृत उपकरण उपलब्ध नहीं है" : "No approved equipment listed yet"}
          </h3>
          <p className="mt-1 text-xs text-[#26332B]/65">
            {language === "hi"
              ? "यदि आप उपकरण मालिक हैं, तो अपना पहला ट्रैक्टर या यंत्र जोड़ें।"
              : "If you own agricultural equipment, list your machinery to start receiving bookings."}
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {listToDisplay.slice(0, 6).map((tractor) => (
            <CarCards key={tractor._id || tractor.id} tractor={tractor} />
          ))}
        </div>
      )}
    </section>
  );
};

export default FeatureSection;
