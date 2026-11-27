import { useCallback, useEffect, useState, useMemo } from "react";
import { toast } from "react-hot-toast";
import CarCards from "../Components/CarCards";
import { useSearchParams } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { ArrowUpDown, CheckCircle2, Filter, MapPin, RotateCcw, Search, SlidersHorizontal, Tractor } from "lucide-react";
import { EQUIPMENT_CATEGORIES, EQUIPMENT_TYPES } from "../constants/equipment";
import { getLocations } from "../api/locationApi";
import SearchableSelect from "../Components/SearchableSelect";
import VoiceSearchButton from "../Components/VoiceSearchButton";

const HP_RANGES = [
  { label: 'All Horsepower', value: 'all' },
  { label: 'Under 35 HP (Mini / Orchard)', value: 'under-35' },
  { label: '35 - 50 HP (Multi-Crop)', value: '35-50' },
  { label: '50+ HP (Heavy Duty 4WD)', value: 'above-50' },
];

const AVAILABILITY_OPTIONS = [
  { label: 'All Equipment', value: 'all' },
  { label: 'Available Now', value: 'available' },
  { label: 'Currently In Use', value: 'in-use' },
];

const SORT_OPTIONS = [
  { label: 'Recommended', value: 'default' },
  { label: 'Price: Low to High', value: 'price-asc' },
  { label: 'Price: High to Low', value: 'price-desc' },
  { label: 'Horsepower: High to Low', value: 'hp-desc' },
];

const BRANDS = ["all", "Mahindra", "Massey Ferguson", "Swaraj", "John Deere", "Sonalika", "ACE", "Eicher", "Kubota", "New Holland"];

