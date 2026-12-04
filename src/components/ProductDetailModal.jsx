import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { X, Star, ShoppingBag, Plus, Minus, Check, Heart, ArrowRight } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { isProductInStock } from '../utils/productsStore'

const ProductDetailModal = ({ product, isOpen, onClose }) => {
  const { addToCart, formatPrice, toggleWishlist, isInWishlist } = useCart()
  const [selectedQty, setSelectedQty] = useState(1)
  const [selectedSizeIdx, setSelectedSizeIdx] = useState(0)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    if (product) {
      const variants = product.variants || []
      const defaultIdx = variants.findIndex((v) => v.size === product.volumeLabel)
      setSelectedSizeIdx(defaultIdx >= 0 ? defaultIdx : 0)
      setSelectedQty(1)
    }
  }, [product])

  if (!isOpen || !product) return null

  const variants = product.variants?.length
    ? product.variants
    : [{ size: product.volumeLabel || '100 ml', price: product.price, originalPrice: product.originalPrice }]
  const activeVariant = variants[selectedSizeIdx] || variants[0]
  const isFav = isInWishlist(product.id)
  const inStock = isProductInStock(product)

  const handleAdd = () => {
    if (!inStock) return
    addToCart(
      {
        ...product,
        price: activeVariant.price,
        originalPrice: activeVariant.originalPrice,
        selectedSize: activeVariant.size
      },
      selectedQty
    )
    setAdded(true)
    setTimeout(() => setAdded(false), 1800)
  }

  return (
    <div className="modal-backdrop-custom" onClick={onClose}>
      <div className="modal-panel-custom modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header-custom">
          <span className="badge rounded-pill bg-light text-secondary border fw-semibold">
            {product.categoryName}
          </span>

          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              className={`wishlist-pill-btn ${isFav ? 'active' : ''}`}
              title={isFav ? 'Remove from wishlist' : 'Save to wishlist'}
              aria-label="Toggle wishlist"
              style={{ position: 'static' }}
            >
              <Heart size={15} fill={isFav ? 'currentColor' : 'none'} />
            </button>
            <button type="button" onClick={onClose} className="icon-btn" aria-label="Close modal">
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto">
          <div className="row g-0">
            <div className="col-12 col-md-5 detail-media-col">
              <div className="detail-media">
                <img src={product.image} alt={product.name} className="img-fluid" loading="lazy" />
              </div>
            </div>

            <div className="col-12 col-md-7 p-3 p-md-4 d-flex flex-column justify-content-between gap-3">
              <div className="d-flex flex-column gap-3">
                <div className="d-flex align-items-center justify-content-between">
                  <div className="d-flex align-items-center gap-1 small">
                    <Star size={14} fill="#b08d57" color="#b08d57" />
                    <strong className="mono">{product.rating}</strong>
                    <span className="text-secondary">({product.reviewsCount})</span>
                  </div>
                  <span
                    className={`badge rounded-pill border ${
                      inStock
                        ? 'bg-success-subtle text-success border-success-subtle'
                        : 'bg-danger-subtle text-danger border-danger-subtle'
                    }`}
                  >
                    {inStock ? 'In Stock' : 'Out of Stock'}
                  </span>
                </div>

                <div>
                  <h2 className="editorial-heading h3 fw-bold mb-1">{product.name}</h2>
                  <p className="text-primary fw-semibold small mb-0">{product.concentration || product.tagline}</p>
                </div>

                <div className="d-flex align-items-baseline gap-2">
                  <span className="mono h4 fw-bold mb-0">{formatPrice(activeVariant.price)}</span>
                  {activeVariant.originalPrice && (
                    <span className="mono text-muted text-decoration-line-through small">
                      {formatPrice(activeVariant.originalPrice)}
                    </span>
                  )}
                </div>

                <p className="text-secondary small mb-0">{product.description}</p>

                <div>
                  <span className="form-label fw-semibold small d-block mb-2">Bottle Size</span>
                  <div className="d-flex flex-wrap align-items-center gap-2">
                    {variants.map((variant, idx) => (
                      <button
                        key={variant.size}
                        type="button"
                        onClick={() => setSelectedSizeIdx(idx)}
                        className={`filter-tab-btn ${selectedSizeIdx === idx ? 'active' : ''}`}
                      >
                        {variant.size} — {formatPrice(variant.price)}
                      </button>
                    ))}
                  </div>
                </div>

                {product.notes && (
                  <div className="p-3 bg-light border small">
                    <strong className="d-block text-dark mb-2 text-uppercase" style={{ fontSize: 11, letterSpacing: '0.08em' }}>
                      Olfactory Pyramid
                    </strong>
                    <div className="d-flex flex-column gap-1 text-secondary">
                      <div><strong className="text-dark">Top:</strong> {product.notes.top}</div>
                      <div><strong className="text-dark">Heart:</strong> {product.notes.heart}</div>
                      <div><strong className="text-dark">Base:</strong> {product.notes.base}</div>
                    </div>
                  </div>
                )}

                {product.longevityScore && (
                  <div>
                    <div className="d-flex justify-content-between small mb-1">
                      <span className="text-secondary">Longevity ({product.specs?.longevity})</span>
                      <span className="fw-semibold text-dark">{product.sillage} Sillage</span>
                    </div>
                    <div className="progress" style={{ height: 5 }}>
                      <div className="progress-bar" style={{ width: `${product.longevityScore}%` }} />
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-3 border-top d-flex flex-column gap-2">
                <div className="d-flex flex-wrap align-items-center gap-2 gap-sm-3">
                  <div className="qty-stepper">
                    <button
                      type="button"
                      onClick={() => setSelectedQty((q) => Math.max(1, q - 1))}
                      className="qty-btn"
                      aria-label="Decrease quantity"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="qty-val">{selectedQty}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedQty((q) => q + 1)}
                      className="qty-btn"
                      aria-label="Increase quantity"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={!inStock}
                    onClick={handleAdd}
                    className={`btn flex-grow-1 d-inline-flex align-items-center justify-content-center gap-2 ${
                      added ? 'btn-success' : 'btn-primary'
                    }`}
                  >
                    {added ? <Check size={16} /> : <ShoppingBag size={16} />}
                    <span>
                      {!inStock
                        ? 'Out of Stock'
                        : added
                        ? 'Added to Cart'
                        : `Add to Cart — ${formatPrice(activeVariant.price * selectedQty)}`}
                    </span>
                  </button>
                </div>

                <Link
                  to={`/product/${product.id}`}
                  onClick={onClose}
                  className="small fw-semibold text-uppercase text-dark d-inline-flex align-items-center gap-1 mt-1"
                  style={{ fontSize: 11, letterSpacing: '0.06em' }}
                >
                  View Full Fragrance Page <ArrowRight size={12} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductDetailModal
