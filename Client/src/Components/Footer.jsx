import { Link } from 'react-router-dom'
import { Tractor, PhoneCall, Mail, MapPin, ShieldCheck } from 'lucide-react'
import { useAppContext } from '../context/AppContext'

const Footer = () => {
  const { language = 'en', user } = useAppContext()

  const handleFooterLinkClick = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const role = String(user?.role || '').toLowerCase()
  const isOwner = role === 'owner'
  const isAdmin = ['admin', 'superadmin'].includes(role)

  return (
    <footer className="border-t border-stone-200 bg-stone-900 text-stone-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Info */}
          <div className="space-y-4">
            <Link to="/" onClick={handleFooterLinkClick} className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-800 text-white">
                <Tractor className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">TractorRental</span>
            </Link>

            <p className="text-xs leading-relaxed text-stone-400">
              {language === 'hi'
                ? 'भारतीय किसानों और ट्रैक्टर मालिकों के लिए एक समर्पित व पारदर्शी कृषि उपकरण किराया मंच।'
                : 'A transparent agricultural machinery rental platform designed for Indian farmers and equipment owners.'}
            </p>

            <div className="flex items-center gap-2 text-xs text-stone-400">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>{language === 'hi' ? 'सत्यापित फ्लीट व पारदर्शी दरें' : 'Verified Fleets & Transparent Rates'}</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-100">
              {language === 'hi' ? 'त्वरित लिंक' : 'Quick Links'}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/tractor" onClick={handleFooterLinkClick} className="hover:text-white transition">
                  {language === 'hi' ? 'सभी कृषि उपकरण' : 'Browse All Equipment'}
                </Link>
              </li>
              <li>
                <a href="/#how-it-works" className="hover:text-white transition">
                  {language === 'hi' ? 'किराया कैसे काम करता है' : 'How Rental Works'}
                </a>
              </li>
              <li>
                <a href="/#benefits" className="hover:text-white transition">
                  {language === 'hi' ? 'किसानों के लिए लाभ' : 'Benefits for Farmers'}
                </a>
              </li>
              <li>
                <a href="/#trust-safety" className="hover:text-white transition">
                  {language === 'hi' ? 'सुरक्षा व दिशानिर्देश' : 'Trust & Safety'}
                </a>
              </li>
            </ul>
          </div>

          {/* Dashboards & Portals */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-100">
              {language === 'hi' ? 'पोर्टल व डैशबोर्ड' : 'Portals & Dashboards'}
            </h4>
            <ul className="space-y-2 text-xs">
              {isOwner ? (
                <>
                  <li><Link to="/owner" onClick={handleFooterLinkClick} className="hover:text-white transition">Owner Dashboard</Link></li>
                  <li><Link to="/owner/add-tractor" onClick={handleFooterLinkClick} className="hover:text-white transition">Add Equipment</Link></li>
                  <li><Link to="/owner/manage-tractor" onClick={handleFooterLinkClick} className="hover:text-white transition">Manage Fleet</Link></li>
                </>
              ) : isAdmin ? (
                <>
                  <li><Link to="/admin/dashboard" onClick={handleFooterLinkClick} className="hover:text-white transition">Admin Dashboard</Link></li>
                  <li><Link to="/superadmin" onClick={handleFooterLinkClick} className="hover:text-white transition">SuperAdmin Console</Link></li>
                </>
              ) : (
                <>
                  <li><Link to="/mybooking" onClick={handleFooterLinkClick} className="hover:text-white transition">{language === 'hi' ? 'मेरी बुकिंग' : 'My Bookings'}</Link></li>
                  <li><Link to="/farmer/dashboard" onClick={handleFooterLinkClick} className="hover:text-white transition">{language === 'hi' ? 'किसान डैशबोर्ड' : 'Farmer Dashboard'}</Link></li>
                  <li><Link to="/owner/add-tractor" onClick={handleFooterLinkClick} className="hover:text-white transition">{language === 'hi' ? 'ट्रैक्टर मालिक बनें' : 'List as Owner'}</Link></li>
                </>
              )}
            </ul>
          </div>

          {/* Operational Support & Regions */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-100">
              {language === 'hi' ? 'सम्पर्क व सहायता' : 'Support & Hubs'}
            </h4>
            <div className="space-y-2 text-xs text-stone-400">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Sonbhadra, Varanasi, Gorakhpur, Lucknow & Punjab Hubs</span>
              </div>
              <div className="flex items-center gap-2">
                <PhoneCall className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Toll-Free Kisan Help: 1800-889-FARM</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>support@tractorrental.in</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-stone-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p>© {new Date().getFullYear()} TractorRental. All agricultural rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="text-emerald-400 font-medium">Made for Indian Agriculture</span>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
