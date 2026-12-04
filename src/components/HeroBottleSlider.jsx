import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, ShoppingBag, Check, Rotate3d } from 'lucide-react'
import { useProducts } from '../utils/productsStore'
import { useCart } from '../context/CartContext'

const BOTTLE_STYLES = {
  'prod-1': {
    glassBg: 'linear-gradient(135deg, rgba(45, 32, 24, 0.78), rgba(20, 14, 10, 0.92))',
    glassBorder: 'rgba(176, 141, 87, 0.45)',
    liquidBg: 'linear-gradient(180deg, rgba(180, 110, 42, 0.75) 0%, rgba(112, 58, 16, 0.95) 100%)',
    capBg: 'linear-gradient(90deg, #8c6b35 0%, #e5c98d 45%, #9f7a3d 100%)',
    labelBg: '#141210',
    labelText: '#f5efe6',
    labelAccent: '#d6b376',
    width: 144,
    height: 186,
    radius: '6px'
  },
  'prod-2': {
    glassBg: 'linear-gradient(135deg, rgba(224, 242, 254, 0.72), rgba(147, 197, 253, 0.5))',
    glassBorder: 'rgba(59, 130, 246, 0.35)',
    liquidBg: 'linear-gradient(180deg, rgba(56, 189, 248, 0.45) 0%, rgba(14, 116, 144, 0.72) 100%)',
    capBg: 'linear-gradient(90deg, #94a3b8 0%, #f1f5f9 50%, #64748b 100%)',
    labelBg: '#ffffff',
    labelText: '#0f172a',
    labelAccent: '#0369a1',
    width: 138,
    height: 192,
    radius: '12px'
  },
  'prod-5': {
    glassBg: 'linear-gradient(135deg, rgba(255, 228, 230, 0.78), rgba(253, 164, 175, 0.45))',
    glassBorder: 'rgba(225, 29, 72, 0.28)',
    liquidBg: 'linear-gradient(180deg, rgba(251, 113, 133, 0.45) 0%, rgba(190, 18, 60, 0.68) 100%)',
    capBg: 'linear-gradient(90deg, #b77b82 0%, #f7d6da 50%, #9f6068 100%)',
    labelBg: '#fffaf8',
    labelText: '#4c0519',
    labelAccent: '#9f1239',
    width: 152,
    height: 172,
    radius: '18px'
  },
  'prod-6': {
    glassBg: 'linear-gradient(135deg, rgba(254, 243, 199, 0.72), rgba(245, 158, 11, 0.42))',
    glassBorder: 'rgba(180, 83, 9, 0.35)',
    liquidBg: 'linear-gradient(180deg, rgba(245, 158, 11, 0.55) 0%, rgba(146, 64, 14, 0.85) 100%)',
    capBg: 'linear-gradient(90deg, #3b2618 0%, #6b472f 48%, #29180d 100%)',
    labelBg: '#fdf8ee',
    labelText: '#29180d',
    labelAccent: '#b45309',
    width: 146,
    height: 184,
    radius: '8px'
  },
  'prod-4': {
    glassBg: 'linear-gradient(135deg, rgba(71, 85, 105, 0.65), rgba(15, 23, 42, 0.88))',
    glassBorder: 'rgba(148, 163, 184, 0.4)',
    liquidBg: 'linear-gradient(180deg, rgba(100, 116, 139, 0.55) 0%, rgba(30, 41, 59, 0.88) 100%)',
    capBg: 'linear-gradient(90deg, #27272a 0%, #71717a 48%, #18181b 100%)',
    labelBg: '#18181b',
    labelText: '#f4f4f5',
    labelAccent: '#b08d57',
    width: 140,
    height: 190,
    radius: '4px'
  }
}

const SLIDE_PRODUCT_IDS = ['prod-1', 'prod-2', 'prod-5', 'prod-6', 'prod-4']

