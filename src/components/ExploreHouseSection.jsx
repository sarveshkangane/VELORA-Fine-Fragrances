import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Eye, ShoppingBag, Check, Sparkles } from 'lucide-react'
import { useProducts } from '../utils/productsStore'
import { useCart } from '../context/CartContext'

const COLLECTIONS = [
  {
    id: 'men',
    title: "Men's Fragrances",
    subtitle: 'Woody, Crisp & Fresh EDPs',
    description: 'Bold smoked oud, crisp Calabrian bergamot, and warm sandalwood composed for day-to-evening confidence.',
    notes: ['Saffron', 'Bergamot', 'Sandalwood', 'Vetiver'],
    to: '/products?gender=men',
    image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80',
    filterFn: (p) => p.gender === 'men'
  },
  {
    id: 'women',
    title: "Women's Fragrances",
    subtitle: 'Floral, Velvet Rose & Amber',
    description: 'Hand-harvested Damask rose, night-blooming jasmine, and Madagascar vanilla layered with sheer skin musk.',
    notes: ['Damask Rose', 'Jasmine', 'Vanilla', 'Peony'],
    to: '/products?gender=women',
    image: 'https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=800&q=80',
    filterFn: (p) => p.gender === 'women'
  },
  {
    id: 'woody-oud',
    title: 'Woody & Oud',
    subtitle: 'Rich Evening Signatures',
    description: 'Deep resinous agarwood, Atlas cedarwood, and spicy black pepper for an enduring signature trail.',
    notes: ['Smoked Oud', 'Cedarwood', 'Black Pepper', 'Amber'],
    to: '/products?category=woody-oud',
    image: 'https://images.unsplash.com/photo-1563170352-ba54fb431add?auto=format&fit=crop&w=800&q=80',
    filterFn: (p) => p.category === 'woody-oud'
  },
  {
    id: 'gift-sets',
    title: 'Discovery Sets',
    subtitle: 'Travel Sprays & Gift Boxes',
    description: 'Curated glass atomizer coffrets and travel-ready sprays ideal for scent layering or refined gifting.',
    notes: ['5 x 10ml', 'Travel Ready', 'Gift Box', 'Layering'],
    to: '/products?category=gift-sets',
    image: 'https://images.unsplash.com/photo-1618994492420-b4f4d6b4890c?auto=format&fit=crop&w=800&q=80',
    filterFn: (p) => p.category === 'gift-sets'
  }
]

