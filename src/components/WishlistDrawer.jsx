import { X, Heart, ShoppingBag, Trash2 } from 'lucide-react'
import { useCart } from '../context/CartContext'

const WishlistDrawer = () => {
  const {
    wishlist,
    wishlistCount,
    isWishlistOpen,
    setIsWishlistOpen,
    toggleWishlist,
    moveToCartFromWishlist,
    moveAllWishlistToCart,
    formatPrice
  } = useCart()

  if (!isWishlistOpen) return null

  return (
    <div className="drawer-backdrop" onClick={() => setIsWishlistOpen(false)}>
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="d-flex flex-column h-100">
          <div className="d-flex align-items-center justify-content-between pb-3 border-bottom">
            <div>
              <h3 className="h5 fw-bold mb-0">Saved Items</h3>
              <p className="text-secondary small mb-0">{wishlistCount} item(s) saved</p>
            </div>
            <button
              type="button"
              onClick={() => setIsWishlistOpen(false)}
              className="icon-btn"
              aria-label="Close wishlist"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex-grow-1 overflow-y-auto py-3 d-flex flex-column gap-2">
            {wishlist.length === 0 ? (
              <div className="text-center py-5 px-3">
                <div className="empty-state-icon">
                  <Heart size={24} />
                </div>
                <h4 className="h6 fw-bold mb-1">Your wishlist is empty</h4>
                <p className="text-secondary small mb-0">
                  Tap the heart icon on any product to save it here.
                </p>
              </div>
            ) : (
              wishlist.map((item) => (
                <div key={item.id} className="card p-2 d-flex flex-row align-items-center justify-content-between gap-2">
                  <div className="d-flex align-items-center gap-2 overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="cart-thumb"
                      style={{ width: 54, height: 54 }}
                    />
                    <div className="overflow-hidden">
                      <h4 className="small fw-bold mb-0 text-truncate">{item.name}</h4>
                      <span className="mono small fw-bold text-primary d-block">
                        {formatPrice(item.price)}
                      </span>
                      <span className="text-secondary" style={{ fontSize: 11 }}>{item.categoryName}</span>
                    </div>
                  </div>

                  <div className="d-flex align-items-center gap-1 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => moveToCartFromWishlist(item)}
                      className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1"
                    >
                      <ShoppingBag size={13} /> Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(item)}
                      className="icon-btn"
                      title="Remove from wishlist"
                      aria-label="Remove from wishlist"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {wishlist.length > 0 && (
            <div className="pt-3 border-top d-grid gap-2">
              <button
                type="button"
                onClick={moveAllWishlistToCart}
                className="btn btn-primary d-inline-flex align-items-center justify-content-center gap-2"
              >
                <ShoppingBag size={15} /> Move All to Cart
              </button>
              <button
                type="button"
                onClick={() => setIsWishlistOpen(false)}
                className="btn btn-outline-secondary"
              >
                Continue Browsing
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default WishlistDrawer
