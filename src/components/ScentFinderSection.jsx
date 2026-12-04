import { useState, useMemo } from 'react'
import { Sparkles, ShoppingBag, Check, Eye, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useProducts } from '../utils/productsStore'
import { useCart } from '../context/CartContext'

const OCCASIONS = [
  { id: 'daily', label: 'Daily & Office' },
  { id: 'evening', label: 'Evening & Date Night' },
  { id: 'summer', label: 'Warm Weather & Travel' },
  { id: 'gifting', label: 'Luxury Gifting' }
]

const PROFILES = [
  { id: 'woody-oud', label: 'Woody & Smoky' },
  { id: 'fresh-citrus', label: 'Fresh & Citrus' },
  { id: 'floral', label: 'Floral & Velvet' },
  { id: 'oriental-amber', label: 'Warm Vanilla & Amber' }
]

const ScentFinderSection = ({ onQuickView }) => {
  const { addToCart, formatPrice } = useCart()
  const products = useProducts()
  const [occasion, setOccasion] = useState('evening')
  const [profile, setProfile] = useState('woody-oud')
  const [addedId, setAddedId] = useState(null)

  const matchedProduct = useMemo(() => {
    if (products.length === 0) return null
    if (occasion === 'gifting') {
      return products.find((p) => p.category === 'gift-sets') || products[0]
    }
    const exact = products.find((p) => p.category === profile)
    if (exact) return exact

    if (occasion === 'daily' || occasion === 'summer') {
      return products.find((p) => p.category === 'fresh-citrus') || products[1] || products[0]
    }
    return products[0]
  }, [products, occasion, profile])

  if (!matchedProduct) return null

  const handleAdd = () => {
    addToCart(matchedProduct, 1)
    setAddedId(matchedProduct.id)
    setTimeout(() => setAddedId(null), 1500)
  }

  return (
    <section className="pb-5 pt-2">
      <div className="container">
        <div className="scent-finder-wrap">
          <div className="row g-4 align-items-center">
            {/* Left: Interactive Selector */}
            <div className="col-12 col-lg-6">
              <span className="eyebrow-label mb-2">
                <Sparkles size={12} className="me-1" /> Fragrance Finder
              </span>
              <h2 className="editorial-heading h1 mb-2">Find Your Signature Scent</h2>
              <p className="text-secondary small mb-4" style={{ maxWidth: 460 }}>
                Select your occasion and scent preference to discover the Velora bottle crafted for your mood.
              </p>

              <div className="mb-3">
                <span className="d-block text-uppercase fw-bold text-secondary mb-2" style={{ fontSize: 11, letterSpacing: '0.08em' }}>
                  1. Choose Occasion
                </span>
                <div className="d-flex flex-wrap gap-2">
                  {OCCASIONS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setOccasion(item.id)}
                      className={`filter-tab-btn ${occasion === item.id ? 'active' : ''}`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="d-block text-uppercase fw-bold text-secondary mb-2" style={{ fontSize: 11, letterSpacing: '0.08em' }}>
                  2. Preferred Scent Profile
                </span>
                <div className="d-flex flex-wrap gap-2">
                  {PROFILES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setProfile(item.id)
                        if (occasion === 'gifting') setOccasion('daily')
                      }}
                      className={`filter-tab-btn ${occasion !== 'gifting' && profile === item.id ? 'active' : ''}`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Live Matched Perfume Recommendation */}
            <div className="col-12 col-lg-6">
              <div key={matchedProduct.id} className="scent-match-card">
                <div className="row g-3 align-items-center">
                  <div className="col-12 col-sm-5">
                    <div
                      className="scent-match-media"
                      onClick={() => onQuickView && onQuickView(matchedProduct)}
                    >
                      <img src={matchedProduct.image} alt={matchedProduct.name} className="scent-match-img" loading="lazy" />
                    </div>
                  </div>

                  <div className="col-12 col-sm-7">
                    <span className="eyebrow-label mb-1">Recommended Match</span>
                    <h3 className="editorial-heading h3 mb-1">{matchedProduct.name}</h3>
                    <p className="text-secondary small mb-2">
                      {matchedProduct.concentration} • {matchedProduct.volumeLabel}
                    </p>
                    <p className="small text-secondary mb-3">{matchedProduct.description}</p>

                    <div className="p-2 mb-3 bg-light border small">
                      <strong className="d-block text-dark" style={{ fontSize: 11, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                        Olfactory Notes
                      </strong>
                      <span className="text-secondary">{matchedProduct.notesSummary}</span>
                    </div>

                    <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
                      <strong className="mono fs-5">{formatPrice(matchedProduct.price)}</strong>

                      <div className="d-flex gap-2">
                        <button
                          type="button"
                          onClick={() => onQuickView && onQuickView(matchedProduct)}
                          className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1"
                        >
                          <Eye size={14} /> Details
                        </button>
                        <button
                          type="button"
                          onClick={handleAdd}
                          className={`btn btn-sm d-inline-flex align-items-center gap-1 ${
                            addedId === matchedProduct.id ? 'btn-success' : 'btn-primary'
                          }`}
                        >
                          {addedId === matchedProduct.id ? <Check size={14} /> : <ShoppingBag size={14} />}
                          <span>{addedId === matchedProduct.id ? 'Added' : 'Add to Cart'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-2 border-top d-flex justify-content-between align-items-center small">
                  <span className="text-secondary">Longevity: <strong className="text-dark">{matchedProduct.specs?.longevity}</strong></span>
                  <Link to="/products" className="fw-semibold text-uppercase text-dark d-inline-flex align-items-center gap-1" style={{ fontSize: 11, letterSpacing: '0.06em' }}>
                    Explore All <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default ScentFinderSection
