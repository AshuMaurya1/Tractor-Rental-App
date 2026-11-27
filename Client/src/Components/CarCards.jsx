import { useNavigate } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
import { MapPin, CheckCircle, Clock, ArrowRight } from 'lucide-react'

const CarCards = ({ tractor }) => {
  const { currency = '₹', language = 'en' } = useAppContext()
  const navigate = useNavigate()

  if (!tractor) return null

  const price = tractor.rentalPrice ?? tractor.pricePerDay ?? 0
  const equipmentType = tractor.type || tractor.category || (language === 'hi' ? 'कृषि उपकरण' : 'Agricultural equipment')
  const equipmentLocation = [tractor.villageName, tractor.districtName, tractor.stateName]
    .filter(Boolean)
    .join(', ') || tractor.location || (language === 'hi' ? 'स्थान उपलब्ध है' : 'Location on request')

  const isAvailable = tractor.isAvailable !== false

  const handleCardClick = () => {
    navigate(`/tractor-details/${tractor._id || tractor.id}`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div
      onClick={handleCardClick}
      className="group flex cursor-pointer flex-col justify-between overflow-hidden rounded-xl border border-stone-200 bg-white shadow-xs transition hover:border-emerald-600 hover:shadow-sm"
    >
      {/* Equipment Image */}
      <div className="relative h-48 w-full overflow-hidden bg-stone-100">
        <img
          src={tractor.images?.[0] || tractor.image || '/assets/ACE_60HP.avif'}
          alt={`${tractor.brand || ''} ${tractor.model || ''}`}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-102"
          loading="lazy"
        />

        {/* Availability Badge */}
        <div className="absolute left-3 top-3">
          {isAvailable ? (
            <span className="inline-flex items-center gap-1 rounded bg-emerald-800 px-2 py-0.5 text-[11px] font-bold text-white shadow-xs">
              <CheckCircle className="h-3 w-3" />
              <span>{language === 'hi' ? 'उपलब्ध है' : 'Available'}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded bg-stone-800 px-2 py-0.5 text-[11px] font-bold text-white shadow-xs">
              <Clock className="h-3 w-3" />
              <span>{language === 'hi' ? 'किराए पर है' : 'In Field Use'}</span>
            </span>
          )}
        </div>

        {/* Pricing Badge */}
        <div className="absolute bottom-2.5 right-2.5 rounded bg-stone-900/90 px-2.5 py-1 text-white shadow-xs">
          <span className="text-sm font-bold">{currency}{Number(price).toLocaleString('en-IN')}</span>
          <span className="text-[10px] text-stone-300"> / {tractor.priceUnit || (language === 'hi' ? 'दिन' : 'Day')}</span>
        </div>
      </div>

      {/* Relevant Information */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <h3 className="text-base font-bold text-stone-900 transition-colors group-hover:text-emerald-800">
            {tractor.brand} {tractor.model}
          </h3>

          <p className="mt-0.5 text-xs font-medium text-stone-500">
            {equipmentType} {tractor.horsepower ? `· ${tractor.horsepower} HP` : ''}
          </p>

          <div className="mt-2.5 flex items-start gap-1.5 text-xs text-stone-600">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stone-400" />
            <span className="line-clamp-1">{equipmentLocation}</span>
          </div>
        </div>

        {/* Clear view-details button */}
        <div className="mt-4 pt-3 border-t border-stone-100">
          <button
            type="button"
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 py-2 text-xs font-bold text-stone-800 transition hover:bg-emerald-800 hover:text-white hover:border-emerald-800"
          >
            <span>{language === 'hi' ? 'विवरण देखें' : 'View Details'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default CarCards
