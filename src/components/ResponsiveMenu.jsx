import { Link } from 'react-router-dom'
import { X, ShoppingBag, Heart, Search } from 'lucide-react'
import { Show, SignInButton, SignUpButton, UserButton } from '@clerk/react'
import { useCart } from '../context/CartContext'
import { useIsAdmin } from '../utils/adminAuth'

const MOBILE_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/products?gender=men', label: 'Men' },
  { to: '/products?gender=women', label: 'Women' },
  { to: '/products', label: 'Collections' },
  { to: '/products?category=gift-sets', label: 'Gift Sets' },
  { to: '/about', label: 'Our Craft' },
  { to: '/orders', label: 'My Orders' },
  { to: '/track-order', label: 'Track Order' },
  { to: '/contact', label: 'Contact' }
]

const ResponsiveMenu = ({ openNav, setOpenNav }) => {
  const {
    cartCount,
    wishlistCount,
    setIsWishlistOpen,
    setIsSearchOpen
  } = useCart()
  const { isAdmin } = useIsAdmin()

  if (!openNav) return null

  return (
    <div className="mobile-drawer-backdrop" onClick={() => setOpenNav(false)}>
      <div className="mobile-drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div>
          <div className="d-flex align-items-center justify-content-between pb-3 border-bottom mb-3">
            <Link to="/" onClick={() => setOpenNav(false)}>
              <span className="brand-wordmark" style={{ fontSize: 22 }}>VELORA</span>
            </Link>
            <button
              type="button"
              onClick={() => setOpenNav(false)}
              className="icon-btn"
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setOpenNav(false)
              setIsSearchOpen(true)
            }}
            className="btn btn-outline-secondary w-100 d-flex align-items-center justify-content-center gap-2 mb-3"
          >
            <Search size={15} />
            <span>Search Fragrances</span>
          </button>

          <nav className="d-flex flex-column" aria-label="Mobile navigation">
            {MOBILE_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setOpenNav(false)}
                className="mobile-nav-item"
              >
                {link.label}
              </Link>
            ))}

            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setOpenNav(false)}
                className="mobile-nav-item fw-semibold text-primary"
              >
                Admin Dashboard
              </Link>
            )}

            <button
              type="button"
              onClick={() => {
                setOpenNav(false)
                setIsWishlistOpen(true)
              }}
              className="mobile-nav-item"
            >
              <span className="d-inline-flex align-items-center gap-2">
                <Heart size={15} /> Wishlist
              </span>
              {wishlistCount > 0 && <span>({wishlistCount})</span>}
            </button>

            <Link to="/cart" onClick={() => setOpenNav(false)} className="mobile-nav-item">
              <span className="d-inline-flex align-items-center gap-2">
                <ShoppingBag size={15} /> Bag
              </span>
              <span>({cartCount})</span>
            </Link>
          </nav>

          <div className="mt-3 pt-3 border-top">
            <Show when="signed-out">
              <div className="d-grid gap-2">
                <SignInButton mode="modal">
                  <button type="button" className="btn btn-primary btn-sm">
                    Sign In
                  </button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button type="button" className="btn btn-outline-secondary btn-sm">
                    Create Account
                  </button>
                </SignUpButton>
              </div>
            </Show>
            <Show when="signed-in">
              <div className="d-flex align-items-center gap-2">
                <UserButton />
                <span className="small fw-semibold">My Account</span>
              </div>
            </Show>
          </div>
        </div>

        <div className="mt-4 pt-3 border-top text-muted small">
          © {new Date().getFullYear()} Velora Parfums.
        </div>
      </div>
    </div>
  )
}

export default ResponsiveMenu
