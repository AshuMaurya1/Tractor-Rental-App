import { assets } from '../assets/assets'
import { Link } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
import { ArrowRight, ShieldCheck, Tractor } from 'lucide-react'

const Banner = () => {
  const { currency = '₹', language = 'en' } = useAppContext()

  return (
    <section className="my-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-stone-800 bg-stone-900 p-6 sm:p-10 text-white shadow-xs">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl space-y-3.5 text-left">
            <div className="inline-flex items-center gap-1.5 rounded bg-stone-800 px-2.5 py-1 text-xs font-semibold text-emerald-400 border border-stone-700">
              <Tractor className="h-3.5 w-3.5" />
              <span>{language === 'hi' ? 'उपकरण मालिक पार्टनर प्रोग्राम' : 'Equipment Owner Program'}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug">
              {language === 'hi'
                ? 'क्या आपके पास कृषि ट्रैक्टर या उपकरण हैं?'
                : 'Do you own an agricultural tractor or farm machinery?'}
            </h2>

            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
              {language === 'hi'
                ? `अपने खाली समय में ट्रैक्टर को किराए पर देकर मौसमी जुताई व कटाई के दौरान प्रति माह ${currency}30,000 से ${currency}75,000 तक अतिरिक्त आय प्राप्त करें।`
                : 'Monetize your machinery during idle weeks between seasonal crop cycles. Connect with verified local farmers and receive transparent daily payouts.'}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-stone-300 pt-1">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>{language === 'hi' ? 'सत्यापित किसान किराएदार' : 'Verified Farmer Renters'}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>{language === 'hi' ? 'सुरक्षित व प्रत्यक्ष बैंक भुगतान' : 'Direct Bank Payouts'}</span>
              </span>
            </div>

            <div className="pt-2">
              <Link to="/owner/add-tractor">
                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-emerald-800 cursor-pointer"
                >
                  <span>{language === 'hi' ? 'अपना उपकरण लिस्ट करें' : 'List Your Equipment'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </Link>
            </div>
          </div>

          <div className="shrink-0 w-full md:w-auto flex justify-center">
            <img
              src={assets.Banner1}
              alt="Agricultural Machinery Fleet"
              className="max-h-52 rounded-lg object-cover border border-stone-700"
            />
          </div>
        </div>
      </div>
    </section>
  )
}

export default Banner
