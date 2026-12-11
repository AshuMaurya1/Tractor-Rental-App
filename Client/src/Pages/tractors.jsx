import { useCallback, useEffect, useState, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import CarCards from "../Components/CarCards";
import { useAppContext } from "../context/AppContext";
import {
  ArrowUpDown,
  Filter,
  RotateCcw,
  Search,
  Tractor,
  Scale,
  ChevronLeft,
  ChevronRight,
  Calendar,
} from "lucide-react";
import {
  EQUIPMENT_CATEGORIES,
  EQUIPMENT_TYPES,
  FARMING_ACTIVITIES,
  CATEGORY_LABELS_HI,
  matchesEquipmentCategory,
} from "../constants/equipment";
import { getLocations } from "../api/locationApi";
import SearchableSelect from "../Components/SearchableSelect";
import VoiceSearchButton from "../Components/VoiceSearchButton";

const HP_RANGES = [
  { labelEn: "All Horsepower", labelHi: "सभी अश्वशक्ति (HP)", value: "all" },
  { labelEn: "Under 35 HP (Mini / Orchard)", labelHi: "35 HP से कम", value: "under-35" },
  { labelEn: "35 - 50 HP (Multi-Crop)", labelHi: "35 - 50 HP", value: "35-50" },
  { labelEn: "50+ HP (Heavy Duty)", labelHi: "50+ HP (भारी कार्य)", value: "above-50" },
];

const SORT_OPTIONS = [
  { labelEn: "Newest Listed", labelHi: "नवीनतम उपकरण", value: "default" },
  { labelEn: "Price: Low to High", labelHi: "किराया: कम से अधिक", value: "price-asc" },
  { labelEn: "Price: High to Low", labelHi: "किराया: अधिक से कम", value: "price-desc" },
  { labelEn: "Horsepower: High to Low", labelHi: "अश्वशक्ति: अधिक से कम", value: "hp-desc" },
  { labelEn: "Top Rated", labelHi: "सर्वोच्च रेटिंग", value: "rating-desc" },
];

const BRANDS = [
  "all",
  "Mahindra",
  "Massey Ferguson",
  "Swaraj",
  "John Deere",
  "Sonalika",
  "ACE",
  "Eicher",
  "Kubota",
  "New Holland",
];

const ITEMS_PER_PAGE = 12;

const Tractors = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const pickupLocationParam = searchParams.get("pickupLocation") || "";
  const pickupDateParam = searchParams.get("pickupDate") || "";
  const returnDateParam = searchParams.get("returnDate") || "";
  const categoryParam = searchParams.get("category") || "";
  const activityParam = searchParams.get("activity") || "";
  const searchQueryParam = searchParams.get("search") || "";

  const { tractors, tractorsLoading, axios, language = "en", currency = "₹", compareIds = [] } =
    useAppContext();

  const [availableTractors, setAvailableTractors] = useState([]);
  const [loadingDates, setLoadingDates] = useState(false);

  const [input, setInput] = useState(searchQueryParam);
  const [debouncedQuery, setDebouncedQuery] = useState(searchQueryParam);
  const [selectedBrand, setSelectedBrand] = useState("all");
  const [hpRange, setHpRange] = useState("all");
  const [sortBy, setSortBy] = useState("default");
  const [startDate, setStartDate] = useState(pickupDateParam);
  const [endDate, setEndDate] = useState(returnDateParam);
  const [currentPage, setCurrentPage] = useState(1);

  const [filters, setFilters] = useState({
    category: categoryParam,
    type: "",
    activity: activityParam,
    locationQuery: pickupLocationParam,
    stateId: "",
    districtId: "",
    blockId: "",
    villageId: "",
    minPrice: "",
    maxPrice: "",
    verifiedOwner: false,
    driverAvailable: false,
    deliveryAvailable: false,
  });

  const [locationOptions, setLocationOptions] = useState({
    states: [],
    districts: [],
    blocks: [],
    villages: [],
  });
  const [locationLoading, setLocationLoading] = useState({
    states: false,
    districts: false,
    blocks: false,
    villages: false,
  });

  // Debounce keyword search to avoid excessive filtering/re-renders
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(input);
      setCurrentPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [input]);

  // Sync URL query params
  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      category: categoryParam || prev.category,
      activity: activityParam || prev.activity,
      locationQuery: pickupLocationParam || prev.locationQuery,
    }));
  }, [categoryParam, activityParam, pickupLocationParam]);

  const hasDateRange = Boolean(startDate && endDate && new Date(endDate) > new Date(startDate));

  const checkDateAvailability = useCallback(async () => {
    if (!hasDateRange) return;
    setLoadingDates(true);
    try {
      const { data } = await axios.post("/api/booking/check-availability", {
        location: filters.locationQuery || "",
        startDate,
        endDate,
      });
      if (data.success && Array.isArray(data.availableTractors)) {
        setAvailableTractors(data.availableTractors);
      } else {
        setAvailableTractors([]);
      }
    } catch {
      setAvailableTractors([]);
    } finally {
      setLoadingDates(false);
    }
  }, [axios, endDate, filters.locationQuery, hasDateRange, startDate]);

  useEffect(() => {
    if (hasDateRange) {
      checkDateAvailability();
    } else {
      setAvailableTractors((tractors || []).filter((t) => t.status === "approved" || !t.status));
    }
  }, [hasDateRange, checkDateAvailability, tractors]);

  // Load States
  useEffect(() => {
    let active = true;
    setLocationLoading((c) => ({ ...c, states: true }));
    getLocations(axios, "states")
      .then((states) => {
        if (active) setLocationOptions((c) => ({ ...c, states }));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLocationLoading((c) => ({ ...c, states: false }));
      });
    return () => {
      active = false;
    };
  }, [axios]);

  // Load Districts on State Change
  useEffect(() => {
    if (!filters.stateId) {
      setLocationOptions((c) => ({ ...c, districts: [], blocks: [], villages: [] }));
      return undefined;
    }
    let active = true;
    setLocationLoading((c) => ({ ...c, districts: true }));
    getLocations(axios, "districts", filters.stateId)
      .then((districts) => {
        if (active) setLocationOptions((c) => ({ ...c, districts, blocks: [], villages: [] }));
      })
      .catch(() => {
        if (active) setLocationOptions((c) => ({ ...c, districts: [] }));
      })
      .finally(() => {
        if (active) setLocationLoading((c) => ({ ...c, districts: false }));
      });
    return () => {
      active = false;
    };
  }, [axios, filters.stateId]);

  // Load Blocks on District Change
  useEffect(() => {
    if (!filters.districtId) {
      setLocationOptions((c) => ({ ...c, blocks: [], villages: [] }));
      return undefined;
    }
    let active = true;
    setLocationLoading((c) => ({ ...c, blocks: true }));
    getLocations(axios, "blocks", filters.districtId)
      .then((blocks) => {
        if (active) setLocationOptions((c) => ({ ...c, blocks, villages: [] }));
      })
      .catch(() => {
        if (active) setLocationOptions((c) => ({ ...c, blocks: [] }));
      })
      .finally(() => {
        if (active) setLocationLoading((c) => ({ ...c, blocks: false }));
      });
    return () => {
      active = false;
    };
  }, [axios, filters.districtId]);

  // Load Villages on Block Change
  useEffect(() => {
    if (!filters.blockId) {
      setLocationOptions((c) => ({ ...c, villages: [] }));
      return undefined;
    }
    let active = true;
    setLocationLoading((c) => ({ ...c, villages: true }));
    getLocations(axios, "villages", filters.blockId)
      .then((villages) => {
        if (active) setLocationOptions((c) => ({ ...c, villages }));
      })
      .catch(() => {
        if (active) setLocationOptions((c) => ({ ...c, villages: [] }));
      })
      .finally(() => {
        if (active) setLocationLoading((c) => ({ ...c, villages: false }));
      });
    return () => {
      active = false;
    };
  }, [axios, filters.blockId]);

  const handleClearFilters = () => {
    setInput("");
    setDebouncedQuery("");
    setSelectedBrand("all");
    setHpRange("all");
    setSortBy("default");
    setStartDate("");
    setEndDate("");
    setCurrentPage(1);
    setFilters({
      category: "",
      type: "",
      activity: "",
      locationQuery: "",
      stateId: "",
      districtId: "",
      blockId: "",
      villageId: "",
      minPrice: "",
      maxPrice: "",
      verifiedOwner: false,
      driverAvailable: false,
      deliveryAvailable: false,
    });
    setSearchParams({});
  };

  const activeActivityObj = useMemo(
    () => FARMING_ACTIVITIES.find((a) => a.id === filters.activity) || null,
    [filters.activity]
  );

  // Filter & Sort Engine
  const displayedTractors = useMemo(() => {
    const query = debouncedQuery.trim().toLowerCase();
    const locQuery = filters.locationQuery.trim().toLowerCase();

    let list = availableTractors.filter((tractor) => {
      const matchesBrand =
        selectedBrand === "all" || (tractor.brand || "").toLowerCase().includes(selectedBrand.toLowerCase());

      const matchesSearch =
        !query ||
        [
          tractor.name,
          tractor.brand,
          tractor.model,
          tractor.category,
          tractor.type,
          tractor.specification,
          tractor.location,
          tractor.districtName,
          tractor.stateName,
          tractor.blockName,
          tractor.villageName,
        ].some((value) => String(value || "").toLowerCase().includes(query));

      const matchesLocationQuery =
        !locQuery ||
        [tractor.location, tractor.stateName, tractor.districtName, tractor.blockName, tractor.villageName].some(
          (val) => String(val || "").toLowerCase().includes(locQuery)
        );

      const matchesCategory = !filters.category || matchesEquipmentCategory(tractor.category, filters.category);

      const matchesActivity =
        !activeActivityObj ||
        activeActivityObj.categories.some((cat) => matchesEquipmentCategory(tractor.category, cat));

      const matchesType = !filters.type || String(tractor.type || "").toLowerCase() === filters.type.toLowerCase();

      const matchesState = !filters.stateId || String(tractor.stateId) === filters.stateId;
      const matchesDistrict = !filters.districtId || String(tractor.districtId) === filters.districtId;
      const matchesBlock = !filters.blockId || String(tractor.blockId) === filters.blockId;
      const matchesVillage = !filters.villageId || String(tractor.villageId) === filters.villageId;

      const price = Number(tractor.rentalPrice ?? tractor.pricePerDay ?? 0);
      const matchesMinPrice = !filters.minPrice || price >= Number(filters.minPrice);
      const matchesMaxPrice = !filters.maxPrice || price <= Number(filters.maxPrice);

      const hp = Number(tractor.horsepower || 0);
      let matchesHp = true;
      if (hpRange === "under-35") matchesHp = hp > 0 && hp < 35;
      else if (hpRange === "35-50") matchesHp = hp >= 35 && hp <= 50;
      else if (hpRange === "above-50") matchesHp = hp > 50;

      const matchesVerified = !filters.verifiedOwner || tractor.owner?.kycStatus === "verified";
      const matchesDriver = !filters.driverAvailable || Boolean(tractor.operatorIncluded) || Number(tractor.driverChargePerDay) >= 0;
      const matchesDelivery = !filters.deliveryAvailable || Boolean(tractor.deliveryAvailable);

      return (
        matchesBrand &&
        matchesSearch &&
        matchesLocationQuery &&
        matchesCategory &&
        matchesActivity &&
        matchesType &&
        matchesState &&
        matchesDistrict &&
        matchesBlock &&
        matchesVillage &&
        matchesMinPrice &&
        matchesMaxPrice &&
        matchesHp &&
        matchesVerified &&
        matchesDriver &&
        matchesDelivery
      );
    });

    if (sortBy === "price-asc") {
      list = [...list].sort(
        (a, b) => Number(a.rentalPrice ?? a.pricePerDay ?? 0) - Number(b.rentalPrice ?? b.pricePerDay ?? 0)
      );
    } else if (sortBy === "price-desc") {
      list = [...list].sort(
        (a, b) => Number(b.rentalPrice ?? b.pricePerDay ?? 0) - Number(a.rentalPrice ?? a.pricePerDay ?? 0)
      );
    } else if (sortBy === "hp-desc") {
      list = [...list].sort((a, b) => Number(b.horsepower || 0) - Number(a.horsepower || 0));
    } else if (sortBy === "rating-desc") {
      list = [...list].sort((a, b) => Number(b.averageRating || 0) - Number(a.averageRating || 0));
    }

    return list;
  }, [availableTractors, debouncedQuery, selectedBrand, filters, activeActivityObj, hpRange, sortBy]);

  const totalPages = Math.max(1, Math.ceil(displayedTractors.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedTractors = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return displayedTractors.slice(start, start + ITEMS_PER_PAGE);
  }, [displayedTractors, safePage]);

  const isLoading = tractorsLoading || loadingDates;

  return (
    <div className="min-h-screen bg-[#F8F7F2] pb-20 text-[#26332B]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="border-b border-[#DCE2DC] pb-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#245B36]">
                {language === "hi" ? "कृषि उपकरण बाज़ार" : "Equipment Marketplace"}
              </span>
              <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#26332B]">
                {language === "hi" ? "किराए के लिए उपलब्ध उपकरण" : "Explore Agricultural Equipment"}
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-[#26332B]/70">
                {language === "hi"
                  ? "नाम, ब्रांड, खेती के काम, स्थान और तारीख के अनुसार उपकरण खोजें।"
                  : "Search tractors, harvesters, and implements by location, farming activity, and dates."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-lg border border-[#DCE2DC] bg-white px-3 py-1.5 text-xs font-semibold text-[#26332B]">
                {displayedTractors.length} {language === "hi" ? "उपकरण मिले" : "results"}
              </span>
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE2DC] bg-white px-3 py-1.5 text-xs font-semibold text-[#26332B] transition hover:border-[#245B36] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{language === "hi" ? "फिल्टर हटाएं" : "Clear Filters"}</span>
              </button>
            </div>
          </div>

          {/* Search & Sort Row */}
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex flex-1 items-center rounded-lg border border-[#DCE2DC] bg-white px-3 py-2 text-sm focus-within:border-[#245B36]">
              <Search className="h-4 w-4 text-[#26332B]/45 shrink-0 mr-2" />
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  language === "hi"
                    ? "उपकरण का नाम, ब्रांड, मॉडल या जिला लिखें..."
                    : "Search by equipment name, brand, model, or district..."
                }
                className="w-full bg-transparent text-xs sm:text-sm text-[#26332B] placeholder:text-[#26332B]/45 focus:outline-none"
              />
              {input && (
                <button
                  type="button"
                  onClick={() => setInput("")}
                  className="mr-2 text-xs font-semibold text-[#26332B]/55 hover:text-[#26332B]"
                >
                  Clear
                </button>
              )}
              <VoiceSearchButton onResult={(text) => setInput(text)} className="p-1 text-[#26332B]/60 hover:text-[#245B36]" />
            </div>

            <div className="flex items-center gap-2">
              <ArrowUpDown className="h-4 w-4 text-[#26332B]/50 shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Sort equipment"
                className="rounded-lg border border-[#DCE2DC] bg-white px-3 py-2.5 text-xs font-semibold text-[#26332B] outline-none focus:border-[#245B36]"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {language === "hi" ? opt.labelHi : opt.labelEn}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Filters Panel */}
        <div className="mt-6 rounded-lg border border-[#DCE2DC] bg-white p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#DCE2DC] pb-2.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#26332B]">
              <Filter className="h-3.5 w-3.5 text-[#245B36]" />
              <span>{language === "hi" ? "फ़िल्टर विकल्प" : "Search Filters"}</span>
            </div>
          </div>

          {/* Brand Quick Filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-[#26332B]/65 mr-1">
              {language === "hi" ? "ब्रांड:" : "Brand:"}
            </span>
            {BRANDS.map((brand) => (
              <button
                type="button"
                key={brand}
                onClick={() => {
                  setSelectedBrand(brand);
                  setCurrentPage(1);
                }}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                  selectedBrand === brand
                    ? "border-[#245B36] bg-[#245B36] text-white font-semibold"
                    : "border-[#DCE2DC] bg-[#F8F7F2] text-[#26332B] hover:bg-[#E8F1E5]"
                }`}
              >
                {brand === "all" ? (language === "hi" ? "सभी ब्रांड" : "All Brands") : brand}
              </button>
            ))}
          </div>

          {/* Dropdown & Input Filters */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {/* Category */}
            <SearchableSelect
              id="market-category"
              label={language === "hi" ? "उपकरण श्रेणी" : "Category"}
              options={EQUIPMENT_CATEGORIES.map((name) => ({
                name: language === "hi" ? CATEGORY_LABELS_HI[name] || name : name,
                value: name,
              }))}
              value={filters.category}
              placeholder={language === "hi" ? "सभी श्रेणियां" : "All categories"}
              optionLabel={(o) => o.name}
              optionValue={(o) => o.value}
              onChange={(opt) => {
                setFilters((c) => ({ ...c, category: opt.value, type: "" }));
                setCurrentPage(1);
              }}
            />

            {/* Farming Activity */}
            <div>
              <label htmlFor="market-activity" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#26332B]/80">
                {language === "hi" ? "खेती की गतिविधि" : "Farming Activity"}
              </label>
              <select
                id="market-activity"
                value={filters.activity}
                onChange={(e) => {
                  setFilters((c) => ({ ...c, activity: e.target.value }));
                  setCurrentPage(1);
                }}
                className="min-h-11 w-full rounded-xl border border-[#DCE2DC] bg-[#F8F7F2] px-3 text-sm font-medium text-[#26332B] outline-none focus:border-[#245B36] focus:bg-white"
              >
                <option value="">{language === "hi" ? "सभी गतिविधियां" : "All activities"}</option>
                {FARMING_ACTIVITIES.map((act) => (
                  <option key={act.id} value={act.id}>
                    {language === "hi" ? act.nameHi : act.nameEn}
                  </option>
                ))}
              </select>
            </div>

            {/* Equipment Type */}
            <SearchableSelect
              id="market-type"
              label={language === "hi" ? "उपकरण प्रकार" : "Equipment Type"}
              options={(EQUIPMENT_TYPES[filters.category] || []).map((name) => ({ name, value: name }))}
              value={filters.type}
              disabled={!filters.category}
              placeholder={filters.category ? "All types" : "Select category first"}
              optionLabel={(o) => o.name}
              optionValue={(o) => o.value}
              onChange={(opt) => {
                setFilters((c) => ({ ...c, type: opt.value }));
                setCurrentPage(1);
              }}
            />

            {/* Horsepower */}
            <div>
              <label htmlFor="market-hp" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#26332B]/80">
                {language === "hi" ? "अश्वशक्ति (HP)" : "Horsepower (HP)"}
              </label>
              <select
                id="market-hp"
                value={hpRange}
                onChange={(e) => {
                  setHpRange(e.target.value);
                  setCurrentPage(1);
                }}
                className="min-h-11 w-full rounded-xl border border-[#DCE2DC] bg-[#F8F7F2] px-3 text-sm font-medium text-[#26332B] outline-none focus:border-[#245B36] focus:bg-white"
              >
                {HP_RANGES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {language === "hi" ? r.labelHi : r.labelEn}
                  </option>
                ))}
              </select>
            </div>

            {/* State */}
            <SearchableSelect
              id="market-state"
              label={language === "hi" ? "राज्य" : "State"}
              options={locationOptions.states}
              value={filters.stateId}
              loading={locationLoading.states}
              placeholder={language === "hi" ? "सभी राज्य" : "All states"}
              onChange={(opt) => {
                setFilters((c) => ({
                  ...c,
                  stateId: opt._id,
                  districtId: "",
                  blockId: "",
                  villageId: "",
                }));
                setCurrentPage(1);
              }}
            />

            {/* District */}
            <SearchableSelect
              id="market-district"
              label={language === "hi" ? "जिला" : "District"}
              options={locationOptions.districts}
              value={filters.districtId}
              disabled={!filters.stateId}
              loading={locationLoading.districts}
              placeholder={language === "hi" ? "सभी जिले" : "All districts"}
              onChange={(opt) => {
                setFilters((c) => ({ ...c, districtId: opt._id, blockId: "", villageId: "" }));
                setCurrentPage(1);
              }}
            />

            {/* Block */}
            <SearchableSelect
              id="market-block"
              label={language === "hi" ? "ब्लॉक / तहसील" : "Block / Tehsil"}
              options={locationOptions.blocks}
              value={filters.blockId}
              disabled={!filters.districtId}
              loading={locationLoading.blocks}
              placeholder={language === "hi" ? "सभी ब्लॉक" : "All blocks"}
              onChange={(opt) => {
                setFilters((c) => ({ ...c, blockId: opt._id, villageId: "" }));
                setCurrentPage(1);
              }}
            />

            {/* Village */}
            <SearchableSelect
              id="market-village"
              label={language === "hi" ? "गाँव" : "Village"}
              options={locationOptions.villages}
              value={filters.villageId}
              disabled={!filters.blockId}
              loading={locationLoading.villages}
              placeholder={language === "hi" ? "सभी गाँव" : "All villages"}
              onChange={(opt) => {
                setFilters((c) => ({ ...c, villageId: opt._id }));
                setCurrentPage(1);
              }}
            />
          </div>

          {/* Rental Dates, Price Range & Boolean Toggles */}
          <div className="grid grid-cols-1 gap-4 pt-2 border-t border-[#DCE2DC] lg:grid-cols-12 items-end">
            {/* Dates */}
            <div className="lg:col-span-4 grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="filter-start-date" className="mb-1 flex items-center gap-1 text-xs font-semibold text-[#26332B]">
                  <Calendar className="h-3.5 w-3.5 text-[#245B36]" />
                  <span>{language === "hi" ? "प्रारंभ तारीख" : "Start Date"}</span>
                </label>
                <input
                  id="filter-start-date"
                  type="date"
                  value={startDate}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-2.5 py-2 text-xs text-[#26332B] outline-none focus:border-[#245B36] focus:bg-white"
                />
              </div>
              <div>
                <label htmlFor="filter-end-date" className="mb-1 block text-xs font-semibold text-[#26332B]">
                  {language === "hi" ? "समाप्ति तारीख" : "End Date"}
                </label>
                <input
                  id="filter-end-date"
                  type="date"
                  value={endDate}
                  min={startDate || new Date().toISOString().split("T")[0]}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-2.5 py-2 text-xs text-[#26332B] outline-none focus:border-[#245B36] focus:bg-white"
                />
              </div>
            </div>

            {/* Price Range */}
            <div className="lg:col-span-3 grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="filter-min-price" className="mb-1 block text-xs font-semibold text-[#26332B]">
                  {language === "hi" ? `न्यूनतम (${currency})` : `Min Price (${currency})`}
                </label>
                <input
                  id="filter-min-price"
                  type="number"
                  min="0"
                  value={filters.minPrice}
                  onChange={(e) => {
                    setFilters((c) => ({ ...c, minPrice: e.target.value }));
                    setCurrentPage(1);
                  }}
                  placeholder="0"
                  className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-2.5 py-2 text-xs outline-none focus:border-[#245B36] focus:bg-white"
                />
              </div>
              <div>
                <label htmlFor="filter-max-price" className="mb-1 block text-xs font-semibold text-[#26332B]">
                  {language === "hi" ? `अधिकतम (${currency})` : `Max Price (${currency})`}
                </label>
                <input
                  id="filter-max-price"
                  type="number"
                  min="0"
                  value={filters.maxPrice}
                  onChange={(e) => {
                    setFilters((c) => ({ ...c, maxPrice: e.target.value }));
                    setCurrentPage(1);
                  }}
                  placeholder="Any"
                  className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-2.5 py-2 text-xs outline-none focus:border-[#245B36] focus:bg-white"
                />
              </div>
            </div>

            {/* Checkboxes */}
            <div className="lg:col-span-5 flex flex-wrap items-center gap-4 pb-1 text-xs font-medium text-[#26332B]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.verifiedOwner}
                  onChange={(e) => {
                    setFilters((c) => ({ ...c, verifiedOwner: e.target.checked }));
                    setCurrentPage(1);
                  }}
                  className="h-4 w-4 rounded border-[#DCE2DC] text-[#245B36] focus:ring-[#245B36]"
                />
                <span>{language === "hi" ? "केवल सत्यापित मालिक" : "Verified Owner Only"}</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.driverAvailable}
                  onChange={(e) => {
                    setFilters((c) => ({ ...c, driverAvailable: e.target.checked }));
                    setCurrentPage(1);
                  }}
                  className="h-4 w-4 rounded border-[#DCE2DC] text-[#245B36] focus:ring-[#245B36]"
                />
                <span>{language === "hi" ? "ड्राइवर उपलब्ध" : "Driver Available"}</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.deliveryAvailable}
                  onChange={(e) => {
                    setFilters((c) => ({ ...c, deliveryAvailable: e.target.checked }));
                    setCurrentPage(1);
                  }}
                  className="h-4 w-4 rounded border-[#DCE2DC] text-[#245B36] focus:ring-[#245B36]"
                />
                <span>{language === "hi" ? "डिलीवरी उपलब्ध" : "Delivery Available"}</span>
              </label>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="mt-8">
          {isLoading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <div key={n} className="animate-pulse rounded-lg border border-[#DCE2DC] bg-white p-4">
                  <div className="h-44 rounded-md bg-stone-200" />
                  <div className="mt-4 h-4 w-3/4 rounded bg-stone-200" />
                  <div className="mt-2 h-3 w-1/2 rounded bg-stone-200" />
                </div>
              ))}
            </div>
          ) : paginatedTractors.length === 0 ? (
            <div className="mx-auto my-12 max-w-md rounded-lg border border-[#DCE2DC] bg-white p-8 text-center">
              <Tractor className="mx-auto h-12 w-12 text-[#26332B]/30" />
              <h3 className="mt-3 text-base font-bold text-[#26332B]">
                {language === "hi" ? "कोई मेल खाता उपकरण नहीं मिला" : "No matching equipment found"}
              </h3>
              <p className="mt-1 text-xs text-[#26332B]/70 leading-relaxed">
                {language === "hi"
                  ? "कृपया कुछ फ़िल्टर हटाएं या दूसरा स्थान/श्रेणी चुनें।"
                  : "Try adjusting your search filters or clear all filters to view available equipment."}
              </p>
              <button
                type="button"
                onClick={handleClearFilters}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#245B36] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1B4629]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{language === "hi" ? "सभी फिल्टर हटाएं" : "Clear All Filters"}</span>
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {paginatedTractors.map((tractor) => (
                  <CarCards
                    key={tractor._id || tractor.id}
                    tractor={tractor}
                    dateRangeSelected={hasDateRange}
                  />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => {
                      setCurrentPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#DCE2DC] bg-white px-3 py-2 text-xs font-semibold text-[#26332B] hover:border-[#245B36] disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>{language === "hi" ? "पिछला" : "Prev"}</span>
                  </button>

                  <span className="px-3 text-xs font-semibold text-[#26332B]">
                    {language === "hi" ? `पृष्ठ ${safePage} / ${totalPages}` : `Page ${safePage} of ${totalPages}`}
                  </span>

                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => {
                      setCurrentPage((p) => Math.min(totalPages, p + 1));
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#DCE2DC] bg-white px-3 py-2 text-xs font-semibold text-[#26332B] hover:border-[#245B36] disabled:opacity-40"
                  >
                    <span>{language === "hi" ? "अगला" : "Next"}</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Floating Comparison Bar */}
      {compareIds.length > 0 && (
        <div className="fixed bottom-4 left-1/2 z-30 -translate-x-1/2 rounded-lg border border-[#245B36] bg-[#26332B] px-4 py-3 text-white shadow-lg flex items-center gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <Scale className="h-4 w-4 text-[#D6A63C]" />
            <span>
              {compareIds.length} {language === "hi" ? "उपकरण तुलना के लिए चयनित" : "equipment selected to compare"}
            </span>
          </div>
          <Link
            to="/compare"
            className="rounded-md bg-[#245B36] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1B4629]"
          >
            {language === "hi" ? "तुलना देखें" : "Compare Now"}
          </Link>
        </div>
      )}
    </div>
  );
};

export default Tractors;
