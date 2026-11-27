import { useState } from 'react'
import { assets, cityList } from '../assets/assets'
import { useAppContext } from '../context/AppContext'
import { Calendar, Check, Clock, MapPin, Search, Tractor, ArrowRight } from 'lucide-react'

const Hero = () => {
  const [pickupLocation, setPickupLocation] = useState('')
  const { pickupDate, setPickupDate, returnDate, setReturnDate, navigate, currency = '₹', language = 'en' } = useAppContext()

  const handleSearch = (e) => {
    e.preventDefault()
    const searchParams = new URLSearchParams()
    if (pickupLocation) searchParams.append('pickupLocation', pickupLocation)
    if (pickupDate) searchParams.append('pickupDate', pickupDate)
    if (returnDate) searchParams.append('returnDate', returnDate)
    navigate(`/tractor?${searchParams.toString()}`)
  }

  return (
    <section className="border-b border-stone-200 bg-stone-50 py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Search & Value Proposition */}
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              <Tractor className="h-3.5 w-3.5 text-emerald-700" />
              <span>{language === 'hi' ? 'सीधे किसान से किसान उपकरण किराया' : 'Direct Agricultural Equipment Rental'}</span>
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl lg:text-5xl">
                {language === 'hi' ? (
                  <>
                    खेत के काम के लिए <span className="text-emerald-800">सही ट्रैक्टर</span> किराए पर लें
                  </>
                ) : (
                  <>
                    Find the right equipment for your <span className="text-emerald-800">next farming job</span>
                  </>
                )}
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-stone-600">
                {language === 'hi'
                  ? 'सत्यापित ट्रैक्टर, रोटावेटर और हार्वेस्टर स्थानीय मालिकों से किराए पर लें। पारदर्शी दैनिक दरें, कोई अग्रिम अमानत नहीं, और खेत तक डिलीवरी।'
                  : 'Rent equipment when you need it, without buying it. Book verified tractors and implements from local owners with clear daily pricing and on-field delivery.'}
              </p>
            </div>

            {/* Practical value points */}
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-stone-700">
              <div className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-emerald-700" />
                <span>{language === 'hi' ? 'शून्य सिक्योरिटी डिपॉजिट' : 'Zero Security Deposit'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-emerald-700" />
                <span>{language === 'hi' ? 'पारदर्शी दैनिक दरें' : 'Clear Daily Rates'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-emerald-700" />
                <span>{language === 'hi' ? 'सत्यापित मशीनरी' : 'Field-Ready Machinery'}</span>
              </div>
            </div>

            {/* Quick Search Form */}
            <form onSubmit={handleSearch} className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs sm:p-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-600">
                    {language === 'hi' ? 'जिला / स्थान' : 'District / Hub'}
                  </label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
                    <select
                      value={pickupLocation}
                      onChange={(e) => setPickupLocation(e.target.value)}
                      className="w-full rounded-lg border border-stone-300 bg-stone-50 py-2 pl-9 pr-3 text-xs font-medium text-stone-800 outline-none transition focus:border-emerald-600 focus:bg-white"
                    >
                      <option value="">{language === 'hi' ? 'सभी जिले' : 'All districts'}</option>
                      {cityList.map((city) => (
                        <option value={city.name} key={city.name}>{city.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="hero-start-date" className="mb-1 block text-xs font-semibold text-stone-600">
                    {language === 'hi' ? 'काम शुरू करने की तारीख' : 'Start Date'}
                  </label>
                  <div className="relative">
                    <Calendar className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
                    <input
                      id="hero-start-date"
                      type="date"
                      value={pickupDate}
                      onChange={(e) => setPickupDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full rounded-lg border border-stone-300 bg-stone-50 py-2 pl-9 pr-3 text-xs font-medium text-stone-800 outline-none transition focus:border-emerald-600 focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="hero-end-date" className="mb-1 block text-xs font-semibold text-stone-600">
                    {language === 'hi' ? 'काम समाप्त तारीख' : 'End Date'}
                  </label>
                  <div className="relative">
                    <Clock className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
                    <input
                      id="hero-end-date"
                      type="date"
                      value={returnDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                      min={pickupDate || new Date().toISOString().split('T')[0]}
                      className="w-full rounded-lg border border-stone-300 bg-stone-50 py-2 pl-9 pr-3 text-xs font-medium text-stone-800 outline-none transition focus:border-emerald-600 focus:bg-white"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-900"
              >
                <Search className="h-4 w-4" />
                <span>{language === 'hi' ? 'उपलब्ध ट्रैक्टर खोजें' : 'Search Available Equipment'}</span>
              </button>
            </form>
          </div>

          {/* Genuine Equipment Preview Card */}
          <div className="relative">
            <div className="rounded-xl border border-stone-200 bg-white p-3 shadow-xs">
              <div className="relative h-60 overflow-hidden rounded-lg bg-stone-100 sm:h-72">
                <img
                  src={assets.Ace || assets.download2}
                  alt="Agricultural Tractor"
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-3 top-3 rounded bg-emerald-800 px-2 py-0.5 text-[11px] font-bold text-white shadow-xs">
                  {language === 'hi' ? 'खेत के लिए तैयार' : 'Ready for Field'}
                </div>
                <div className="absolute bottom-3 right-3 rounded bg-stone-900/90 px-2.5 py-1 text-white shadow-xs">
                  <span className="text-sm font-bold">{currency}1,400</span>
                  <span className="text-[10px] text-stone-300"> / {language === 'hi' ? 'दिन' : 'day'}</span>
                </div>
              </div>

              <div className="p-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-stone-900">Mahindra Arjun Novo 605 DI</h3>
                    <p className="mt-0.5 text-xs text-stone-500">
                      57 HP · 4WD · {language === 'hi' ? 'जुताई व रोटावेटर के लिए उपयुक्त' : 'Suitable for heavy tilling & rotavator'}
                    </p>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 border-t border-stone-100 pt-3 text-center text-xs">
                  <div className="rounded bg-stone-50 p-2 border border-stone-200/60">
                    <span className="block text-[10px] font-medium text-stone-500 uppercase">{language === 'hi' ? 'अश्वशक्ति' : 'Power'}</span>
                    <span className="font-bold text-stone-800">57 HP</span>
                  </div>
                  <div className="rounded bg-stone-50 p-2 border border-stone-200/60">
                    <span className="block text-[10px] font-medium text-stone-500 uppercase">{language === 'hi' ? 'पीटीओ' : 'PTO Speed'}</span>
                    <span className="font-bold text-stone-800">540 RPM</span>
                  </div>
                  <div className="rounded bg-stone-50 p-2 border border-stone-200/60">
                    <span className="block text-[10px] font-medium text-stone-500 uppercase">{language === 'hi' ? 'हब' : 'Hub'}</span>
                    <span className="font-bold text-stone-800">Varanasi</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate('/tractor')}
                  className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-stone-50 py-2 text-xs font-bold text-stone-800 transition hover:bg-stone-100"
                >
                  <span>{language === 'hi' ? 'सभी उपकरण देखें' : 'Browse All Equipment'}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-stone-500" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
