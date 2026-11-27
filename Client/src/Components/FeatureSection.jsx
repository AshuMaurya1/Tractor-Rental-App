import CarCards from './CarCards'
import { useNavigate } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
import { ArrowRight, Tractor } from 'lucide-react'

const FeatureSection = () => {
  const navigate = useNavigate()
  const { tractors, language = 'en', t } = useAppContext()

  const listToDisplay = (tractors || []).filter(
    (tractor) => tractor.status === 'approved' || !tractor.status
  )

  return (
    <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-stone-200 pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
            {language === 'hi' ? 'सत्यापित कृषि उपकरण' : 'Verified Field Equipment'}
          </span>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            {t('featuredTitle')}
          </h2>
          <p className="mt-1 max-w-2xl text-xs sm:text-sm text-stone-500">
            {t('featuredSubtitle')}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            navigate('/tractor')
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-bold text-stone-800 transition hover:bg-stone-50 hover:border-emerald-700 sm:self-auto"
        >
          <span>{language === 'hi' ? 'सभी उपकरण देखें' : 'View All Equipment'}</span>
          <ArrowRight className="h-3.5 w-3.5 text-emerald-700" />
        </button>
      </div>

      {listToDisplay.length === 0 ? (
        <div className="mt-8 rounded-xl border border-stone-200 bg-white p-8 text-center">
          <Tractor className="mx-auto h-8 w-8 text-stone-400" />
          <h3 className="mt-2 text-sm font-bold text-stone-800">
            {language === 'hi' ? 'वर्तमान में कोई उपकरण उपलब्ध नहीं है' : 'No equipment currently listed'}
          </h3>
          <p className="mt-1 text-xs text-stone-500">
            {language === 'hi' ? 'कृपया कुछ देर बाद पुनः प्रयास करें या सभी उपकरण ब्राउज़ करें।' : 'Check back shortly or browse all regional fleets.'}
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
  )
}

export default FeatureSection
