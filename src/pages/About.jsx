import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

const About = () => {
  return (
    <main className="page-section">
      <div className="container">
        <div className="text-center mx-auto mb-5" style={{ maxWidth: 640 }}>
          <span className="eyebrow-label mb-2">Our House</span>
          <h1 className="editorial-heading display-6 fw-bold mb-2">About Velora Parfums</h1>
          <p className="text-secondary mb-0">
            Founded in 2022, Velora composes small-batch Eau de Parfum and Extrait fragrances using ethically sourced botanicals.
          </p>
        </div>

        <section className="card p-4 p-md-5">
          <div className="row align-items-center g-4">
            <div className="col-12 col-lg-6">
              <h2 className="h3 fw-bold mb-3">Crafted in small batches</h2>
              <p className="text-secondary mb-3">
                We partner with perfumers in Grasse and Milan to blend high-concentration oils that evolve naturally on skin throughout the day.
              </p>
              <p className="text-secondary mb-4">
                Every bottle is 100% cruelty-free, phthalate-free, and shipped with a complimentary sample vial so you can test before opening.
              </p>
              <Link to="/products" className="btn btn-primary d-inline-flex align-items-center gap-2">
                Explore Fragrances <ArrowRight size={16} />
              </Link>
            </div>

            <div className="col-12 col-lg-6">
              <img
                src="https://images.unsplash.com/photo-1618994492420-b4f4d6b4890c?auto=format&fit=crop&w=1200&q=80"
                alt="Velora Parfums Boutique"
                className="about-story-img"
              />
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}

export default About
