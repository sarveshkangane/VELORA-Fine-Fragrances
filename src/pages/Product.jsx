import { useState, useMemo, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, RotateCcw, PackageSearch } from 'lucide-react'
import { CATEGORIES, GENDER_FILTERS } from '../data/products'
import { useProducts } from '../utils/productsStore'
import ProductCard from '../components/ProductCard'
import ProductDetailModal from '../components/ProductDetailModal'

const Product = () => {
  const products = useProducts()
  const [searchParams, setSearchParams] = useSearchParams()
  const categoryParam = searchParams.get('category') || 'all'
  const genderParam = searchParams.get('gender') || 'all'

  const [selectedCategory, setSelectedCategory] = useState(categoryParam)
  const [selectedGender, setSelectedGender] = useState(genderParam)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('featured')
  const [quickViewProduct, setQuickViewProduct] = useState(null)

  useEffect(() => {
    setSelectedCategory(categoryParam)
  }, [categoryParam])

  useEffect(() => {
    setSelectedGender(genderParam)
  }, [genderParam])

  const updateUrlParams = (nextGender, nextCategory) => {
    const next = new URLSearchParams()
    if (nextGender && nextGender !== 'all') next.set('gender', nextGender)
    if (nextCategory && nextCategory !== 'all') next.set('category', nextCategory)
    setSearchParams(next)
  }

  const handleGenderChange = (genderId) => {
    setSelectedGender(genderId)
    updateUrlParams(genderId, selectedCategory)
  }

  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId)
    updateUrlParams(selectedGender, catId)
  }

  const resetFilters = () => {
    setSelectedCategory('all')
    setSelectedGender('all')
    setSearchQuery('')
    setSortBy('featured')
    setSearchParams({})
  }

  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      if (selectedGender !== 'all' && item.gender !== selectedGender) return false
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        const matches =
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.categoryName.toLowerCase().includes(q) ||
          item.notesSummary?.toLowerCase().includes(q)
        if (!matches) return false
      }
      return true
    }).sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price
      if (sortBy === 'price-high') return b.price - a.price
      if (sortBy === 'rating') return b.rating - a.rating
      return 0
    })
  }, [products, selectedGender, selectedCategory, searchQuery, sortBy])

  const pageHeading =
    selectedGender === 'men'
      ? "Men's Fragrances"
      : selectedGender === 'women'
      ? "Women's Fragrances"
      : selectedCategory === 'gift-sets'
      ? 'Perfume Gift Sets'
      : 'All Fragrances'

  return (
    <main className="pb-5">
      <section className="collection-banner">
        <div className="container">
          <span className="eyebrow-label mb-1">Velora Collection</span>
          <h1 className="collection-title">{pageHeading}</h1>
          <p className="text-secondary mb-0" style={{ maxWidth: 560 }}>
            Refined Eau de Parfum and Extrait compositions crafted for lasting presence.
          </p>
        </div>
      </section>

      <div className="container">
        <div className="border p-3 p-md-4 mb-4 bg-white">
          <div className="row g-3 align-items-center justify-content-between">
            <div className="col-12 col-lg-auto d-flex flex-wrap gap-2">
              {GENDER_FILTERS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => handleGenderChange(g.id)}
                  className={`filter-tab-btn ${selectedGender === g.id ? 'active' : ''}`}
                >
                  {g.name}
                </button>
              ))}
            </div>

            <div className="col-12 col-sm-7 col-lg-4">
              <div className="search-input-wrap">
                <Search size={15} className="search-input-icon" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search fragrances or notes..."
                  className="form-control search-input-field"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="btn btn-light btn-sm border search-clear-btn"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <div className="col-12 col-sm-5 col-lg-auto">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="form-select w-100"
                aria-label="Sort fragrances"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-2 pt-3 mt-3 border-top">
            <span className="small text-secondary fw-semibold me-1">Notes:</span>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                className={`filter-tab-btn ${selectedCategory === cat.id ? 'active' : ''}`}
                style={{ padding: '6px 12px', fontSize: 11 }}
              >
                {cat.name}
              </button>
            ))}

            {(selectedGender !== 'all' || selectedCategory !== 'all' || searchQuery || sortBy !== 'featured') && (
              <button
                type="button"
                onClick={resetFilters}
                className="btn btn-outline-danger btn-sm ms-auto d-inline-flex align-items-center gap-1"
              >
                <RotateCcw size={13} /> Clear All
              </button>
            )}
          </div>
        </div>

        <p className="text-secondary small mb-3">
          Showing <strong className="text-dark">{filteredProducts.length}</strong> of {products.length} fragrances
        </p>

        {filteredProducts.length > 0 ? (
          <div className="row g-4">
            {filteredProducts.map((product) => (
              <div key={product.id} className="col-12 col-sm-6 col-lg-3">
                <ProductCard
                  product={product}
                  onQuickView={(p) => setQuickViewProduct(p)}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state-box">
            <div className="empty-state-icon">
              <PackageSearch size={24} />
            </div>
            <h2 className="h5 fw-bold mb-2">No fragrances match your filters</h2>
            <p className="text-secondary small mb-3">
              Try clearing your filters or searching another fragrance note.
            </p>
            <button type="button" onClick={resetFilters} className="btn btn-primary">
              Reset Filters
            </button>
          </div>
        )}

        <ProductDetailModal
          product={quickViewProduct}
          isOpen={!!quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      </div>
    </main>
  )
}

export default Product
