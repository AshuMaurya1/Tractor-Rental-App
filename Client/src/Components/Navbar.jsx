import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
import { toast } from 'react-hot-toast'
import { Tractor, Menu, X, Globe, Search, PlusCircle, User, LogOut, LayoutDashboard, CalendarCheck } from 'lucide-react'
import VoiceSearchButton from './VoiceSearchButton'

const Navbar = () => {
  const { setShowLogin, setToken, setUser, user, logout, isOwner, axios, setIsOwner, language, toggleLanguage, t } = useAppContext()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const [navSearch, setNavSearch] = useState('')
  const navigate = useNavigate()

  const role = String(user?.role || '').toLowerCase()
  const effectiveIsOwner = Boolean(isOwner || role === 'owner')
  const isAdmin = ['admin', 'superadmin'].includes(role)
  const isFarmer = !effectiveIsOwner && !isAdmin && Boolean(user)

  const handleNavSearch = (e, voiceQuery = null) => {
    if (e && e.preventDefault) e.preventDefault()
    const query = voiceQuery !== null ? voiceQuery : navSearch
    if (query && query.trim()) {
      navigate(`/tractor?search=${encodeURIComponent(query.trim())}`)
      setNavSearch('')
    }
  }

  const changeRole = async () => {
    if (!user) {
      setShowLogin(true)
      return
    }

    try {
      const { data } = await axios.post('/api/owner/change-role')
      if (data.success) {
        if (data.token) {
          setToken(data.token)
          localStorage.setItem('token', data.token)
        }
        if (data.user) {
          setUser(data.user)
        }
        setIsOwner(true)
        localStorage.setItem('isOwner', 'true')
        toast.success(language === 'hi' ? 'आप फ्लीट पार्टनर बन गए हैं!' : 'You are now registered as an Equipment Owner!')
        navigate('/owner')
      } else {
        toast.error(data.message || 'Unable to change role')
      }
    } catch (error) {
      const message = error.response?.data?.message || (language === 'hi'
        ? 'मालिक प्रोफ़ाइल सक्रिय नहीं हो सकी।'
        : 'Owner access could not be enabled.')
      toast.error(message)
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand identity */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-700 transition hover:bg-stone-50 md:hidden"
            aria-label="Toggle Navigation"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-800 text-white shadow-xs">
              <Tractor className="h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold leading-none tracking-tight text-stone-900">
                TractorRental
              </span>
              <span className="mt-1 text-[11px] font-semibold text-emerald-800">
                {language === 'hi' ? 'कृषि उपकरण किराया' : 'Farm Equipment Rentals'}
              </span>
            </div>
          </Link>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden items-center gap-1 text-sm font-semibold text-stone-700 md:flex">
          <Link
            to="/"
            className={`rounded-lg px-3 py-2 transition ${location.pathname === '/' ? 'text-emerald-800 font-bold' : 'hover:text-stone-900 hover:bg-stone-50'}`}
          >
            {language === 'hi' ? 'मुख्य पृष्ठ' : 'Home'}
          </Link>
          <Link
            to="/tractor"
            className={`rounded-lg px-3 py-2 transition ${location.pathname.startsWith('/tractor') ? 'text-emerald-800 font-bold' : 'hover:text-stone-900 hover:bg-stone-50'}`}
          >
            {language === 'hi' ? 'सभी उपकरण' : 'All Equipment'}
          </Link>
          <a
            href="/#how-it-works"
            className="rounded-lg px-3 py-2 transition hover:bg-stone-50 hover:text-stone-900"
          >
            {language === 'hi' ? 'किराया प्रक्रिया' : 'How It Works'}
          </a>
          {isFarmer && (
            <Link
              to="/mybooking"
              className={`rounded-lg px-3 py-2 transition ${location.pathname === '/mybooking' ? 'text-emerald-800 font-bold' : 'hover:text-stone-900 hover:bg-stone-50'}`}
            >
              {language === 'hi' ? 'मेरी बुकिंग' : 'My Bookings'}
            </Link>
          )}
        </nav>

        {/* Search bar & Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <form
            onSubmit={handleNavSearch}
            className="hidden items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs text-stone-800 transition focus-within:border-emerald-600 focus-within:bg-white lg:flex"
          >
            <Search className="h-3.5 w-3.5 text-stone-400 shrink-0" />
            <input
              type="text"
              value={navSearch}
              onChange={(e) => setNavSearch(e.target.value)}
              placeholder={language === 'hi' ? 'ट्रैक्टर, रोटावेटर खोजें...' : 'Search tractor, brand...'}
              className="w-32 border-0 bg-transparent text-xs text-stone-800 placeholder:text-stone-400 focus:outline-none xl:w-44"
            />
            <VoiceSearchButton
              onResult={(transcript) => handleNavSearch(null, transcript)}
              className="p-0.5 text-stone-500 hover:text-emerald-700"
            />
          </form>

          {/* Bilingual Switcher */}
          <button
            type="button"
            onClick={toggleLanguage}
            className="flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 transition hover:border-stone-300 hover:bg-stone-50"
            title="Switch Language / भाषा बदलें"
          >
            <Globe className="h-3.5 w-3.5 text-emerald-700" />
            <span>{language === 'en' ? 'हिन्दी' : 'English'}</span>
          </button>

          {/* Role CTA / Dashboards */}
          {!user ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => { setShowLogin(true) }}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-emerald-700 px-3 py-1.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-50"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                <span>{language === 'hi' ? 'उपकरण लिस्ट करें' : 'List Equipment'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowLogin(true)}
                className="rounded-lg bg-emerald-800 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-900"
              >
                {t('login')}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              {isAdmin ? (
                <Link
                  to="/admin/dashboard"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-stone-800"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{language === 'hi' ? 'एडमिन कंसोल' : 'Admin Console'}</span>
                </Link>
              ) : effectiveIsOwner ? (
                <Link
                  to="/owner"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-900"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{language === 'hi' ? 'मालिक डैशबोर्ड' : 'Owner Dashboard'}</span>
                </Link>
              ) : (
                <Link
                  to="/farmer/dashboard"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-900"
                >
                  <CalendarCheck className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{language === 'hi' ? 'किसान डैशबोर्ड' : 'Dashboard'}</span>
                </Link>
              )}

              <button
                type="button"
                onClick={logout}
                title={language === 'hi' ? 'लॉग आउट' : 'Logout'}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-600 transition hover:bg-rose-50 hover:text-rose-700"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {open && (
        <div className="border-t border-stone-200 bg-white px-4 py-4 md:hidden space-y-3">
          <form onSubmit={handleNavSearch} className="flex items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm">
            <Search className="h-4 w-4 text-stone-400" />
            <input
              type="text"
              value={navSearch}
              onChange={(e) => setNavSearch(e.target.value)}
              placeholder={language === 'hi' ? 'ट्रैक्टर खोजें...' : 'Search equipment...'}
              className="w-full bg-transparent text-sm text-stone-800 focus:outline-none"
            />
          </form>

          <div className="flex flex-col space-y-1">
            <Link
              to="/"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-stone-800 hover:bg-stone-50"
            >
              {language === 'hi' ? 'मुख्य पृष्ठ' : 'Home'}
            </Link>
            <Link
              to="/tractor"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-stone-800 hover:bg-stone-50"
            >
              {language === 'hi' ? 'सभी उपकरण' : 'All Equipment'}
            </Link>
            <a
              href="/#how-it-works"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-stone-800 hover:bg-stone-50"
            >
              {language === 'hi' ? 'किराया प्रक्रिया' : 'How It Works'}
            </a>
            {isFarmer && (
              <Link
                to="/mybooking"
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-stone-800 hover:bg-stone-50"
              >
                {language === 'hi' ? 'मेरी बुकिंग' : 'My Bookings'}
              </Link>
            )}
          </div>

          <div className="border-t border-stone-200 pt-3 flex flex-col gap-2">
            {!user ? (
              <>
                <button
                  type="button"
                  onClick={() => { setOpen(false); setShowLogin(true) }}
                  className="w-full rounded-lg bg-emerald-800 py-2.5 text-center text-sm font-bold text-white"
                >
                  {t('login')} / {language === 'hi' ? 'साइन अप' : 'Sign Up'}
                </button>
                <button
                  type="button"
                  onClick={() => { setOpen(false); setShowLogin(true) }}
                  className="w-full rounded-lg border border-emerald-700 py-2 text-center text-sm font-bold text-emerald-800"
                >
                  {language === 'hi' ? 'अपना उपकरण लिस्ट करें' : 'List Your Equipment'}
                </button>
              </>
            ) : (
              <>
                {isAdmin ? (
                  <Link
                    to="/admin/dashboard"
                    onClick={() => setOpen(false)}
                    className="w-full rounded-lg bg-stone-900 py-2.5 text-center text-sm font-bold text-white"
                  >
                    {language === 'hi' ? 'एडमिन कंसोल' : 'Admin Console'}
                  </Link>
                ) : effectiveIsOwner ? (
                  <Link
                    to="/owner"
                    onClick={() => setOpen(false)}
                    className="w-full rounded-lg bg-emerald-800 py-2.5 text-center text-sm font-bold text-white"
                  >
                    {language === 'hi' ? 'मालिक डैशबोर्ड' : 'Owner Dashboard'}
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/farmer/dashboard"
                      onClick={() => setOpen(false)}
                      className="w-full rounded-lg bg-emerald-800 py-2.5 text-center text-sm font-bold text-white"
                    >
                      {language === 'hi' ? 'किसान डैशबोर्ड' : 'Farmer Dashboard'}
                    </Link>
                    <button
                      type="button"
                      onClick={() => { setOpen(false); changeRole(); }}
                      className="w-full rounded-lg border border-stone-300 py-2 text-center text-sm font-semibold text-stone-700"
                    >
                      {language === 'hi' ? 'ट्रैक्टर मालिक बनें' : 'Become an Equipment Owner'}
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => { setOpen(false); logout(); }}
                  className="w-full rounded-lg border border-rose-200 bg-rose-50 py-2 text-center text-sm font-semibold text-rose-700"
                >
                  {language === 'hi' ? 'लॉग आउट' : 'Logout'}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
