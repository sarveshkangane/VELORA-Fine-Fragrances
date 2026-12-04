import { Link } from 'react-router-dom'

const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="row g-4 pb-4" style={{ borderBottom: '1px solid #262626' }}>
          <div className="col-12 col-md-4">
            <Link to="/" className="d-inline-block mb-2">
              <span className="brand-wordmark">VELORA</span>
              <span className="brand-sub">Fine Fragrances</span>
            </Link>
            <p className="small mb-0" style={{ color: '#a8a29e', maxWidth: 300 }}>
              Artisanal Eau de Parfum and Extrait fragrances crafted with French perfumers for enduring elegance.
            </p>
          </div>

          <div className="col-6 col-md-2">
            <h6 className="footer-heading">Shop</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
              <li><Link to="/products?gender=men" className="footer-link">Men</Link></li>
              <li><Link to="/products?gender=women" className="footer-link">Women</Link></li>
              <li><Link to="/products" className="footer-link">All Fragrances</Link></li>
              <li><Link to="/products?category=gift-sets" className="footer-link">Gift Sets</Link></li>
            </ul>
          </div>

          <div className="col-6 col-md-3">
            <h6 className="footer-heading">Need Help</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
              <li><Link to="/orders" className="footer-link">My Orders</Link></li>
              <li><Link to="/track-order" className="footer-link">Track Order</Link></li>
              <li><Link to="/about" className="footer-link">Our Craft</Link></li>
              <li><Link to="/contact" className="footer-link">Contact &amp; FAQs</Link></li>
              <li><Link to="/cart" className="footer-link">Shopping Bag</Link></li>
            </ul>
          </div>

          <div className="col-12 col-md-3">
            <h6 className="footer-heading">Concierge</h6>
            <p className="small mb-2" style={{ color: '#a8a29e' }}>
              420 Rue Saint-Honoré<br />
              Paris • San Francisco
            </p>
            <a href="mailto:concierge@veloraparfums.com" className="footer-link fw-semibold">
              concierge@veloraparfums.com
            </a>
          </div>
        </div>

        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 pt-3 small" style={{ color: '#8a857e' }}>
          <p className="mb-0">© {new Date().getFullYear()} Velora Parfums. All rights reserved.</p>
          <div className="d-flex gap-3">
            <a href="#privacy" className="footer-link">Privacy Policy</a>
            <a href="#terms" className="footer-link">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
