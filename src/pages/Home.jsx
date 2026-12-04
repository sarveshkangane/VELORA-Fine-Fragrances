import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles, Droplets, ShieldCheck } from 'lucide-react'
import ProductDetailModal from '../components/ProductDetailModal'
import HeroBottleSlider from '../components/HeroBottleSlider'
import ExploreHouseSection from '../components/ExploreHouseSection'
import ScentFinderSection from '../components/ScentFinderSection'

const Home = () => {
  const [quickViewProduct, setQuickViewProduct] = useState(null)

  return (
    <div>
      {/* Editorial Hero with 3D Perfume Bottle Slider */}
      <section className="hero-section">
        <div className="container">
          <div className="row align-items-center g-4 g-lg-5">
            <div className="col-12 col-lg-7">
              <span className="eyebrow-label mb-3">Crafted in Grasse &amp; Milan</span>
              <h1 className="hero-title mb-3">
                Fine Fragrances for Every Presence.
              </h1>
              <p className="text-secondary fs-6 mb-4" style={{ maxWidth: 490 }}>
                Explore long-lasting Eau de Parfum and Extrait creations composed with smoked oud, Damask rose, and sunlit Mediterranean citrus.
              </p>

              <div className="d-flex flex-wrap gap-3">
                <Link to="/products?gender=men" className="btn btn-primary btn-lg d-inline-flex align-items-center gap-2">
                  Shop Men <ArrowRight size={16} />
                </Link>
                <Link to="/products?gender=women" className="btn btn-outline-secondary btn-lg">
                  Shop Women
                </Link>
              </div>
            </div>

            <div className="col-12 col-lg-5">
              <HeroBottleSlider onQuickView={(p) => setQuickViewProduct(p)} />
            </div>
          </div>
        </div>
      </section>

      {/* Shop By Collection (Interactive) */}
      <ExploreHouseSection onQuickView={(p) => setQuickViewProduct(p)} />

      {/* Interactive Scent Finder */}
      <ScentFinderSection onQuickView={(p) => setQuickViewProduct(p)} />

      {/* Editorial Craft Strip */}
      <section className="craft-strip">
        <div className="container">
          <div className="row g-4 text-center">
            <div className="col-12 col-md-4">
              <div className="category-icon-box mb-2">
                <Droplets size={18} />
              </div>
              <h3 className="h6 fw-bold mb-1">High-Concentration Oils</h3>
              <p className="text-secondary small mb-0">18%–28% pure perfume oils for lasting trail.</p>
            </div>
            <div className="col-12 col-md-4">
              <div className="category-icon-box mb-2">
                <Sparkles size={18} />
              </div>
              <h3 className="h6 fw-bold mb-1">French &amp; Italian Perfumery</h3>
              <p className="text-secondary small mb-0">Composed with master perfumers in Grasse &amp; Milan.</p>
            </div>
            <div className="col-12 col-md-4">
              <div className="category-icon-box mb-2">
                <ShieldCheck size={18} />
              </div>
              <h3 className="h6 fw-bold mb-1">Cruelty-Free &amp; Tested</h3>
              <p className="text-secondary small mb-0">Every bottle ships with a matching trial vial.</p>
            </div>
          </div>
        </div>
      </section>

      <ProductDetailModal
        product={quickViewProduct}
        isOpen={!!quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  )
}

export default Home
