import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, Tag, X, CreditCard, Truck } from 'lucide-react'
import { useCart } from '../context/CartContext'
import CheckoutModal from '../components/CheckoutModal'

const Cart = () => {
  const {
    cartItem,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    discountAmount,
    shipping,
    total,
    freeShippingThreshold,
    promoCode,
    promoDiscountPercent,
    applyPromoCode,
    removePromoCode,
    formatPrice
  } = useCart()

  const [inputPromo, setInputPromo] = useState('')
  const [isCheckingOut, setIsCheckingOut] = useState(false)

  const handleApplyPromo = (e) => {
    e.preventDefault()
    if (inputPromo.trim()) {
      applyPromoCode(inputPromo)
      setInputPromo('')
    }
  }

  const freeShippingGap = Math.max(0, freeShippingThreshold - subtotal)
  const shippingProgress = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100))

  return (
    <main className="page-section">
      <div className="container">
        <div className="mb-4">
          <span className="eyebrow-label mb-1">Your Selection</span>
          <h1 className="editorial-heading display-6 fw-bold mb-1">Shopping Bag</h1>
          <p className="text-secondary mb-0">Review your fragrances and proceed to checkout.</p>
        </div>

        {!cartItem || cartItem.length === 0 ? (
          <div className="empty-state-box">
            <div className="empty-state-icon">
              <ShoppingBag size={26} />
            </div>
            <h2 className="h4 fw-bold mb-2">Your cart is empty</h2>
            <p className="text-secondary small mx-auto mb-4" style={{ maxWidth: 380 }}>
              Add products from our catalog to get started.
            </p>
            <Link to="/products" className="btn btn-primary btn-lg d-inline-flex align-items-center gap-2">
              Browse Products <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="row g-4 align-items-start">
            <div className="col-12 col-lg-8">
              <div className="card p-3 mb-3">
                <div className="d-flex justify-content-between align-items-center small fw-semibold mb-2">
                  <span className="d-inline-flex align-items-center gap-2 text-primary">
                    <Truck size={15} />
                    {freeShippingGap > 0
                      ? `Add ${formatPrice(freeShippingGap)} more for free shipping`
                      : 'Free express shipping unlocked'}
                  </span>
                  <span className="mono text-secondary">{shippingProgress}%</span>
                </div>
                <div className="progress" style={{ height: 6 }}>
                  <div className="progress-bar" style={{ width: `${shippingProgress}%` }} />
                </div>
              </div>

              <div className="card px-3 px-md-4">
                {cartItem.map((item, idx) => {
                  const itemKey = item.cartKey || item.id
                  return (
                  <div
                    key={itemKey}
                    className={`py-3 d-flex flex-wrap align-items-center justify-content-between gap-3 ${
                      idx < cartItem.length - 1 ? 'border-bottom' : ''
                    }`}
                  >
                    <div className="d-flex align-items-center gap-3">
                      <img src={item.image} alt={item.name} className="cart-thumb" />
                      <div>
                        <span className="text-primary fw-bold text-uppercase" style={{ fontSize: 11 }}>
                          {item.categoryName || 'Fragrance'} • {item.selectedSize || item.volumeLabel || '100 ml'}
                        </span>
                        <h3 className="h6 fw-bold mb-0">{item.name}</h3>
                        <p className="text-secondary mono small mb-0">{formatPrice(item.price)}</p>
                      </div>
                    </div>

                    <div className="d-flex align-items-center justify-content-between gap-3 ms-auto flex-grow-1 flex-sm-grow-0">
                      <div className="qty-stepper">
                        <button
                          type="button"
                          onClick={() => updateQuantity(itemKey, -1)}
                          className="qty-btn"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="qty-val">{item.quantity || 1}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(itemKey, 1)}
                          className="qty-btn"
                          aria-label="Increase quantity"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <strong className="mono text-end" style={{ minWidth: 72 }}>
                        {formatPrice(item.price * (item.quantity || 1))}
                      </strong>

                      <button
                        type="button"
                        onClick={() => removeFromCart(itemKey)}
                        className="icon-btn"
                        aria-label={`Remove ${item.name} from cart`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                  )
                })}
              </div>

              <div className="d-flex justify-content-between align-items-center mt-3">
                <Link to="/products" className="fw-semibold small text-primary">
                  ← Continue Shopping
                </Link>
                <button type="button" onClick={clearCart} className="btn btn-outline-danger btn-sm">
                  Clear Cart
                </button>
              </div>
            </div>

            <div className="col-12 col-lg-4">
              <aside className="card p-4 cart-summary-sticky d-flex flex-column gap-3">
                <div className="d-flex justify-content-between align-items-center pb-2 border-bottom">
                  <h2 className="h5 fw-bold mb-0">Order Summary</h2>
                  <span className="text-secondary mono small">
                    {cartItem.reduce((acc, it) => acc + (it.quantity || 1), 0)} items
                  </span>
                </div>

                <div className="d-flex flex-column gap-2 small">
                  <div className="d-flex justify-content-between text-secondary">
                    <span>Subtotal</span>
                    <strong className="mono text-dark">{formatPrice(subtotal)}</strong>
                  </div>

                  {promoDiscountPercent > 0 && (
                    <div className="d-flex justify-content-between text-success">
                      <span>Discount ({promoCode})</span>
                      <strong className="mono">-{formatPrice(discountAmount)}</strong>
                    </div>
                  )}

                  <div className="d-flex justify-content-between text-secondary">
                    <span>Shipping</span>
                    <strong className={`mono ${shipping === 0 ? 'text-success' : 'text-dark'}`}>
                      {shipping === 0 ? 'FREE' : formatPrice(shipping)}
                    </strong>
                  </div>

                  <div className="d-flex justify-content-between align-items-baseline pt-2 border-top fw-bold fs-5">
                    <span>Total</span>
                    <span className="mono">{formatPrice(total)}</span>
                  </div>
                </div>

                {promoCode ? (
                  <div className="alert alert-success py-2 px-3 mb-0 d-flex align-items-center justify-content-between small">
                    <span className="d-inline-flex align-items-center gap-1 fw-semibold">
                      <Tag size={14} /> {promoCode} (-{promoDiscountPercent}%)
                    </span>
                    <button
                      type="button"
                      onClick={removePromoCode}
                      className="btn-close"
                      aria-label="Remove promo code"
                      style={{ fontSize: 10 }}
                    >
                      <X size={13} />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyPromo} className="input-group">
                    <input
                      type="text"
                      value={inputPromo}
                      onChange={(e) => setInputPromo(e.target.value)}
                      placeholder="Promo code (SCENT20)"
                      className="form-control mono"
                    />
                    <button type="submit" className="btn btn-outline-secondary">
                      Apply
                    </button>
                  </form>
                )}

                <button
                  type="button"
                  onClick={() => setIsCheckingOut(true)}
                  className="btn btn-primary btn-lg w-100 d-inline-flex align-items-center justify-content-center gap-2"
                >
                  <CreditCard size={16} /> Checkout
                </button>
              </aside>
            </div>
          </div>
        )}

        <CheckoutModal isOpen={isCheckingOut} onClose={() => setIsCheckingOut(false)} />
      </div>
    </main>
  )
}

export default Cart
