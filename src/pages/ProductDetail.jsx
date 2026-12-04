import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Star, ShoppingBag, Check, Heart, Plus, Minus, ShieldCheck, Truck } from 'lucide-react'
import { useProducts, isProductInStock } from '../utils/productsStore'
import { useCart } from '../context/CartContext'
import ProductCard from '../components/ProductCard'
import ProductDetailModal from '../components/ProductDetailModal'

const ProductDetail = () => {
  const { id } = useParams()
  const { addToCart, formatPrice, toggleWishlist, isInWishlist } = useCart()
  const products = useProducts()

  const product = products.find((p) => p.id === id) || products[0]
  const inStock = isProductInStock(product)
  const variants = product.variants?.length
    ? product.variants
    : [{ size: product.volumeLabel || '100 ml', price: product.price, originalPrice: product.originalPrice }]

  const [selectedSizeIdx, setSelectedSizeIdx] = useState(0)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const [quickViewProduct, setQuickViewProduct] = useState(null)

  useEffect(() => {
    const defaultIdx = variants.findIndex((v) => v.size === product.volumeLabel)
    setSelectedSizeIdx(defaultIdx >= 0 ? defaultIdx : 0)
    setQty(1)
    setAdded(false)
  }, [id, product.volumeLabel]) // eslint-disable-line react-hooks/exhaustive-deps

  const activeVariant = variants[selectedSizeIdx] || variants[0]
  const isFav = isInWishlist(product.id)

  const handleAdd = () => {
    addToCart(
      {
        ...product,
        price: activeVariant.price,
        originalPrice: activeVariant.originalPrice,
        selectedSize: activeVariant.size
      },
      qty
    )
    setAdded(true)
    setTimeout(() => setAdded(false), 1800)
  }

  const relatedProducts = products.filter(
    (p) => p.id !== product.id && (p.category === product.category || p.gender === product.gender)
  ).slice(0, 4)

  return (
    <main className="page-section">
      <div className="container">
        <nav aria-label="breadcrumb" className="mb-4 small">
          <ol className="breadcrumb mb-0">
            <li className="breadcrumb-item"><Link to="/">Home</Link></li>
            <li className="breadcrumb-item"><Link to="/products">Fragrances</Link></li>
            <li className="breadcrumb-item active" aria-current="page">{product.name}</li>
          </ol>
        </nav>

        <div className="row g-4 g-lg-5 align-items-start mb-5">
          <div className="col-12 col-lg-6">
            <div className="border bg-light p-4 text-center position-relative">
              <img
                src={product.image}
                alt={product.name}
                className="img-fluid"
                style={{ maxHeight: 460, objectFit: 'cover' }}
              />
              {product.badge && <span className="product-card-badge">{product.badge}</span>}
              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                className={`wishlist-pill-btn ${isFav ? 'active' : ''}`}
                aria-label="Toggle wishlist"
              >
                <Heart size={15} fill={isFav ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>

          <div className="col-12 col-lg-6 d-flex flex-column gap-3">
            <div>
              <span className="eyebrow-label mb-1">{product.concentration}</span>
              <h1 className="editorial-heading display-5 fw-bold mb-1">{product.name}</h1>
              <p className="text-secondary mb-2">{product.tagline}</p>

              <div className="d-flex align-items-center gap-2 small">
                <Star size={14} fill="#b08d57" color="#b08d57" />
                <strong className="mono">{product.rating}</strong>
                <span className="text-secondary">({product.reviewsCount} reviews)</span>
                <span className="text-secondary">•</span>
                <span className={inStock ? 'text-success fw-semibold' : 'text-danger fw-semibold'}>
                  {inStock ? 'In Stock' : 'Out of Stock'}
                </span>
              </div>
            </div>

            <div className="d-flex align-items-baseline gap-2 pt-2 border-top">
              <span className="mono h2 fw-bold mb-0">{formatPrice(activeVariant.price)}</span>
              {activeVariant.originalPrice && (
                <span className="mono text-muted text-decoration-line-through">
                  {formatPrice(activeVariant.originalPrice)}
                </span>
              )}
              {activeVariant.originalPrice && (
                <span className="badge bg-success-subtle text-success border border-success-subtle">
                  Save {formatPrice(activeVariant.originalPrice - activeVariant.price)}
                </span>
              )}
            </div>

            <p className="text-secondary mb-0">{product.description}</p>

            <div>
              <span className="form-label fw-semibold small d-block mb-2">Select Bottle Size</span>
              <div className="d-flex flex-wrap gap-2">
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
              <div className="border bg-light p-3">
                <strong className="d-block text-uppercase small mb-2" style={{ letterSpacing: '0.08em' }}>
                  Olfactory Notes Pyramid
                </strong>
                <div className="row g-2 small">
                  <div className="col-12 col-sm-4">
                    <div className="bg-white border p-2 h-100">
                      <span className="eyebrow-label" style={{ fontSize: 10 }}>Top Notes</span>
                      <p className="mb-0 mt-1 text-dark">{product.notes.top}</p>
                    </div>
                  </div>
                  <div className="col-12 col-sm-4">
                    <div className="bg-white border p-2 h-100">
                      <span className="eyebrow-label" style={{ fontSize: 10 }}>Heart Notes</span>
                      <p className="mb-0 mt-1 text-dark">{product.notes.heart}</p>
                    </div>
                  </div>
                  <div className="col-12 col-sm-4">
                    <div className="bg-white border p-2 h-100">
                      <span className="eyebrow-label" style={{ fontSize: 10 }}>Base Notes</span>
                      <p className="mb-0 mt-1 text-dark">{product.notes.base}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {product.longevityScore && (
              <div>
                <div className="d-flex justify-content-between small mb-1">
                  <span className="text-secondary">Longevity: <strong className="text-dark">{product.specs?.longevity}</strong></span>
                  <span className="text-secondary">Sillage: <strong className="text-dark">{product.sillage}</strong></span>
                </div>
                <div className="progress" style={{ height: 6 }}>
                  <div className="progress-bar" style={{ width: `${product.longevityScore}%` }} />
                </div>
              </div>
            )}

            <div className="d-flex flex-wrap align-items-center gap-3 pt-2">
              <div className="qty-stepper">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="qty-btn"
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>
                <span className="qty-val">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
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
                className={`btn btn-lg flex-grow-1 d-inline-flex align-items-center justify-content-center gap-2 ${
                  added ? 'btn-success' : 'btn-primary'
                }`}
              >
                {added ? <Check size={16} /> : <ShoppingBag size={16} />}
                <span>
                  {!inStock
                    ? 'Out of Stock'
                    : added
                    ? 'Added to Cart'
                    : `Add to Cart — ${formatPrice(activeVariant.price * qty)}`}
                </span>
              </button>
            </div>

            <div className="d-flex flex-wrap gap-3 pt-2 border-top small text-secondary">
              <span className="d-inline-flex align-items-center gap-1">
                <Truck size={14} /> Free Express Delivery over ₹1,999
              </span>
              <span className="d-inline-flex align-items-center gap-1">
                <ShieldCheck size={14} /> Origin: {product.specs?.origin}
              </span>
            </div>
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <section className="pt-4 border-top">
            <div className="d-flex align-items-center justify-content-between mb-4">
              <h2 className="editorial-heading h3 mb-0">You May Also Like</h2>
              <Link to="/products" className="small fw-semibold text-uppercase text-dark">
                View All →
              </Link>
            </div>
            <div className="row g-4">
              {relatedProducts.map((item) => (
                <div key={item.id} className="col-12 col-sm-6 col-lg-3">
                  <ProductCard product={item} onQuickView={(p) => setQuickViewProduct(p)} />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <ProductDetailModal
        product={quickViewProduct}
        isOpen={!!quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </main>
  )
}

export default ProductDetail
