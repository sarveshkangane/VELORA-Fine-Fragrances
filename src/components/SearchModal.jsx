import { useState, useEffect, useRef, useMemo } from 'react'
import { Search, X, ShoppingBag, Check } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { CATEGORIES } from '../data/products'
import { useProducts } from '../utils/productsStore'
import { useCart } from '../context/CartContext'

const SearchModal = () => {
  const { isSearchOpen, setIsSearchOpen, addToCart, formatPrice } = useCart()
  const products = useProducts()

  const [query, setQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [addedId, setAddedId] = useState(null)

  const inputRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setIsSearchOpen((prev) => !prev)
      } else if (e.key === 'Escape' && isSearchOpen) {
        setIsSearchOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isSearchOpen, setIsSearchOpen])

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 60)
    } else {
      setQuery('')
      setSelectedCategory('all')
    }
  }, [isSearchOpen])

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false
      if (query.trim()) {
        const q = query.toLowerCase()
        return (
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [products, query, selectedCategory])

  const handleSelectProduct = (product) => {
    setIsSearchOpen(false)
    navigate(`/product/${product.id}`)
  }

  const handleAddToCart = (product) => {
    addToCart(product, 1)
    setAddedId(product.id)
    setTimeout(() => setAddedId(null), 1500)
  }

  if (!isSearchOpen) return null

  return (
    <div className="modal-backdrop-custom search-modal-wrap" onClick={() => setIsSearchOpen(false)}>
      <div className="modal-panel-custom" style={{ maxWidth: 660 }} onClick={(e) => e.stopPropagation()}>
        <div className="d-flex align-items-center gap-2 p-3 border-bottom">
          <Search size={18} className="text-primary flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search fragrances, notes, or scents..."
            className="search-bare-input"
          />

          {query && (
            <button type="button" onClick={() => setQuery('')} className="icon-btn" aria-label="Clear search">
              <X size={16} />
            </button>
          )}

          <button type="button" onClick={() => setIsSearchOpen(false)} className="btn btn-outline-secondary btn-sm">
            Close
          </button>
        </div>

        <div className="px-3 py-2 bg-light border-bottom d-flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`filter-tab-btn ${selectedCategory === cat.id ? 'active' : ''}`}
              style={{ padding: '5px 12px', fontSize: 11 }}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="p-3 overflow-y-auto d-flex flex-column gap-2" style={{ maxHeight: 380 }}>
          {filteredProducts.length === 0 ? (
            <div className="text-center py-4">
              <p className="fw-bold mb-2">No products found</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  setSelectedCategory('all')
                }}
                className="btn btn-primary btn-sm"
              >
                Reset
              </button>
            </div>
          ) : (
            filteredProducts.map((product) => (
              <div
                key={product.id}
                onClick={() => handleSelectProduct(product)}
                className="search-result-item"
              >
                <div className="d-flex align-items-center gap-3 overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="cart-thumb"
                    style={{ width: 46, height: 46 }}
                  />
                  <div className="overflow-hidden">
                    <h4 className="small fw-bold mb-0 text-truncate">{product.name}</h4>
                    <span className="text-secondary" style={{ fontSize: 12 }}>{product.categoryName}</span>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-2 flex-shrink-0">
                  <strong className="mono small">{formatPrice(product.price)}</strong>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleAddToCart(product)
                    }}
                    className={`btn btn-sm ${addedId === product.id ? 'btn-success' : 'btn-primary'}`}
                    aria-label={`Add ${product.name} to bag`}
                  >
                    {addedId === product.id ? <Check size={14} /> : <ShoppingBag size={14} />}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default SearchModal