const HeroBottleSlider = ({ onQuickView }) => {
  const { addToCart, formatPrice } = useCart()
  const products = useProducts()
  const matchedSlides = SLIDE_PRODUCT_IDS
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean)
  const slides = matchedSlides.length > 0 ? matchedSlides : products.slice(0, 5)

  const [activeIndex, setActiveIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [addedId, setAddedId] = useState(null)
  const [tilt, setTilt] = useState({ x: -6, y: -14 })

  // Auto-advance slider every 4 seconds unless hovered
  useEffect(() => {
    if (isPaused || slides.length <= 1) return
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length)
    }, 4000)
    return () => clearInterval(timer)
  }, [isPaused, slides.length])

  const safeIndex = slides.length > 0 ? activeIndex % slides.length : 0
  const activeProduct = slides[safeIndex] || slides[0]
  if (!activeProduct) return null
  const bottleStyle = BOTTLE_STYLES[activeProduct.id] || BOTTLE_STYLES['prod-1']

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length)
  }

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length)
  }

  const handlePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const relX = (e.clientX - rect.left) / rect.width - 0.5
    const relY = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({
      x: Math.round(-relY * 18),
      y: Math.round(relX * 42)
    })
  }

  const handlePointerLeave = () => {
    setTilt({ x: -6, y: -14 })
    setIsPaused(false)
  }

  const handleAdd = () => {
    addToCart(activeProduct, 1)
    setAddedId(activeProduct.id)
    setTimeout(() => setAddedId(null), 1500)
  }

  return (
    <div
      className="hero-3d-card"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={handlePointerLeave}
    >
      {/* Top Bar */}
      <div className="d-flex align-items-center justify-content-between mb-2">
        <span className="eyebrow-label" style={{ fontSize: 10 }}>
          {activeProduct.badge || 'Signature'} • 0{activeIndex + 1} / 0{slides.length}
        </span>
        <span className="d-inline-flex align-items-center gap-1 text-secondary" style={{ fontSize: 11 }}>
          <Rotate3d size={13} /> Move cursor to rotate
        </span>
      </div>

      {/* Interactive 3D Bottle Stage */}
      <div
        className="bottle-3d-stage"
        onMouseMove={handlePointerMove}
        onTouchMove={(e) => {
          if (e.touches?.[0]) handlePointerMove(e.touches[0])
        }}
        onClick={() => onQuickView && onQuickView(activeProduct)}
        title="Click to inspect fragrance details"
      >
        {/* Previous / Next Slide Controls */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            handlePrev()
          }}
          className="bottle-nav-btn left"
          aria-label="Previous perfume bottle"
        >
          <ChevronLeft size={18} />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            handleNext()
          }}
          className="bottle-nav-btn right"
          aria-label="Next perfume bottle"
        >
          <ChevronRight size={18} />
        </button>

        {/* 3D Bottle Perspective Wrapper */}
        <div key={activeProduct.id} className="bottle-3d-scene bottle-slide-enter">
          <div
            className="bottle-3d-rig"
            style={{
              transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`
            }}
          >
            {/* Cap */}
            <div className="bottle-cap" style={{ background: bottleStyle.capBg }}>
              <div className="bottle-cap-top" />
            </div>

            {/* Metallic Collar */}
            <div className="bottle-collar" style={{ background: bottleStyle.capBg }} />

            {/* Glass Body */}
            <div
              className="bottle-body"
              style={{
                width: bottleStyle.width,
                height: bottleStyle.height,
                borderRadius: bottleStyle.radius,
                background: bottleStyle.glassBg,
                borderColor: bottleStyle.glassBorder
              }}
            >
              {/* Atomizer Tube */}
              <div className="bottle-tube" />

              {/* Perfume Liquid */}
              <div
                className="bottle-liquid"
                style={{
                  background: bottleStyle.liquidBg,
                  borderRadius: `0 0 ${bottleStyle.radius} ${bottleStyle.radius}`
                }}
              />

              {/* Glass Shine & 3D Edge */}
              <div className="bottle-gloss" />
              <div
                className="bottle-side-depth"
                style={{
                  background: bottleStyle.glassBg,
                  borderColor: bottleStyle.glassBorder,
                  borderRadius: bottleStyle.radius
                }}
              />

              {/* Front Embossed Label */}
              <div
                className="bottle-label"
                style={{
                  backgroundColor: bottleStyle.labelBg,
                  color: bottleStyle.labelText,
                  borderColor: bottleStyle.labelAccent
                }}
              >
                <span className="bottle-label-brand" style={{ color: bottleStyle.labelAccent }}>
                  VELORA
                </span>
                <strong className="bottle-label-name">{activeProduct.name.replace('Velora ', '')}</strong>
                <span className="bottle-label-meta">
                  {activeProduct.volumeLabel} • EDP
                </span>
              </div>
            </div>
          </div>

          <div className="bottle-pedestal-shadow" />
        </div>
      </div>

      {/* Interactive Range Slider + Bottle Selector */}
      <div className="mt-3 mb-3">
        <div className="d-flex align-items-center justify-content-between small text-secondary mb-1">
          <span className="text-uppercase fw-semibold" style={{ fontSize: 10, letterSpacing: '0.1em' }}>
            Slide to Switch Bottle
          </span>
          <span className="mono" style={{ fontSize: 11 }}>
            0{activeIndex + 1} / 0{slides.length}
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={slides.length - 1}
          step={1}
          value={activeIndex}
          onChange={(e) => setActiveIndex(Number(e.target.value))}
          className="bottle-range-slider"
          aria-label="Slide between 3D perfume bottles"
        />

        <div className="d-flex align-items-center gap-2 mt-2">
          {slides.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`bottle-slider-pill ${idx === activeIndex ? 'active' : ''}`}
              aria-label={`Select ${item.name}`}
            >
              <span className="bottle-slider-bar" />
              <span className="bottle-slider-name">{item.name.replace('Velora ', '')}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Active Perfume Info & CTA */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 pt-3 border-top">
        <div>
          <span className="eyebrow-label mb-1">{activeProduct.concentration}</span>
          <h2 className="editorial-heading h4 mb-0">{activeProduct.name}</h2>
          <p className="text-secondary small mb-1">{activeProduct.notesSummary}</p>
          <span className="mono fw-bold fs-5 text-dark">{formatPrice(activeProduct.price)}</span>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className={`btn px-3 py-2 d-inline-flex align-items-center justify-content-center gap-2 ${
            addedId === activeProduct.id ? 'btn-success' : 'btn-primary'
          }`}
        >
          {addedId === activeProduct.id ? <Check size={15} /> : <ShoppingBag size={15} />}
          <span>{addedId === activeProduct.id ? 'Added' : 'Add to Cart'}</span>
        </button>
      </div>
    </div>
  )
}

export default HeroBottleSlider