const ExploreHouseSection = ({ onQuickView }) => {
  const { addToCart, formatPrice } = useCart()
  const products = useProducts()
  const [activeId, setActiveId] = useState('men')
  const [activeNote, setActiveNote] = useState(null)
  const [addedId, setAddedId] = useState(null)

  const activeCollection = COLLECTIONS.find((c) => c.id === activeId) || COLLECTIONS[0]
  const collectionProducts = products.filter(activeCollection.filterFn)

  const displayedProducts = activeNote
    ? collectionProducts.filter((p) => {
        const text = `${p.tagline} ${p.notesSummary} ${p.description} ${(p.features || []).join(' ')}`.toLowerCase()
        return text.includes(activeNote.toLowerCase())
      })
    : collectionProducts

  const previewList = displayedProducts.length > 0 ? displayedProducts : collectionProducts

  const handleSelectCollection = (id) => {
    setActiveId(id)
    setActiveNote(null)
  }

  const handleAdd = (e, product) => {
    e.stopPropagation()
    addToCart(product, 1)
    setAddedId(product.id)
    setTimeout(() => setAddedId(null), 1500)
  }

  return (
    <section className="py-5">
      <div className="container">
        <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-4">
          <div>
            <span className="eyebrow-label mb-1">Collections</span>
            <h2 className="editorial-heading h2 mb-0">Explore the House</h2>
          </div>
          <Link to="/products" className="small fw-semibold text-uppercase text-dark" style={{ letterSpacing: '0.08em' }}>
            View All Fragrances →
          </Link>
        </div>

        {/* Interactive Collection Cards */}
        <div className="row g-3 g-md-4">
          {COLLECTIONS.map((col, idx) => {
            const isActive = col.id === activeId
            const count = products.filter(col.filterFn).length
            return (
              <div key={col.id} className="col-12 col-sm-6 col-lg-3">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => handleSelectCollection(col.id)}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleSelectCollection(col.id)}
                  className={`explore-card ${isActive ? 'active' : ''}`}
                >
                  <div className="explore-card-media">
                    <img src={col.image} alt={col.title} className="explore-card-img" loading="lazy" />
                    <span className="explore-card-index mono">0{idx + 1}</span>
                    <span className="explore-card-count">{count} Scents</span>
                  </div>

                  <div className="explore-card-body">
                    <div>
                      <h3 className="editorial-heading h4 mb-1">{col.title}</h3>
                      <p className="text-secondary small mb-0">{col.subtitle}</p>
                    </div>

                    <div className="d-flex align-items-center justify-content-between pt-2 border-top">
                      <span className="small fw-semibold text-uppercase" style={{ fontSize: 11, letterSpacing: '0.06em' }}>
                        {isActive ? 'Previewing' : 'Preview'}
                      </span>
                      <Link
                        to={col.to}
                        onClick={(e) => e.stopPropagation()}
                        className="small fw-semibold text-uppercase d-inline-flex align-items-center gap-1"
                        style={{ fontSize: 11, letterSpacing: '0.06em', color: isActive ? 'var(--accent)' : 'var(--text)' }}
                      >
                        Shop Now <ArrowRight size={13} />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Live Interactive Collection Spotlight Panel */}
        <div key={activeCollection.id} className="explore-spotlight mt-4">
          <div className="row g-4 align-items-center">
            <div className="col-12 col-lg-5">
              <span className="eyebrow-label mb-1">
                <Sparkles size={12} className="me-1" /> Collection Spotlight
              </span>
              <h3 className="editorial-heading h2 mb-2">{activeCollection.title}</h3>
              <p className="text-secondary small mb-3">{activeCollection.description}</p>

              <div className="mb-3">
                <span className="d-block text-uppercase fw-semibold text-secondary mb-2" style={{ fontSize: 10, letterSpacing: '0.1em' }}>
                  Filter by Key Note
                </span>
                <div className="d-flex flex-wrap gap-2">
                  {activeCollection.notes.map((note) => (
                    <button
                      key={note}
                      type="button"
                      onClick={() => setActiveNote(activeNote === note ? null : note)}
                      className={`filter-tab-btn ${activeNote === note ? 'active' : ''}`}
                      style={{ padding: '5px 12px', fontSize: 11 }}
                    >
                      {note}
                    </button>
                  ))}
                </div>
              </div>

              <Link
                to={activeCollection.to}
                className="btn btn-primary d-inline-flex align-items-center gap-2"
              >
                Shop {activeCollection.title} <ArrowRight size={15} />
              </Link>
            </div>

            <div className="col-12 col-lg-7">
              <div className="row g-3">
                {previewList.slice(0, 3).map((item) => (
                  <div key={item.id} className="col-12 col-sm-6 col-md-4">
                    <div
                      className="spotlight-item-card"
                      onClick={() => onQuickView && onQuickView(item)}
                    >
                      <div className="spotlight-item-img-wrap">
                        <img src={item.image} alt={item.name} className="spotlight-item-img" loading="lazy" />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            onQuickView && onQuickView(item)
                          }}
                          className="spotlight-quick-btn"
                          title="Quick View"
                          aria-label={`Quick view ${item.name}`}
                        >
                          <Eye size={13} />
                        </button>
                      </div>

                      <div className="p-2 d-flex flex-column gap-1 flex-grow-1 justify-content-between">
                        <div>
                          <h4 className="editorial-heading h6 fw-bold mb-0">{item.name}</h4>
                          <p className="text-secondary mb-1" style={{ fontSize: 11 }}>
                            {item.volumeLabel} • {item.notesSummary}
                          </p>
                        </div>

                        <div className="d-flex align-items-center justify-content-between pt-2 border-top">
                          <strong className="mono small">{formatPrice(item.price)}</strong>
                          <button
                            type="button"
                            onClick={(e) => handleAdd(e, item)}
                            className={`btn btn-sm py-1 px-2 d-inline-flex align-items-center gap-1 ${
                              addedId === item.id ? 'btn-success' : 'btn-primary'
                            }`}
                            style={{ fontSize: 11 }}
                          >
                            {addedId === item.id ? <Check size={12} /> : <ShoppingBag size={12} />}
                            <span>{addedId === item.id ? 'Added' : 'Add'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default ExploreHouseSection
