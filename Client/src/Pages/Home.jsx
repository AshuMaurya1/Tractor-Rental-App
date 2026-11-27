import { Link } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
import Hero from '../Components/Hero'
import FeatureSection from '../Components/FeatureSection'
import Banner from '../Components/Banner'
import Testimonial from '../Components/Testimonial'
import { 
  Tractor, 
  CalendarCheck, 
  Truck, 
  ShieldCheck, 
  Layers, 
  Wheat, 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  HelpCircle,
  FileText
} from 'lucide-react'

const Home = () => {
  const { language = 'en' } = useAppContext()

  const categories = [
    {
      id: 'Tractors',
      name: language === 'hi' ? 'ट्रैक्टर (30-75 HP)' : 'Tractors (30-75 HP)',
      desc: language === 'hi' ? '4WD व 2WD शक्तिशाली कृषि ट्रैक्टर' : '2WD & 4WD multi-crop farm tractors',
      icon: Tractor,
      query: 'Tractors'
    },
    {
      id: 'Tillage',
      name: language === 'hi' ? 'जुताई व रोटावेटर' : 'Tillage & Rotavators',
      desc: language === 'hi' ? 'रोटावेटर, कल्टीवेटर, डिस्क हैरो' : 'Rotavators, cultivators, disc harrows',
      icon: Layers,
      query: 'Tillage & Land Preparation'
    },
    {
      id: 'Harvesting',
      name: language === 'hi' ? 'कटाई मशीन व कंबाइन' : 'Harvesting & Combines',
      desc: language === 'hi' ? 'गेहूं, धान व फसल कटाई हेतु' : 'Paddy & wheat combine harvesters, reapers',
      icon: Wheat,
      query: 'Harvesting'
    },
    {
      id: 'Transport',
      name: language === 'hi' ? 'ट्रॉली व ढुलाई' : 'Haulage & Trolleys',
      desc: language === 'hi' ? 'अनाज व भारी कृषि उपज परिवहन' : 'Heavy-duty 4-wheel tipping trailers',
      icon: Truck,
      query: 'Loading & Transport'
    }
  ]

  const steps = [
    {
      number: '01',
      title: language === 'hi' ? 'उपकरण व तारीखें चुनें' : 'Choose Equipment & Dates',
      description: language === 'hi'
        ? 'अपने जिले और कार्य अनुसार सही HP का ट्रैक्टर या रोटावेटर चुनें और बुकिंग की तारीखें तय करें।'
        : 'Select the right horsepower tractor or implement for your field, and choose your preferred rental dates.'
    },
    {
      number: '02',
      title: language === 'hi' ? 'पारदर्शी दरों पर बुकिंग करें' : 'Confirm at Direct Rates',
      description: language === 'hi'
        ? 'मालिक द्वारा निर्धारित दैनिक दरें देखें। बिना किसी छिपे शुल्क या अग्रिम अमानत के आसानी से बुक करें।'
        : 'Review direct owner daily rates. Confirm with zero hidden deposit or unexpected price inflation.'
    },
    {
      number: '03',
      title: language === 'hi' ? 'खेत पर डिलीवरी व काम शुरू' : 'Field Handover & Tillage',
      description: language === 'hi'
        ? 'उपकरण सीधे आपके खेत या नजदीकी हब तक पहुंचता है। काम पूरा होने पर सुरक्षित भुगतान करें।'
        : 'The machine is delivered to your field or local hub. Inspect, complete operations, and pay transparently.'
    }
  ]

  const farmerBenefits = [
    {
      title: language === 'hi' ? 'पूंजी निवेश की आवश्यकता नहीं' : 'No Heavy Capital Debt',
      desc: language === 'hi'
        ? 'लाखों का ऋण लेकर नया ट्रैक्टर खरीदने की बजाए सिर्फ मौसमी उपयोग के दिनों का किराया दें।'
        : 'Avoid lakhs in loan liabilities. Rent only when your seasonal plowing or harvesting actually takes place.'
    },
    {
      title: language === 'hi' ? 'आधुनिक और अधिक HP मशीनरी' : 'Modern, High-HP Machines',
      desc: language === 'hi'
        ? 'गहरी जुताई और रोटावेटर के लिए 45 से 65 HP तक के आधुनिक 4WD ट्रैक्टर खेत में उपलब्ध।'
        : 'Access 45 to 65 HP 4WD machines for deep tilling, laser leveling, and heavy soil preparation.'
    },
    {
      title: language === 'hi' ? 'ड्राइवर व ऑपरेटर विकल्प' : 'Operator Option Available',
      desc: language === 'hi'
        ? 'यदि आपको स्वयं ट्रैक्टर चलाना नहीं आता, तो अनुभवी चालक के साथ उपकरण किराए पर लें।'
        : 'Optionally book with an experienced field operator if you need professional handling.'
    }
  ]

  const trustPoints = [
    {
      title: language === 'hi' ? 'खेत-तैयारी निरीक्षण' : 'Field-Ready Inspection',
      desc: language === 'hi'
        ? 'हर लिस्टेड उपकरण का इंजन, हाइड्रोलिक्स और पीटीओ कार्यक्षमता की पुष्टि की जाती है।'
        : 'Engines, hydraulics, and PTO attachments are verified for field readiness before deployment.'
    },
    {
      title: language === 'hi' ? 'पारदर्शी डिजिटल रसीद' : 'Clear Invoicing & Terms',
      desc: language === 'hi'
        ? 'बुकिंग के साथ स्पष्ट टैक्स इनवॉइस व कृषि किराया समझौता प्राप्त करें।'
        : 'Every confirmed booking includes an itemized invoice and rental agreement with zero surprise deductions.'
    },
    {
      title: language === 'hi' ? 'स्थानीय हब सहायता' : 'Regional Hub Support',
      desc: language === 'hi'
        ? 'खेत में तकनीकी दिक्कत आने पर नजदीकी हब से सहायता व वैकल्पिक मशीनरी उपलब्ध।'
        : 'Direct phone and field coordination support if mechanical guidance is needed on-site.'
    }
  ]

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Hero Section */}
      <Hero />

      {/* Popular Equipment Categories */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between border-b border-stone-200 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              {language === 'hi' ? 'श्रेणियां' : 'Rental Categories'}
            </span>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
              {language === 'hi' ? 'प्रमुख कृषि उपकरण श्रेणियां' : 'Browse by Equipment Category'}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-stone-500">
              {language === 'hi' ? 'अपनी फसल और कृषि चरण के अनुसार उपकरण चुनें।' : 'Select machines tailored to your specific crop phase.'}
            </p>
          </div>

          <Link
            to="/tractor"
            className="mt-2 sm:mt-0 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 hover:text-emerald-900"
          >
            <span>{language === 'hi' ? 'सभी श्रेणियां देखें' : 'View all categories'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => {
            const Icon = cat.icon
            return (
              <Link
                key={cat.id}
                to={`/tractor?category=${encodeURIComponent(cat.query)}`}
                className="group rounded-xl border border-stone-200 bg-white p-5 transition hover:border-emerald-600 hover:shadow-xs"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 transition group-hover:bg-emerald-800 group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-stone-900 group-hover:text-emerald-800 transition">
                  {cat.name}
                </h3>
                <p className="mt-1 text-xs text-stone-500 leading-relaxed">
                  {cat.desc}
                </p>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Featured Tractors & Machinery */}
      <FeatureSection />

      {/* How Rental Process Works */}
      <section id="how-it-works" className="py-12 bg-white border-y border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              {language === 'hi' ? 'सरल प्रक्रिया' : 'Simple 3-Step Process'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">
              {language === 'hi' ? 'ट्रैक्टर किराया कैसे काम करता है?' : 'How the Rental Process Works'}
            </h2>
            <p className="text-xs sm:text-sm text-stone-500">
              {language === 'hi'
                ? 'बिना किसी परेशानी के तीन आसान चरणों में अपने खेत के लिए उपकरण बुक करें।'
                : 'Rent field machinery with clear terms and zero unnecessary paperwork.'}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {steps.map((step) => (
              <div
                key={step.number}
                className="rounded-xl border border-stone-200 bg-stone-50 p-6 flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block text-2xl font-black text-emerald-800">
                    {step.number}
                  </span>
                  <h3 className="mt-3 text-base font-bold text-stone-900">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-stone-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits for Farmers */}
      <section id="benefits" className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
            {language === 'hi' ? 'किसान हित' : 'Value for Farmers'}
          </span>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            {language === 'hi' ? 'किसानों के लिए विशेष लाभ' : 'Why Rent Instead of Buying?'}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-stone-500">
            {language === 'hi'
              ? 'समय पर जुताई व कटाई पूरी करें, अपने बजट को सुरक्षित रखें।'
              : 'Complete farm operations on schedule without tying up family capital in machinery loans.'}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {farmerBenefits.map((item, idx) => (
            <div key={idx} className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
              <CheckCircle2 className="h-5 w-5 text-emerald-700" />
              <h3 className="mt-3 text-base font-bold text-stone-900">{item.title}</h3>
              <p className="mt-2 text-xs text-stone-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Trust & Safety Section */}
      <section id="trust-safety" className="py-12 bg-white border-y border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              {language === 'hi' ? 'भरोसा व सुरक्षा' : 'Trust & Reliability'}
            </span>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
              {language === 'hi' ? 'सत्यापित और सुरक्षित कृषि सेवा' : 'Standards for Every Rental'}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-stone-500">
              {language === 'hi'
                ? 'पारदर्शी नियम, पूर्व-सत्यापित मशीनरी और वास्तविक क्षेत्रीय सहायता।'
                : 'Clear operational rules, verified mechanical fitness, and responsive field coordination.'}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {trustPoints.map((pt, idx) => (
              <div key={idx} className="rounded-xl border border-stone-200 bg-stone-50 p-5">
                <ShieldCheck className="h-5 w-5 text-emerald-800" />
                <h3 className="mt-3 text-base font-bold text-stone-900">{pt.title}</h3>
                <p className="mt-2 text-xs text-stone-600 leading-relaxed">{pt.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Owner CTA Banner */}
      <Banner />

      {/* Verified Farmer & Owner Experiences */}
      <Testimonial />
    </div>
  )
}

export default Home