const Tractors = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const pickupLocation = searchParams.get('pickupLocation') || '';
  const pickupDate = searchParams.get('pickupDate') || '';
  const returnDate = searchParams.get('returnDate') || '';
  const categoryParam = searchParams.get('category') || '';
  const searchQueryParam = searchParams.get('search') || '';

  const { tractors, axios, language = 'en', currency = '₹' } = useAppContext();
  const isSearchData = Boolean(pickupLocation && pickupDate && returnDate);

  const [availableTractors, setAvailableTractors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [input, setInput] = useState(searchQueryParam);
  const [selectedBrand, setSelectedBrand] = useState("all");
  const [hpRange, setHpRange] = useState("all");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [sortBy, setSortBy] = useState("default");
  const [filters, setFilters] = useState({
    category: categoryParam,
    type: '',
    stateId: '',
    districtId: '',
    blockId: '',
    villageId: '',
    minPrice: '',
    maxPrice: ''
  });

  const [locationOptions, setLocationOptions] = useState({ states: [], districts: [], blocks: [], villages: [] });
  const [locationLoading, setLocationLoading] = useState({ states: false, districts: false, blocks: false, villages: false });

  // Sync category param if navigated with URL
  useEffect(() => {
    if (categoryParam) {
      setFilters(prev => ({ ...prev, category: categoryParam }));
    }
  }, [categoryParam]);

  const searchTractorsAvailability = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.post('/api/booking/check-availability', {
        location: pickupLocation,
        startDate: pickupDate,
        endDate: returnDate,
      });

      if (data.success) {
        setAvailableTractors(data.availableTractors || []);
      } else {
        setAvailableTractors([]);
      }
    } catch {
      setAvailableTractors([]);
    } finally {
      setLoading(false);
    }
  }, [axios, pickupLocation, pickupDate, returnDate]);

  useEffect(() => {
    if (isSearchData) {
      searchTractorsAvailability();
    } else {
      setAvailableTractors((tractors || []).filter((tractor) => tractor.status === 'approved' || !tractor.status));
    }
  }, [isSearchData, searchTractorsAvailability, tractors]);

  // Load States
  useEffect(() => {
    let active = true;
    setLocationLoading((current) => ({ ...current, states: true }));
    getLocations(axios, 'states')
      .then((states) => { if (active) setLocationOptions((current) => ({ ...current, states })); })
      .catch(() => {})
      .finally(() => { if (active) setLocationLoading((current) => ({ ...current, states: false })); });
    return () => { active = false; };
  }, [axios]);

  // Load Districts on State Change
  useEffect(() => {
    if (!filters.stateId) { setLocationOptions((current) => ({ ...current, districts: [] })); return undefined; }
    let active = true;
    setLocationLoading((current) => ({ ...current, districts: true }));
    getLocations(axios, 'districts', filters.stateId)
      .then((districts) => { if (active) setLocationOptions((current) => ({ ...current, districts })); })
      .catch(() => { if (active) setLocationOptions((current) => ({ ...current, districts: [] })); })
      .finally(() => { if (active) setLocationLoading((current) => ({ ...current, districts: false })); });
    return () => { active = false; };
  }, [axios, filters.stateId]);

  // Clear all filters handler
  const handleClearFilters = () => {
    setInput('');
    setSelectedBrand('all');
    setHpRange('all');
    setAvailabilityFilter('all');
    setSortBy('default');
    setFilters({
      category: '',
      type: '',
      stateId: '',
      districtId: '',
      blockId: '',
      villageId: '',
      minPrice: '',
      maxPrice: ''
    });
    setSearchParams({});
  };

  // Filter and Sort Engine
  const displayedTractors = useMemo(() => {
    const query = input.trim().toLowerCase();

    let list = availableTractors.filter((tractor) => {
      // Brand Filter
      const matchesBrand = selectedBrand === "all" ||
        (tractor.brand || "").toLowerCase().includes(selectedBrand.toLowerCase());

      // Query Search (name, model, brand, location)
      const matchesSearch = !query || [
        tractor.brand,
        tractor.model,
        tractor.category,
        tractor.type,
        tractor.specification,
        tractor.location,
        tractor.districtName,
        tractor.stateName,
      ].some((value) => value?.toLowerCase().includes(query));

      // Category & Type
      const matchesCategory = !filters.category || tractor.category === filters.category;
      const matchesType = !filters.type || tractor.type === filters.type;

      // Location
      const matchesState = !filters.stateId || String(tractor.stateId) === filters.stateId;
      const matchesDistrict = !filters.districtId || String(tractor.districtId) === filters.districtId;

      // Price
      const price = Number(tractor.rentalPrice ?? tractor.pricePerDay ?? 0);
      const matchesMinPrice = !filters.minPrice || price >= Number(filters.minPrice);
      const matchesMaxPrice = !filters.maxPrice || price <= Number(filters.maxPrice);

      // Horsepower Filter
      const hp = Number(tractor.horsepower || 0);
      let matchesHp = true;
      if (hpRange === 'under-35') matchesHp = hp > 0 && hp < 35;
      else if (hpRange === '35-50') matchesHp = hp >= 35 && hp <= 50;
      else if (hpRange === 'above-50') matchesHp = hp > 50;

      // Availability Filter
      let matchesAvailability = true;
      if (availabilityFilter === 'available') matchesAvailability = tractor.isAvailable !== false;
      else if (availabilityFilter === 'in-use') matchesAvailability = tractor.isAvailable === false;

      return matchesBrand && matchesSearch && matchesCategory && matchesType &&
        matchesState && matchesDistrict && matchesMinPrice && matchesMaxPrice &&
        matchesHp && matchesAvailability;
    });

    // Sorting
    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => Number(a.rentalPrice ?? a.pricePerDay ?? 0) - Number(b.rentalPrice ?? b.pricePerDay ?? 0));
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => Number(b.rentalPrice ?? b.pricePerDay ?? 0) - Number(a.rentalPrice ?? a.pricePerDay ?? 0));
    } else if (sortBy === 'hp-desc') {
      list = [...list].sort((a, b) => Number(b.horsepower || 0) - Number(a.horsepower || 0));
    }

    return list;
  }, [availableTractors, input, selectedBrand, filters, hpRange, availabilityFilter, sortBy]);

  return (
    <div className="min-h-screen bg-stone-50 pb-16 antialiased">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Page Title & Search Header */}
        <div className="border-b border-stone-200 pb-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                {language === 'hi' ? 'कृषि उपकरण सूची' : 'Equipment Marketplace'}
              </span>
              <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">
                {language === 'hi' ? 'किराए के लिए उपलब्ध कृषि उपकरण' : 'Available Agricultural Equipment'}
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-stone-500">
                {language === 'hi'
                  ? 'स्थानीय फ्लीट मालिकों से सीधे सत्यापित ट्रैक्टर, रोटावेटर और कृषि मशीनरी खोजें।'
                  : 'Search verified farm tractors, rotavators, and harvesters directly from regional owners.'}
              </p>
            </div>

            {/* Quick stats & Clear Filters */}
            <div className="flex items-center gap-3">
              <span className="rounded-lg bg-white border border-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-700">
                {displayedTractors.length} {language === 'hi' ? 'उपकरण मिले' : 'equipment listed'}
              </span>
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-100"
              >
                <RotateCcw className="h-3.5 w-3.5 text-stone-500" />
                <span>{language === 'hi' ? 'फिल्टर हटाएं' : 'Reset Filters'}</span>
              </button>
            </div>
          </div>

          {/* Search Bar & Voice Input */}
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex flex-1 items-center rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus-within:border-emerald-600 focus-within:ring-1 focus-within:ring-emerald-600">
              <Search className="h-4 w-4 text-stone-400 shrink-0 mr-2" />
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={language === 'hi' ? 'उपकरण नाम, मॉडल, ब्रांड, जिला खोजें...' : 'Search by tractor name, model, brand, or district...'}
                className="w-full bg-transparent text-xs sm:text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none"
              />
              {input && (
                <button
                  type="button"
                  onClick={() => setInput('')}
                  className="mr-2 text-xs font-semibold text-stone-400 hover:text-stone-700"
                >
                  Clear
                </button>
              )}
              <VoiceSearchButton onResult={(text) => setInput(text)} className="p-0.5 text-stone-500 hover:text-emerald-700" />
            </div>

            {/* Sorting */}
            <div className="flex items-center gap-2">
              <ArrowUpDown className="h-4 w-4 text-stone-400 shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 outline-none focus:border-emerald-600"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Filter Controls Grid */}
        <div className="mt-6 rounded-xl border border-stone-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-stone-100 text-xs font-bold uppercase tracking-wider text-stone-700">
            <Filter className="h-3.5 w-3.5 text-emerald-800" />
            <span>{language === 'hi' ? 'श्रेणी व तकनीकी फिल्टर' : 'Equipment & Specification Filters'}</span>
          </div>

          {/* Brand Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-stone-500 mr-1">{language === 'hi' ? 'ब्रांड:' : 'Brand:'}</span>
            {BRANDS.map((brand) => (
              <button
                type="button"
                key={brand}
                onClick={() => setSelectedBrand(brand)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                  selectedBrand === brand
                    ? 'border-emerald-800 bg-emerald-800 text-white font-bold'
                    : 'border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
                }`}
              >
                {brand === 'all' ? (language === 'hi' ? 'सभी ब्रांड' : 'All Brands') : brand}
              </button>
            ))}
          </div>

          {/* Dropdown Filters Grid */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {/* Category */}
            <SearchableSelect
              id="market-category"
              label={language === 'hi' ? 'उपकरण श्रेणी' : 'Equipment Category'}
              options={EQUIPMENT_CATEGORIES.map((name) => ({ name, value: name }))}
              value={filters.category}
              placeholder={language === 'hi' ? 'सभी श्रेणियां' : 'All categories'}
              optionLabel={(option) => option.name}
              optionValue={(option) => option.value}
              onChange={(option) => setFilters((current) => ({ ...current, category: option.value, type: '' }))}
            />

            {/* Type */}
            <SearchableSelect
              id="market-type"
              label={language === 'hi' ? 'उपकरण प्रकार' : 'Equipment Type'}
              options={(EQUIPMENT_TYPES[filters.category] || []).map((name) => ({ name, value: name }))}
              value={filters.type}
              disabled={!filters.category}
              placeholder={filters.category ? (language === 'hi' ? 'सभी प्रकार' : 'All types') : (language === 'hi' ? 'पहले श्रेणी चुनें' : 'Select category first')}
              optionLabel={(option) => option.name}
              optionValue={(option) => option.value}
              onChange={(option) => setFilters((current) => ({ ...current, type: option.value }))}
            />

            {/* Horsepower Filter */}
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-stone-700">
                {language === 'hi' ? 'अश्वशक्ति (HP रेंज)' : 'Horsepower (HP)'}
              </label>
              <select
                value={hpRange}
                onChange={(e) => setHpRange(e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-xs font-medium text-stone-800 outline-none focus:border-emerald-600 focus:bg-white"
              >
                {HP_RANGES.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>

            {/* Availability Filter */}
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-stone-700">
                {language === 'hi' ? 'उपलब्धता स्थिति' : 'Availability Status'}
              </label>
              <select
                value={availabilityFilter}
                onChange={(e) => setAvailabilityFilter(e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-xs font-medium text-stone-800 outline-none focus:border-emerald-600 focus:bg-white"
              >
                {AVAILABILITY_OPTIONS.map((a) => (
                  <option key={a.value} value={a.value}>{a.label}</option>
                ))}
              </select>
            </div>

            {/* State */}
            <SearchableSelect
              id="market-state"
              label={language === 'hi' ? 'राज्य' : 'State'}
              options={locationOptions.states}
              value={filters.stateId}
              loading={locationLoading.states}
              placeholder={language === 'hi' ? 'सभी राज्य' : 'All states'}
              onChange={(option) => setFilters((current) => ({ ...current, stateId: option._id, districtId: '' }))}
            />

            {/* District */}
            <SearchableSelect
              id="market-district"
              label={language === 'hi' ? 'जिला' : 'District'}
              options={locationOptions.districts}
              value={filters.districtId}
              disabled={!filters.stateId}
              loading={locationLoading.districts}
              placeholder={language === 'hi' ? 'सभी जिले' : 'All districts'}
              onChange={(option) => setFilters((current) => ({ ...current, districtId: option._id }))}
            />

            {/* Price Range */}
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-stone-700">
                {language === 'hi' ? `किराया दर सीमा (${currency})` : `Rental Price Range (${currency})`}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min="0"
                  value={filters.minPrice}
                  onChange={(e) => setFilters((curr) => ({ ...curr, minPrice: e.target.value }))}
                  placeholder={language === 'hi' ? 'न्यूनतम दर' : 'Min price'}
                  className="rounded-lg border border-stone-300 bg-stone-50 px-3 py-1.5 text-xs text-stone-800 outline-none focus:border-emerald-600 focus:bg-white"
                />
                <input
                  type="number"
                  min="0"
                  value={filters.maxPrice}
                  onChange={(e) => setFilters((curr) => ({ ...curr, maxPrice: e.target.value }))}
                  placeholder={language === 'hi' ? 'अधिकतम दर' : 'Max price'}
                  className="rounded-lg border border-stone-300 bg-stone-50 px-3 py-1.5 text-xs text-stone-800 outline-none focus:border-emerald-600 focus:bg-white"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Equipment Results Grid */}
        <div className="mt-8">
          {loading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <div key={n} className="animate-pulse rounded-xl border border-stone-200 bg-white p-4">
                  <div className="h-44 rounded-lg bg-stone-200" />
                  <div className="mt-4 h-4 w-3/4 rounded bg-stone-200" />
                  <div className="mt-2 h-3 w-1/2 rounded bg-stone-200" />
                  <div className="mt-4 h-8 rounded bg-stone-200" />
                </div>
              ))}
            </div>
          ) : displayedTractors.length === 0 ? (
            <div className="mx-auto my-12 max-w-md rounded-xl border border-stone-200 bg-white p-8 text-center shadow-xs">
              <Tractor className="mx-auto h-12 w-12 text-stone-300" />
              <h3 className="mt-3 text-base font-bold text-stone-900">
                {language === 'hi' ? 'कोई मेल खाता उपकरण नहीं मिला' : 'No matching equipment found'}
              </h3>
              <p className="mt-1 text-xs text-stone-500 leading-relaxed">
                {language === 'hi'
                  ? 'कृपया फ़िल्टर रीसेट करें या कोई अन्य ब्रांड/स्थान चुनकर पुनः खोजें।'
                  : 'Try adjusting your search query, price limit, or clear the filters to view all regional fleets.'}
              </p>
              <button
                type="button"
                onClick={handleClearFilters}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-900"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{language === 'hi' ? 'सभी फिल्टर हटाएं' : 'Clear All Filters'}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {displayedTractors.map((tractor) => (
                <CarCards key={tractor._id || tractor.id} tractor={tractor} />
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default Tractors;
