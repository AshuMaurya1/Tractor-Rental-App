import { useNavigate } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { assets } from "../assets/assets";
import { CATEGORY_LABELS_HI } from "../constants/equipment";
import {
  MapPin,
  CheckCircle,
  Clock,
  ArrowRight,
  Heart,
  ShieldCheck,
  Star,
  Scale,
} from "lucide-react";

const CarCards = ({ tractor, dateRangeSelected = false }) => {
  const {
    currency = "₹",
    language = "en",
    favourites = [],
    toggleFavourite,
    compareIds = [],
    toggleCompare,
    t,
  } = useAppContext();
  const navigate = useNavigate();

  if (!tractor) return null;

  const id = tractor._id || tractor.id;
  const price = tractor.rentalPrice ?? tractor.pricePerDay ?? 0;
  const categoryLabel =
    language === "hi"
      ? CATEGORY_LABELS_HI[tractor.category] || tractor.category || "कृषि उपकरण"
      : tractor.category || "Farm Equipment";
  const equipmentType = tractor.type || categoryLabel;
  const equipmentLocation =
    [tractor.villageName, tractor.blockName, tractor.districtName, tractor.stateName]
      .filter(Boolean)
      .join(", ") ||
    tractor.location ||
    (language === "hi" ? "स्थान विवरण उपलब्ध" : "Location available");

  const isAvailable = tractor.isAvailable !== false;
  const isOwnerVerified = tractor.owner?.kycStatus === "verified";
  const hasGenuineRating = Number(tractor.reviewCount || 0) > 0 && Number(tractor.averageRating || 0) > 0;
  const isSaved = favourites.includes(id);
  const isCompared = compareIds.includes(id);

  const handleCardClick = () => {
    navigate(`/tractor-details/${id}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div
      onClick={handleCardClick}
      className="group flex cursor-pointer flex-col justify-between overflow-hidden rounded-lg border border-[#DCE2DC] bg-white transition hover:border-[#245B36] hover:shadow-sm"
    >
      {/* Equipment Image */}
      <div className="relative h-48 w-full overflow-hidden bg-[#E8F1E5]">
        <img
          src={tractor.images?.[0] || tractor.image || assets.Ace}
          alt={`${tractor.brand || ""} ${tractor.model || ""}`}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = assets.Ace;
          }}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
          loading="lazy"
        />

        {/* Top-left Availability Status */}
        <div className="absolute left-2.5 top-2.5 flex flex-wrap items-center gap-1.5">
          {isAvailable ? (
            <span className="inline-flex items-center gap-1 rounded-md bg-[#245B36] px-2 py-0.5 text-[11px] font-semibold text-white">
              <CheckCircle className="h-3 w-3" />
              <span>
                {dateRangeSelected
                  ? language === "hi"
                    ? "तिथियों में उपलब्ध"
                    : "Available for dates"
                  : t("availableNow")}
              </span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-md bg-[#26332B] px-2 py-0.5 text-[11px] font-semibold text-white">
              <Clock className="h-3 w-3" />
              <span>{t("currentlyBooked")}</span>
            </span>
          )}
        </div>

        {/* Top-right Favourite & Compare Actions */}
        <div className="absolute right-2.5 top-2.5 flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleCompare?.(id);
            }}
            aria-label={isCompared ? "Remove from comparison" : "Add to comparison"}
            title={language === "hi" ? "तुलना करें" : "Compare equipment"}
            className={`flex h-8 w-8 items-center justify-center rounded-md border transition cursor-pointer ${
              isCompared
                ? "border-[#245B36] bg-[#245B36] text-white"
                : "border-[#DCE2DC] bg-white/95 text-[#26332B] hover:border-[#245B36]"
            }`}
          >
            <Scale className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleFavourite?.(id);
            }}
            aria-label={isSaved ? "Remove from favourites" : "Save to favourites"}
            title={language === "hi" ? "सहेजें" : "Save equipment"}
            className={`flex h-8 w-8 items-center justify-center rounded-md border transition cursor-pointer ${
              isSaved
                ? "border-rose-300 bg-rose-50 text-rose-600"
                : "border-[#DCE2DC] bg-white/95 text-[#26332B] hover:text-rose-600"
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${isSaved ? "fill-rose-600" : ""}`} />
          </button>
        </div>

        {/* Bottom-right Pricing Tag */}
        <div className="absolute bottom-2.5 right-2.5 rounded-md bg-[#26332B]/90 px-2.5 py-1 text-white">
          <span className="text-sm font-bold">
            {currency}
            {Number(price).toLocaleString("en-IN")}
          </span>
          <span className="text-[10px] text-stone-200">
            {" "}
            / {tractor.priceUnit || (language === "hi" ? "दिन" : "Day")}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base font-bold text-[#26332B] group-hover:text-[#245B36] line-clamp-1">
              {tractor.name || `${tractor.brand || ""} ${tractor.model || ""}`.trim()}
            </h3>

            {hasGenuineRating && (
              <span className="inline-flex shrink-0 items-center gap-0.5 rounded bg-[#E8F1E5] px-1.5 py-0.5 text-[11px] font-semibold text-[#245B36]">
                <Star className="h-3 w-3 fill-[#D6A63C] text-[#D6A63C]" />
                <span>{Number(tractor.averageRating).toFixed(1)}</span>
                <span className="text-[#26332B]/60">({tractor.reviewCount})</span>
              </span>
            )}
          </div>

          <p className="mt-0.5 text-xs font-medium text-[#26332B]/70 line-clamp-1">
            {tractor.brand} {tractor.model}
            {equipmentType ? ` · ${equipmentType}` : ""}
            {tractor.horsepower ? ` · ${tractor.horsepower} HP` : ""}
          </p>

          <div className="mt-2.5 flex items-start gap-1.5 text-xs text-[#26332B]/75">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#245B36]" />
            <span className="line-clamp-1">{equipmentLocation}</span>
          </div>

          {isOwnerVerified && (
            <div className="mt-2 inline-flex items-center gap-1 rounded bg-[#E8F1E5] px-2 py-0.5 text-[11px] font-semibold text-[#245B36]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{language === "hi" ? "सत्यापित मालिक" : "Verified Owner"}</span>
            </div>
          )}
        </div>

        {/* View Details Button */}
        <div className="mt-4 pt-3 border-t border-[#DCE2DC]">
          <button
            type="button"
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] py-2 text-xs font-semibold text-[#26332B] transition group-hover:border-[#245B36] group-hover:bg-[#245B36] group-hover:text-white cursor-pointer"
          >
            <span>{t("viewDetails")}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CarCards;
