import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { useEffect, lazy, Suspense } from 'react'
import Home from './pages/Home'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Toast from './components/Toast'
import SearchModal from './components/SearchModal'
import WishlistDrawer from './components/WishlistDrawer'
import AdminRoute from './components/AdminRoute'
import { CartProvider } from './context/CartContext'

const Product = lazy(() => import('./pages/Product'))
const ProductDetail = lazy(() => import('./pages/ProductDetail'))
const Cart = lazy(() => import('./pages/Cart'))
const About = lazy(() => import('./pages/About'))
const Contact = lazy(() => import('./pages/Contact'))
const OrderTracking = lazy(() => import('./pages/OrderTracking'))
const Orders = lazy(() => import('./pages/Orders'))
const Admin = lazy(() => import('./pages/Admin'))

const ScrollToTop = () => {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [pathname])
  return null
}

const PageLoader = () => (
  <div className="container py-5 text-center">
    <div className="spinner-border text-dark" role="status" aria-label="Loading page" />
  </div>
)

const App = () => {
  return (
    <CartProvider>
      <div className="app-shell">
        <BrowserRouter>
          <ScrollToTop />
          <Navbar />

          <div className="app-main">
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/product" element={<Product />} />
                <Route path="/products" element={<Product />} />
                <Route path="/product/:id" element={<ProductDetail />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/orders" element={<Orders />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/track-order" element={<OrderTracking />} />
                <Route
                  path="/admin"
                  element={
                    <AdminRoute>
                      <Admin />
                    </AdminRoute>
                  }
                />
              </Routes>
            </Suspense>
          </div>

          <Footer />

          <SearchModal />
          <WishlistDrawer />
        </BrowserRouter>

        <Toast />
      </div>
    </CartProvider>
  )
}

export default App
