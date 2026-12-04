import { useState } from 'react'
import { Star, ShoppingBag, Check, Heart } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { isProductInStock } from '../utils/productsStore'

const ProductCard = ({ product, onQuickView }) => {
  const { addToCart, formatPrice, toggleWishlist, isInWishlist } = useCart()
  const [isAdded, setIsAdded] = useState(false)

  const isFav = isInWishlist(product.id)
  const inStock = isProductInStock(product)

  const handleAddToCart = (e) => {
    e.stopPropagation()
    if (!inStock) return
    addToCart(product, 1)
    setIsAdded(true)
    setTimeout(() => setIsAdded(false), 1500)
  }

  return (
    <article className="product-card" onClick={() => onQuickView && onQuickView(product)}>
      <div className="product-card-stage">
        <img
          src={product.image}
          alt={product.name}
          className="product-card-img"
          loading="lazy"
        />

        {product.badge && <span className="product-card-badge">{product.badge}</span>}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            toggleWishlist(product)
          }}
          className={`wishlist-pill-btn ${isFav ? 'active' : ''}`}
          title={isFav ? 'Remove from wishlist' : 'Save to wishlist'}
          aria-label="Wishlist toggle"
        >
          <Heart size={14} fill={isFav ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="product-card-body">
        <div className="d-flex align-items-center justify-content-between small">
          <span className="text-uppercase fw-semibold" style={{ fontSize: 10, letterSpacing: '0.08em', color: 'var(--accent)' }}>
            {product.categoryName}
          </span>
          <span className="d-inline-flex align-items-center gap-1 text-secondary" style={{ fontSize: 12 }}>
            <Star size={12} fill="#b08d57" color="#b08d57" />
            <span className="mono">{product.rating}</span>
          </span>
        </div>

        <h3 className="product-card-title mb-0">{product.name}</h3>
        <p className="product-card-subtitle mb-0">
          {product.concentration || product.categoryName} • {product.volumeLabel || '100 ml'}
        </p>
        <p className="product-card-notes mb-0">{product.notesSummary || product.tagline}</p>

        <div className="d-flex align-items-baseline gap-2 mt-auto pt-2">
          <span className="mono fw-bold fs-6 text-dark">{formatPrice(product.price)}</span>
          {product.originalPrice && (
            <span className="mono small text-muted text-decoration-line-through">
              {formatPrice(product.originalPrice)}
            </span>
          )}
        </div>
      </div>

      <div className="product-card-foot">
        <button
          type="button"
          disabled={!inStock}
          onClick={handleAddToCart}
          aria-label={`Add ${product.name} to cart`}
          className={`btn btn-sm w-100 d-inline-flex align-items-center justify-content-center gap-2 py-2 ${
            isAdded ? 'btn-success' : 'btn-primary'
          }`}
        >
          {isAdded ? <Check size={14} /> : <ShoppingBag size={14} />}
          <span>{!inStock ? 'Out of Stock' : isAdded ? 'Added to Bag' : 'Add to Cart'}</span>
        </button>
      </div>
    </article>
  )
}

export default ProductCard
