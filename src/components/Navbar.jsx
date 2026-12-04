import { useState, useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Search, Heart, ShoppingBag, Menu, X } from 'lucide-react'
import { Show, SignInButton, UserButton } from '@clerk/react'
import { useCart } from '../context/CartContext'
import { useIsAdmin } from '../utils/adminAuth'
import ResponsiveMenu from './ResponsiveMenu'

const Navbar = () => {
  const {
    cartCount,
    wishlistCount,
    setIsWishlistOpen,
    setIsSearchOpen
  } = useCart()
  const { isAdmin } = useIsAdmin()

  const [openNav, setOpenNav] = useState(false)
  const routeLocation = useLocation()
  const searchParams = new URLSearchParams(routeLocation.search)
  const currentGender = searchParams.get('gender')
  const currentCategory = searchParams.get('category')

  useEffect(() => {
    setOpenNav(false)
  }, [routeLocation.pathname, routeLocation.search])

  const isMenActive = routeLocation.pathname === '/products' && currentGender === 'men'
  const isWomenActive = routeLocation.pathname === '/products' && currentGender === 'women'
  const isGiftActive = routeLocation.pathname === '/products' && currentCategory === 'gift-sets'
  const isCollectionsActive =
    routeLocation.pathname === '/products' && !currentGender && currentCategory !== 'gift-sets'

  return (
    <>
      <div className="top-utility-strip">
        Complimentary Express Shipping Across India on Orders ₹1,999+ • Use Code SCENT20 for 20% Off
      </div>

      <header className="site-header">
        <div className="container py-2">
          <div className="d-flex align-items-center justify-content-between gap-3" style={{ minHeight: 54 }}>
            <Link to="/" className="text-decoration-none">
              <span className="brand-wordmark">VELORA</span>
              <span className="brand-sub">Fine Fragrances</span>
            </Link>

            <nav className="d-none d-lg-flex align-items-center gap-2" aria-label="Main navigation">
              <NavLink
                to="/products?gender=men"
                className={`nav-item-link ${isMenActive ? 'active' : ''}`}
              >
                Men
              </NavLink>
              <NavLink
                to="/products?gender=women"
                className={`nav-item-link ${isWomenActive ? 'active' : ''}`}
              >
                Women
              </NavLink>
              <NavLink
                to="/products"
                className={`nav-item-link ${isCollectionsActive ? 'active' : ''}`}
              >
                Collections
              </NavLink>
              <NavLink
                to="/products?category=gift-sets"
                className={`nav-item-link ${isGiftActive ? 'active' : ''}`}
              >
                Gift Sets
              </NavLink>
              <NavLink
                to="/about"
                className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`}
              >
                Our Craft
              </NavLink>
              <NavLink
                to="/orders"
                className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`}
              >
                My Orders
              </NavLink>
              <NavLink
                to="/track-order"
                className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`}
              >
                Track Order
              </NavLink>
              {isAdmin && (
                <NavLink
                  to="/admin"
                  className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`}
                >
                  Admin
                </NavLink>
              )}
            </nav>

            <div className="d-flex align-items-center gap-1">
              <button
                type="button"
                onClick={() => setIsSearchOpen(true)}
                className="icon-btn"
                aria-label="Search"
                title="Search"
              >
                <Search size={18} />
              </button>

              <button
                type="button"
                onClick={() => setIsWishlistOpen(true)}
                className="icon-btn"
                aria-label="Wishlist"
                title="Wishlist"
              >
                <Heart size={18} />
                {wishlistCount > 0 && <span className="badge-count gold">{wishlistCount}</span>}
              </button>

              <Link to="/cart" className="icon-btn" aria-label="Shopping Cart" title="Cart">
                <ShoppingBag size={18} />
                <span className="badge-count">{cartCount || 0}</span>
              </Link>

              <div className="d-none d-sm-flex align-items-center ps-2 ms-1 border-start">
                <Show when="signed-out">
                  <SignInButton mode="modal">
                    <button type="button" className="btn btn-primary btn-sm px-3">
                      Sign In
                    </button>
                  </SignInButton>
                </Show>
                <Show when="signed-in">
                  <UserButton />
                </Show>
              </div>

              <button
                type="button"
                onClick={() => setOpenNav(!openNav)}
                className="icon-btn d-lg-none"
                aria-label="Toggle navigation menu"
              >
                {openNav ? <X size={19} /> : <Menu size={19} />}
              </button>
            </div>
          </div>
        </div>

        <ResponsiveMenu openNav={openNav} setOpenNav={setOpenNav} />
      </header>
    </>
  )
}

export default Navbar
