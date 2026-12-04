import { useState, useMemo, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Tag,
  Plus,
  Pencil,
  Trash2,
  RotateCcw,
  Download,
  ExternalLink,
  Search,
  IndianRupee,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Receipt,
  Eye,
  Printer,
  Minus
} from 'lucide-react'
import { CATEGORIES, GENDER_FILTERS } from '../data/products'
import {
  useProducts,
  upsertProduct,
  toggleProductStock,
  updateProductStockQty,
  getProductStockQty,
  isProductInStock,
  DEFAULT_STOCK_QTY,
  deleteProduct,
  resetProductsToDefault
} from '../utils/productsStore'
import {
  getSavedOrders,
  updateOrderStatus,
  updateOrderPaymentStatus,
  getEffectivePaymentStatus,
  getPaymentStatusMeta,
  PAYMENT_STATUS_OPTIONS,
  ORDER_STATUS_OPTIONS,
  getOrderStatusMeta,
  ORDERS_UPDATED_EVENT,
  seedSampleOrder
} from '../utils/orders'
import {
  getPromos,
  upsertPromo,
  togglePromoActive,
  deletePromo
} from '../utils/promosStore'
import { useIsAdmin } from '../utils/adminAuth'
import { useCart } from '../context/CartContext'
import { downloadReceiptFile, printReceiptFile } from '../utils/receipt'
import AdminReceiptModal from '../components/AdminReceiptModal'

const FALLBACK_BOTTLE_IMG =
  'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1000&q=80'

const CATEGORY_OPTIONS = CATEGORIES.filter((c) => c.id !== 'all')
const GENDER_OPTIONS = GENDER_FILTERS.filter((g) => g.id !== 'all')

const EMPTY_PRODUCT_FORM = {
  id: '',
  name: '',
  concentration: 'Eau de Parfum for Men',
  gender: 'men',
  category: 'woody-oud',
  tagline: '',
  notesSummary: '',
  topNotes: '',
  heartNotes: '',
  baseNotes: '',
  volumeLabel: '100 ml',
  price: '',
  originalPrice: '',
  smallSize: '50 ml',
  smallPrice: '',
  badge: 'New',
  image: FALLBACK_BOTTLE_IMG,
  description: '',
  longevity: '8–10 Hours',
  sillage: 'Strong',
  origin: 'Grasse, France',
  stockQty: String(DEFAULT_STOCK_QTY),
  inStock: true
}

const EMPTY_PROMO_FORM = {
  code: '',
  discountPercent: '15',
  description: '',
  active: true
}

const parseOrderAmount = (order) => {
  if (typeof order?.rawTotal === 'number' && !Number.isNaN(order.rawTotal)) {
    return order.rawTotal
  }
  const numeric = Number(String(order?.totalAmount || '0').replace(/[^\d.]/g, ''))
  return Number.isNaN(numeric) ? 0 : numeric
}

const formStateFromProduct = (product) => {
  const smallVariant = product.variants?.find((v) => v.size !== product.volumeLabel)
  return {
    id: product.id,
    name: product.name || '',
    concentration: product.concentration || 'Eau de Parfum',
    gender: product.gender || 'unisex',
    category: product.category || 'woody-oud',
    tagline: product.tagline || '',
    notesSummary: product.notesSummary || '',
    topNotes: product.notes?.top || '',
    heartNotes: product.notes?.heart || '',
    baseNotes: product.notes?.base || '',
    volumeLabel: product.volumeLabel || '100 ml',
    price: String(product.price || ''),
    originalPrice: String(product.originalPrice || ''),
    smallSize: smallVariant?.size || '50 ml',
    smallPrice: smallVariant?.price ? String(smallVariant.price) : '',
    badge: product.badge || '',
    image: product.image || FALLBACK_BOTTLE_IMG,
    description: product.description || '',
    longevity: product.specs?.longevity || '8–10 Hours',
    sillage: product.sillage || 'Moderate',
    origin: product.specs?.origin || 'Grasse, France',
    stockQty: String(getProductStockQty(product)),
    inStock: isProductInStock(product)
  }
}

const buildProductPayload = (form, existingProduct) => {
  const categoryName =
    CATEGORY_OPTIONS.find((c) => c.id === form.category)?.name || 'Woody & Oud'
  const priceNum = Math.max(1, Math.round(Number(form.price) || 1995))
  const originalNum = Math.max(priceNum, Math.round(Number(form.originalPrice) || priceNum))
  const volumeLabel = form.volumeLabel.trim() || '100 ml'

  const variants = []
  const smallPriceNum = Math.round(Number(form.smallPrice) || 0)
  if (smallPriceNum > 0 && form.smallSize.trim() && form.smallSize.trim() !== volumeLabel) {
    variants.push({
      size: form.smallSize.trim(),
      price: smallPriceNum,
      originalPrice: Math.round(smallPriceNum * 1.15)
    })
  }
  variants.push({
    size: volumeLabel,
    price: priceNum,
    originalPrice: originalNum
  })

  const top = form.topNotes.trim() || 'Calabrian Bergamot, Cardamom'
  const heart = form.heartNotes.trim() || 'Damask Rose, Iris'
  const base = form.baseNotes.trim() || 'Smoked Oud, Sandalwood'

  return {
    ...(existingProduct || {}),
    id: form.id || `prod-${Date.now()}`,
    name: form.name.trim(),
    concentration: form.concentration.trim() || 'Eau de Parfum',
    gender: form.gender,
    category: form.category,
    categoryName,
    tagline: form.tagline.trim() || `${top} & ${base}`,
    notesSummary: form.notesSummary.trim() || `${top.split(',')[0]} • ${base.split(',')[0]}`,
    volumeLabel,
    price: priceNum,
    originalPrice: originalNum,
    rating: existingProduct?.rating || 4.8,
    reviewsCount: existingProduct?.reviewsCount || 12,
    badge: form.badge.trim(),
    stockQty: form.inStock ? Math.max(0, Math.round(Number(form.stockQty) || 0)) : 0,
    inStock: Boolean(form.inStock) && Math.max(0, Math.round(Number(form.stockQty) || 0)) > 0,
    sillage: form.sillage,
    longevityScore: existingProduct?.longevityScore || 86,
    notes: { top, heart, base },
    variants,
    sizes: variants.map((v) => v.size),
    image: form.image.trim() || FALLBACK_BOTTLE_IMG,
    description:
      form.description.trim() ||
      `Composed with ${top}, ${heart}, and ${base} for enduring presence.`,
    features: [
      `Top Notes: ${top}`,
      `Heart Notes: ${heart}`,
      `Base Notes: ${base}`,
      `Concentration: ${form.concentration.trim() || 'Eau de Parfum'}`
    ],
    specs: {
      volume: volumeLabel,
      longevity: form.longevity.trim() || '8–10 Hours',
      family: categoryName,
      origin: form.origin.trim() || 'Grasse, France'
    }
  }
}

const Admin = () => {
  const { primaryEmail, user } = useIsAdmin()
  const { formatPrice, showToast } = useCart()
  const products = useProducts()

  const [activeTab, setActiveTab] = useState('overview')
  const [orders, setOrders] = useState(() => getSavedOrders())
  const [promos, setPromos] = useState(() => getPromos())

  const [productQuery, setProductQuery] = useState('')
  const [showProductForm, setShowProductForm] = useState(false)
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM)

  const [orderStatusFilter, setOrderStatusFilter] = useState('all')
  const [orderQuery, setOrderQuery] = useState('')
  const [paymentFilter, setPaymentFilter] = useState('all')
  const [paymentQuery, setPaymentQuery] = useState('')
  const [receiptOrderId, setReceiptOrderId] = useState(null)

  const [promoForm, setPromoForm] = useState(EMPTY_PROMO_FORM)

  useEffect(() => {
    const syncOrders = () => setOrders(getSavedOrders())
    window.addEventListener(ORDERS_UPDATED_EVENT, syncOrders)
    window.addEventListener('storage', syncOrders)
    return () => {
      window.removeEventListener(ORDERS_UPDATED_EVENT, syncOrders)
      window.removeEventListener('storage', syncOrders)
    }
  }, [])

  const stats = useMemo(() => {
    const validOrders = orders.filter((ord) => ord.status !== 'cancelled')
    const totalRevenue = validOrders.reduce((sum, ord) => sum + parseOrderAmount(ord), 0)
    const activeShipments = validOrders.filter((ord) => ord.status !== 'delivered').length
    const totalUnitsInStock = products.reduce((sum, p) => sum + getProductStockQty(p), 0)
    const inStockCount = products.filter((p) => isProductInStock(p)).length
    const outOfStockCount = products.length - inStockCount
    const lowStockCount = products.filter((p) => {
      const q = getProductStockQty(p)
      return isProductInStock(p) && q <= 10
    }).length
    const activePromosCount = promos.filter((p) => p.active).length

    const paidOrders = orders.filter((ord) => getEffectivePaymentStatus(ord) === 'paid')
    const unpaidOrders = orders.filter((ord) => getEffectivePaymentStatus(ord) === 'unpaid')
    const refundedOrders = orders.filter((ord) => getEffectivePaymentStatus(ord) === 'refunded')

    return {
      totalRevenue,
      totalOrders: orders.length,
      activeShipments,
      cancelledOrders: orders.length - validOrders.length,
      totalProducts: products.length,
      totalUnitsInStock,
      inStockCount,
      lowStockCount,
      outOfStockCount,
      activePromosCount,
      paidBillsCount: paidOrders.length,
      paidRevenue: paidOrders.reduce((sum, ord) => sum + parseOrderAmount(ord), 0),
      unpaidBillsCount: unpaidOrders.length,
      unpaidAmount: unpaidOrders.reduce((sum, ord) => sum + parseOrderAmount(ord), 0),
      refundedBillsCount: refundedOrders.length,
      refundedAmount: refundedOrders.reduce((sum, ord) => sum + parseOrderAmount(ord), 0)
    }
  }, [orders, products, promos])

  const filteredBills = useMemo(() => {
    return orders.filter((ord) => {
      const payStatus = getEffectivePaymentStatus(ord)
      if (paymentFilter !== 'all' && payStatus !== paymentFilter) return false
      if (paymentQuery.trim()) {
        const q = paymentQuery.toLowerCase()
        const haystack = `BILL-${ord.orderId} ${ord.orderId} ${ord.recipient?.fullName || ''} ${ord.paymentMethodName || ''} ${ord.paymentDetails || ''}`.toLowerCase()
        return haystack.includes(q)
      }
      return true
    })
  }, [orders, paymentFilter, paymentQuery])

  const activeReceiptOrder = useMemo(
    () => orders.find((ord) => ord.orderId === receiptOrderId) || null,
    [orders, receiptOrderId]
  )

  const filteredProducts = useMemo(() => {
    if (!productQuery.trim()) return products
    const q = productQuery.toLowerCase()
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.categoryName?.toLowerCase().includes(q) ||
        p.gender?.toLowerCase().includes(q)
    )
  }, [products, productQuery])

  const filteredOrders = useMemo(() => {
    return orders.filter((ord) => {
      if (orderStatusFilter !== 'all' && ord.status !== orderStatusFilter) return false
      if (orderQuery.trim()) {
        const q = orderQuery.toLowerCase()
        const haystack = `${ord.orderId} ${ord.recipient?.fullName || ''} ${ord.recipient?.city || ''} ${ord.recipient?.zip || ''}`.toLowerCase()
        return haystack.includes(q)
      }
      return true
    })
  }, [orders, orderStatusFilter, orderQuery])

  const handleOpenAddProduct = () => {
    setProductForm(EMPTY_PRODUCT_FORM)
    setShowProductForm(true)
  }

  const handleOpenEditProduct = (product) => {
    setProductForm(formStateFromProduct(product))
    setShowProductForm(true)
  }

  const handleSaveProduct = (e) => {
    e.preventDefault()
    if (!productForm.name.trim()) {
      showToast('Please enter a fragrance name.', 'error')
      return
    }
    const existing = products.find((p) => p.id === productForm.id)
    const payload = buildProductPayload(productForm, existing)
    upsertProduct(payload)
    setShowProductForm(false)
    setProductForm(EMPTY_PRODUCT_FORM)
    showToast(`${payload.name} saved to catalog.`, 'success')
  }

  const handleDeleteProduct = (product) => {
    deleteProduct(product.id)
    showToast(`Removed ${product.name} from catalog.`, 'info')
  }

  const handleToggleStock = (product) => {
    const currentlyInStock = isProductInStock(product)
    toggleProductStock(product.id)
    showToast(
      currentlyInStock
        ? `${product.name} marked Out of Stock (0 units).`
        : `${product.name} marked In Stock.`,
      'info'
    )
  }

  const handleStockQtyChange = (product, nextQty) => {
    const clamped = Math.max(0, Math.round(Number(nextQty) || 0))
    updateProductStockQty(product.id, clamped)
  }

  const handleResetCatalog = () => {
    resetProductsToDefault()
    showToast('Catalog restored to default Velora fragrances.', 'info')
  }

  const handleOrderStatusChange = (orderId, nextStatus) => {
    const updated = updateOrderStatus(orderId, nextStatus)
    setOrders(updated)
    const label = getOrderStatusMeta(nextStatus).label
    showToast(`Order ${orderId} marked ${label}.`, 'success')
  }

  const handlePaymentStatusChange = (orderId, nextPaymentStatus) => {
    const updated = updateOrderPaymentStatus(orderId, nextPaymentStatus)
    setOrders(updated)
    const label = getPaymentStatusMeta(nextPaymentStatus).label
    showToast(`Bill BILL-${orderId} marked ${label}.`, 'success')
  }

  const handleSeedOrders = () => {
    const seeded = seedSampleOrder()
    setOrders(seeded)
    showToast('Sample Indian orders loaded for testing.', 'success')
  }

  const handleSavePromo = (e) => {
    e.preventDefault()
    if (!promoForm.code.trim()) {
      showToast('Enter a promo code.', 'error')
      return
    }
    const updated = upsertPromo(promoForm)
    setPromos(updated)
    setPromoForm(EMPTY_PROMO_FORM)
    showToast(`Promo code ${promoForm.code.trim().toUpperCase()} saved.`, 'success')
  }

  const handleTogglePromo = (code) => {
    const updated = togglePromoActive(code)
    setPromos(updated)
    showToast(`Updated ${code} status.`, 'info')
  }

  const handleDeletePromo = (code) => {
    const updated = deletePromo(code)
    setPromos(updated)
    showToast(`Deleted promo ${code}.`, 'info')
  }

  return (
    <main className="page-section">
      <div className="container">
        {/* Header */}
        <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-4">
          <div>
            <span className="eyebrow-label mb-1">Store Operations</span>
            <h1 className="editorial-heading display-6 fw-bold mb-1">Admin Dashboard</h1>
            <p className="text-secondary small mb-0">
              Signed in as <strong className="text-dark">{user?.fullName || primaryEmail || 'Admin'}</strong>
            </p>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <Link to="/products" className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1">
              View Storefront <ExternalLink size={13} />
            </Link>
            <button
              type="button"
              onClick={() => {
                setActiveTab('products')
                handleOpenAddProduct()
              }}
              className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1"
            >
              <Plus size={14} /> Add Fragrance
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <ul className="nav nav-tabs mb-4">
          <li className="nav-item">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`nav-link d-inline-flex align-items-center gap-2 ${
                activeTab === 'overview' ? 'active fw-semibold text-dark' : 'text-secondary'
              }`}
            >
              <LayoutDashboard size={15} /> Overview
            </button>
          </li>
          <li className="nav-item">
            <button
              type="button"
              onClick={() => setActiveTab('products')}
              className={`nav-link d-inline-flex align-items-center gap-2 ${
                activeTab === 'products' ? 'active fw-semibold text-dark' : 'text-secondary'
              }`}
            >
              <Package size={15} /> Fragrances ({products.length})
            </button>
          </li>
          <li className="nav-item">
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`nav-link d-inline-flex align-items-center gap-2 ${
                activeTab === 'orders' ? 'active fw-semibold text-dark' : 'text-secondary'
              }`}
            >
              <ShoppingBag size={15} /> Orders ({orders.length})
            </button>
          </li>
          <li className="nav-item">
            <button
              type="button"
              onClick={() => setActiveTab('payments')}
              className={`nav-link d-inline-flex align-items-center gap-2 ${
                activeTab === 'payments' ? 'active fw-semibold text-dark' : 'text-secondary'
              }`}
            >
              <Receipt size={15} /> Payments &amp; Bills
              {stats.unpaidBillsCount > 0 && (
                <span className="badge rounded-pill bg-warning-subtle text-warning-emphasis border border-warning-subtle">
                  {stats.unpaidBillsCount} Unpaid
                </span>
              )}
            </button>
          </li>
          <li className="nav-item">
            <button
              type="button"
              onClick={() => setActiveTab('promos')}
              className={`nav-link d-inline-flex align-items-center gap-2 ${
                activeTab === 'promos' ? 'active fw-semibold text-dark' : 'text-secondary'
              }`}
            >
              <Tag size={15} /> Promo Codes ({promos.length})
            </button>
          </li>
        </ul>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="d-flex flex-column gap-4">
            <div className="row g-3">
              <div className="col-12 col-sm-6 col-lg-3">
                <div className="card p-3 h-100">
                  <div className="d-flex align-items-center justify-content-between text-secondary small mb-1">
                    <span>Total Revenue</span>
                    <IndianRupee size={15} />
                  </div>
                  <strong className="mono h3 fw-bold mb-1">{formatPrice(stats.totalRevenue)}</strong>
                  <span className="text-secondary small">
                    Paid: {formatPrice(stats.paidRevenue)} • Unpaid: {formatPrice(stats.unpaidAmount)}
                  </span>
                </div>
              </div>

              <div className="col-12 col-sm-6 col-lg-3">
                <div className="card p-3 h-100">
                  <div className="d-flex align-items-center justify-content-between text-secondary small mb-1">
                    <span>Orders</span>
                    <ShoppingBag size={15} />
                  </div>
                  <strong className="mono h3 fw-bold mb-1">{stats.totalOrders}</strong>
                  <span className="text-secondary small">
                    {stats.activeShipments} active • {stats.cancelledOrders} cancelled
                  </span>
                </div>
              </div>

              <div className="col-12 col-sm-6 col-lg-3">
                <div className="card p-3 h-100">
                  <div className="d-flex align-items-center justify-content-between text-secondary small mb-1">
                    <span>Inventory Stock</span>
                    <Sparkles size={15} />
                  </div>
                  <strong className="mono h3 fw-bold mb-1">{stats.totalUnitsInStock} Units</strong>
                  <span className={`small ${stats.outOfStockCount > 0 ? 'text-danger fw-semibold' : 'text-success'}`}>
                    {stats.inStockCount}/{stats.totalProducts} fragrances in stock
                    {stats.lowStockCount > 0 ? ` • ${stats.lowStockCount} low` : ''}
                  </span>
                </div>
              </div>

              <div className="col-12 col-sm-6 col-lg-3">
                <div className="card p-3 h-100">
                  <div className="d-flex align-items-center justify-content-between text-secondary small mb-1">
                    <span>Active Promos</span>
                    <Tag size={15} />
                  </div>
                  <strong className="mono h3 fw-bold mb-1">{stats.activePromosCount}</strong>
                  <span className="text-secondary small">Live at checkout</span>
                </div>
              </div>
            </div>

            <div className="row g-4">
              <div className="col-12 col-lg-7">
                <div className="card p-3 p-md-4 h-100">
                  <div className="d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom">
                    <h2 className="h5 fw-bold mb-0">Recent Orders</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="btn btn-outline-secondary btn-sm"
                    >
                      Manage Orders
                    </button>
                  </div>

                  {orders.length === 0 ? (
                    <div className="text-center py-4">
                      <p className="text-secondary small mb-3">No customer orders recorded in this browser yet.</p>
                      <button type="button" onClick={handleSeedOrders} className="btn btn-primary btn-sm">
                        Load Sample Indian Orders
                      </button>
                    </div>
                  ) : (
                    <div className="table-responsive">
                      <table className="table table-sm align-middle mb-0">
                        <thead>
                          <tr className="small text-secondary text-uppercase">
                            <th>Order ID</th>
                            <th>Customer</th>
                            <th>Status</th>
                            <th className="text-end">Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {orders.slice(0, 5).map((ord) => {
                            const meta = getOrderStatusMeta(ord.status)
                            return (
                              <tr key={ord.orderId}>
                                <td className="mono fw-semibold">{ord.orderId}</td>
                                <td className="small">
                                  {ord.recipient?.fullName || 'Guest'}
                                  {ord.recipient?.city ? ` (${ord.recipient.city})` : ''}
                                </td>
                                <td>
                                  <span className={`badge rounded-pill ${meta.badgeClass}`}>
                                    {meta.label}
                                  </span>
                                </td>
                                <td className="text-end mono fw-semibold">{ord.totalAmount}</td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

              <div className="col-12 col-lg-5">
                <div className="card p-3 p-md-4 h-100">
                  <div className="d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom">
                    <h2 className="h5 fw-bold mb-0">Stock Snapshot</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('products')}
                      className="btn btn-outline-secondary btn-sm"
                    >
                      Edit Catalog
                    </button>
                  </div>

                  <div className="d-flex flex-column gap-2">
                    {products.slice(0, 6).map((item) => {
                      const inStock = isProductInStock(item)
                      const stockQty = getProductStockQty(item)
                      const isLow = inStock && stockQty <= 10
                      return (
                        <div key={item.id} className="d-flex align-items-center justify-content-between gap-2 p-2 border bg-light small">
                          <div className="d-flex align-items-center gap-2 overflow-hidden">
                            <img
                              src={item.image}
                              alt={item.name}
                              style={{ width: 32, height: 32, objectFit: 'cover' }}
                            />
                            <div className="overflow-hidden">
                              <strong className="d-block text-truncate">{item.name}</strong>
                              <span className="mono text-secondary">{formatPrice(item.price)}</span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleToggleStock(item)}
                            className={`badge rounded-pill border flex-shrink-0 ${
                              !inStock
                                ? 'bg-danger-subtle text-danger border-danger-subtle'
                                : isLow
                                ? 'bg-warning-subtle text-warning-emphasis border-warning-subtle'
                                : 'bg-success-subtle text-success border-success-subtle'
                            }`}
                          >
                            {!inStock
                              ? '0 — Out of Stock'
                              : `${stockQty} in stock${isLow ? ' (Low)' : ''}`}
                          </button>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS TAB */}
        {activeTab === 'products' && (
          <div className="d-flex flex-column gap-4">
            {showProductForm && (
              <div className="card p-3 p-md-4">
                <div className="d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom">
                  <h2 className="h5 fw-bold mb-0">
                    {productForm.id ? `Edit ${productForm.name}` : 'Add New Fragrance'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setShowProductForm(false)
                      setProductForm(EMPTY_PRODUCT_FORM)
                    }}
                    className="btn btn-outline-secondary btn-sm"
                  >
                    Cancel
                  </button>
                </div>

                <form onSubmit={handleSaveProduct} className="row g-3">
                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Fragrance Name *</label>
                    <input
                      type="text"
                      required
                      value={productForm.name}
                      onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                      placeholder="e.g. Velora Saffron Oud"
                      className="form-control"
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Concentration Label</label>
                    <input
                      type="text"
                      value={productForm.concentration}
                      onChange={(e) => setProductForm({ ...productForm, concentration: e.target.value })}
                      placeholder="e.g. Eau de Parfum for Men"
                      className="form-control"
                    />
                  </div>

                  <div className="col-12 col-sm-4">
                    <label className="form-label small fw-semibold">Gender</label>
                    <select
                      value={productForm.gender}
                      onChange={(e) => setProductForm({ ...productForm, gender: e.target.value })}
                      className="form-select"
                    >
                      {GENDER_OPTIONS.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-12 col-sm-4">
                    <label className="form-label small fw-semibold">Olfactory Category</label>
                    <select
                      value={productForm.category}
                      onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                      className="form-select"
                    >
                      {CATEGORY_OPTIONS.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-12 col-sm-4">
                    <label className="form-label small fw-semibold">Badge</label>
                    <input
                      type="text"
                      value={productForm.badge}
                      onChange={(e) => setProductForm({ ...productForm, badge: e.target.value })}
                      placeholder="Bestseller, New, Limited..."
                      className="form-control"
                    />
                  </div>

                  <div className="col-6 col-md-3">
                    <label className="form-label small fw-semibold">Primary Size</label>
                    <input
                      type="text"
                      value={productForm.volumeLabel}
                      onChange={(e) => setProductForm({ ...productForm, volumeLabel: e.target.value })}
                      placeholder="100 ml"
                      className="form-control"
                    />
                  </div>

                  <div className="col-6 col-md-3">
                    <label className="form-label small fw-semibold">Price (₹) *</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={productForm.price}
                      onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                      placeholder="2995"
                      className="form-control mono"
                    />
                  </div>

                  <div className="col-6 col-md-3">
                    <label className="form-label small fw-semibold">Original MRP (₹)</label>
                    <input
                      type="number"
                      min="1"
                      value={productForm.originalPrice}
                      onChange={(e) => setProductForm({ ...productForm, originalPrice: e.target.value })}
                      placeholder="3495"
                      className="form-control mono"
                    />
                  </div>

                  <div className="col-6 col-md-3">
                    <label className="form-label small fw-semibold">50 ml Price (₹ optional)</label>
                    <input
                      type="number"
                      min="0"
                      value={productForm.smallPrice}
                      onChange={(e) => setProductForm({ ...productForm, smallPrice: e.target.value })}
                      placeholder="1895"
                      className="form-control mono"
                    />
                  </div>

                  <div className="col-12 col-md-4">
                    <label className="form-label small fw-semibold">Top Notes</label>
                    <input
                      type="text"
                      value={productForm.topNotes}
                      onChange={(e) => setProductForm({ ...productForm, topNotes: e.target.value })}
                      placeholder="Black Cardamom, Saffron"
                      className="form-control"
                    />
                  </div>

                  <div className="col-12 col-md-4">
                    <label className="form-label small fw-semibold">Heart Notes</label>
                    <input
                      type="text"
                      value={productForm.heartNotes}
                      onChange={(e) => setProductForm({ ...productForm, heartNotes: e.target.value })}
                      placeholder="Smoked Oud, Turkish Rose"
                      className="form-control"
                    />
                  </div>

                  <div className="col-12 col-md-4">
                    <label className="form-label small fw-semibold">Base Notes</label>
                    <input
                      type="text"
                      value={productForm.baseNotes}
                      onChange={(e) => setProductForm({ ...productForm, baseNotes: e.target.value })}
                      placeholder="Cedarwood, Dry Amber"
                      className="form-control"
                    />
                  </div>

                  <div className="col-12 col-md-5">
                    <label className="form-label small fw-semibold">Image URL</label>
                    <input
                      type="url"
                      value={productForm.image}
                      onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                      placeholder="https://images.unsplash.com/..."
                      className="form-control"
                    />
                  </div>

                  <div className="col-6 col-md-3">
                    <label className="form-label small fw-semibold">Stock Qty (Units)</label>
                    <input
                      type="number"
                      min="0"
                      value={productForm.stockQty}
                      onChange={(e) => {
                        const raw = e.target.value
                        const num = Math.max(0, Math.round(Number(raw) || 0))
                        setProductForm({
                          ...productForm,
                          stockQty: raw,
                          inStock: num > 0
                        })
                      }}
                      className="form-control mono"
                    />
                  </div>

                  <div className="col-6 col-md-4 d-flex align-items-end">
                    <div className="form-check form-switch mb-2">
                      <input
                        id="adminInStock"
                        type="checkbox"
                        checked={productForm.inStock}
                        onChange={(e) => {
                          const checked = e.target.checked
                          const currentQty = Math.max(0, Math.round(Number(productForm.stockQty) || 0))
                          setProductForm({
                            ...productForm,
                            inStock: checked,
                            stockQty: checked
                              ? String(currentQty > 0 ? currentQty : DEFAULT_STOCK_QTY)
                              : '0'
                          })
                        }}
                        className="form-check-input"
                      />
                      <label htmlFor="adminInStock" className="form-check-label small fw-semibold">
                        Available In Stock
                      </label>
                    </div>
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-semibold">Description</label>
                    <textarea
                      rows={2}
                      value={productForm.description}
                      onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                      placeholder="Short editorial description for the product detail page..."
                      className="form-control"
                    />
                  </div>

                  <div className="col-12 d-flex justify-content-end gap-2">
                    <button type="submit" className="btn btn-primary px-4">
                      {productForm.id ? 'Update Fragrance' : 'Save Fragrance'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="row g-3">
              <div className="col-6 col-lg-3">
                <div className="card p-3">
                  <span className="text-secondary small">Total Units in Stock</span>
                  <strong className="mono h4 fw-bold mb-0">{stats.totalUnitsInStock}</strong>
                </div>
              </div>
              <div className="col-6 col-lg-3">
                <div className="card p-3">
                  <span className="text-secondary small">Products In Stock</span>
                  <strong className="mono h4 fw-bold text-success mb-0">
                    {stats.inStockCount} / {stats.totalProducts}
                  </strong>
                </div>
              </div>
              <div className="col-6 col-lg-3">
                <div className="card p-3">
                  <span className="text-secondary small">Low Stock (≤ 10)</span>
                  <strong className="mono h4 fw-bold text-warning-emphasis mb-0">{stats.lowStockCount}</strong>
                </div>
              </div>
              <div className="col-6 col-lg-3">
                <div className="card p-3">
                  <span className="text-secondary small">Out of Stock</span>
                  <strong className="mono h4 fw-bold text-danger mb-0">{stats.outOfStockCount}</strong>
                </div>
              </div>
            </div>

            <div className="card p-3 p-md-4">
              <div className="row g-2 align-items-center justify-content-between mb-3">
                <div className="col-12 col-md-5">
                  <div className="search-input-wrap">
                    <Search size={15} className="search-input-icon" />
                    <input
                      type="text"
                      value={productQuery}
                      onChange={(e) => setProductQuery(e.target.value)}
                      placeholder="Filter fragrances by name or family..."
                      className="form-control search-input-field"
                    />
                  </div>
                </div>

                <div className="col-12 col-md-auto d-flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleResetCatalog}
                    className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1"
                  >
                    <RotateCcw size={13} /> Reset Defaults
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenAddProduct}
                    className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1"
                  >
                    <Plus size={14} /> Add New Fragrance
                  </button>
                </div>
              </div>

              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr className="small text-secondary text-uppercase">
                      <th>Fragrance</th>
                      <th>Collection</th>
                      <th>Price (₹)</th>
                      <th>In Stock (Qty)</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((product) => {
                      const inStock = isProductInStock(product)
                      const stockQty = getProductStockQty(product)
                      const isLow = inStock && stockQty <= 10
                      return (
                        <tr key={product.id}>
                          <td>
                            <div className="d-flex align-items-center gap-3">
                              <img
                                src={product.image}
                                alt={product.name}
                                style={{ width: 44, height: 52, objectFit: 'cover' }}
                                className="border bg-light"
                              />
                              <div>
                                <strong className="d-block">{product.name}</strong>
                                <span className="text-secondary small">
                                  {product.volumeLabel} • {product.badge || 'Standard'}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="small">
                            <span className="d-block fw-semibold">{product.categoryName}</span>
                            <span className="text-secondary text-capitalize">{product.gender}</span>
                          </td>
                          <td className="mono">
                            <strong className="d-block">{formatPrice(product.price)}</strong>
                            {product.originalPrice > product.price && (
                              <span className="small text-muted text-decoration-line-through">
                                {formatPrice(product.originalPrice)}
                              </span>
                            )}
                          </td>
                          <td>
                            <div className="d-flex flex-wrap align-items-center gap-2">
                              <div className="input-group input-group-sm" style={{ width: 118 }}>
                                <button
                                  type="button"
                                  onClick={() => handleStockQtyChange(product, stockQty - 1)}
                                  className="btn btn-outline-secondary"
                                  aria-label={`Decrease stock for ${product.name}`}
                                >
                                  <Minus size={12} />
                                </button>
                                <input
                                  type="number"
                                  min="0"
                                  value={stockQty}
                                  onChange={(e) => handleStockQtyChange(product, e.target.value)}
                                  className="form-control text-center mono px-1"
                                  aria-label={`Stock quantity for ${product.name}`}
                                />
                                <button
                                  type="button"
                                  onClick={() => handleStockQtyChange(product, stockQty + 1)}
                                  className="btn btn-outline-secondary"
                                  aria-label={`Increase stock for ${product.name}`}
                                >
                                  <Plus size={12} />
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleToggleStock(product)}
                                className={`badge rounded-pill border ${
                                  !inStock
                                    ? 'bg-danger-subtle text-danger border-danger-subtle'
                                    : isLow
                                    ? 'bg-warning-subtle text-warning-emphasis border-warning-subtle'
                                    : 'bg-success-subtle text-success border-success-subtle'
                                }`}
                              >
                                {!inStock ? (
                                  <span className="d-inline-flex align-items-center gap-1">
                                    <AlertTriangle size={11} /> Out of Stock
                                  </span>
                                ) : isLow ? (
                                  <span className="d-inline-flex align-items-center gap-1">
                                    <AlertTriangle size={11} /> {stockQty} Low
                                  </span>
                                ) : (
                                  <span className="d-inline-flex align-items-center gap-1">
                                    <CheckCircle2 size={11} /> {stockQty} In Stock
                                  </span>
                                )}
                              </button>
                            </div>
                          </td>
                          <td className="text-end">
                            <div className="d-inline-flex gap-1">
                              <button
                                type="button"
                                onClick={() => handleOpenEditProduct(product)}
                                className="btn btn-outline-secondary btn-sm"
                                title={`Edit ${product.name}`}
                                aria-label={`Edit ${product.name}`}
                              >
                                <Pencil size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(product)}
                                className="btn btn-outline-danger btn-sm"
                                title={`Delete ${product.name}`}
                                aria-label={`Delete ${product.name}`}
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ORDERS TAB */}
        {activeTab === 'orders' && (
          <div className="card p-3 p-md-4">
            <div className="row g-2 align-items-center justify-content-between mb-3">
              <div className="col-12 col-lg-auto d-flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setOrderStatusFilter('all')}
                  className={`filter-tab-btn ${orderStatusFilter === 'all' ? 'active' : ''}`}
                  style={{ padding: '6px 12px', fontSize: 11 }}
                >
                  All ({orders.length})
                </button>
                {ORDER_STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setOrderStatusFilter(opt.value)}
                    className={`filter-tab-btn ${orderStatusFilter === opt.value ? 'active' : ''}`}
                    style={{ padding: '6px 12px', fontSize: 11 }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="col-12 col-lg-4">
                <div className="search-input-wrap">
                  <Search size={15} className="search-input-icon" />
                  <input
                    type="text"
                    value={orderQuery}
                    onChange={(e) => setOrderQuery(e.target.value)}
                    placeholder="Search Order ID, name, or city..."
                    className="form-control search-input-field"
                  />
                </div>
              </div>
            </div>

            {orders.length === 0 ? (
              <div className="text-center py-5">
                <h2 className="h5 fw-bold mb-2">No Orders Recorded Yet</h2>
                <p className="text-secondary small mx-auto mb-3" style={{ maxWidth: 420 }}>
                  Place an order through Checkout or load sample orders to test status transitions and tracking.
                </p>
                <button type="button" onClick={handleSeedOrders} className="btn btn-primary btn-sm">
                  Load Sample Indian Orders
                </button>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr className="small text-secondary text-uppercase">
                      <th>Order</th>
                      <th>Customer</th>
                      <th>Payment</th>
                      <th>Total (₹)</th>
                      <th>Status</th>
                      <th className="text-end">Tools</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((order) => {
                      const payMeta = getPaymentStatusMeta(order)
                      return (
                        <tr key={order.orderId}>
                          <td>
                            <strong className="mono d-block">{order.orderId}</strong>
                            <span className="text-secondary small">
                              {order.date} • {(Array.isArray(order.items) ? order.items : []).reduce((acc, i) => acc + (i.quantity || 1), 0)} item(s)
                            </span>
                          </td>
                          <td className="small">
                            <strong className="d-block">{order.recipient?.fullName || 'Guest Customer'}</strong>
                            <span className="text-secondary">
                              {order.recipient?.city || 'India'}
                              {order.recipient?.zip ? ` — ${order.recipient.zip}` : ''}
                            </span>
                          </td>
                          <td className="small">
                            <span className="d-block">{order.paymentMethodName || 'Online'}</span>
                            <span className={`badge rounded-pill mt-1 ${payMeta.badgeClass}`}>
                              {payMeta.label}
                            </span>
                          </td>
                          <td className="mono fw-bold">{order.totalAmount}</td>
                          <td style={{ minWidth: 165 }}>
                            <select
                              value={order.status || 'confirmed'}
                              onChange={(e) => handleOrderStatusChange(order.orderId, e.target.value)}
                              className="form-select form-select-sm"
                              aria-label={`Update status for ${order.orderId}`}
                            >
                              {ORDER_STATUS_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="text-end">
                            <div className="d-inline-flex gap-1">
                              <button
                                type="button"
                                onClick={() => setReceiptOrderId(order.orderId)}
                                className="btn btn-outline-secondary btn-sm"
                                title="View Bill & Receipt"
                                aria-label={`View receipt for ${order.orderId}`}
                              >
                                <Eye size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  downloadReceiptFile(order, formatPrice)
                                  showToast('Receipt downloaded.', 'success')
                                }}
                                className="btn btn-outline-secondary btn-sm"
                                title="Download Receipt"
                                aria-label={`Download receipt for ${order.orderId}`}
                              >
                                <Download size={13} />
                              </button>
                              <Link
                                to={`/track-order?id=${order.orderId}`}
                                className="btn btn-outline-secondary btn-sm"
                                title="Open Order Tracking"
                                aria-label={`Track ${order.orderId}`}
                              >
                                <ExternalLink size={13} />
                              </Link>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* PAYMENTS & BILLS TAB */}
        {activeTab === 'payments' && (
          <div className="d-flex flex-column gap-4">
            <div className="row g-3">
              <div className="col-12 col-md-4">
                <div className="card p-3 h-100">
                  <span className="text-secondary small mb-1">Paid Bills Collected</span>
                  <strong className="mono h3 fw-bold text-success mb-1">
                    {formatPrice(stats.paidRevenue)}
                  </strong>
                  <span className="text-secondary small">{stats.paidBillsCount} bill(s) settled</span>
                </div>
              </div>

              <div className="col-12 col-md-4">
                <div className="card p-3 h-100">
                  <span className="text-secondary small mb-1">Unpaid / Pending Bills (COD)</span>
                  <strong className="mono h3 fw-bold text-warning-emphasis mb-1">
                    {formatPrice(stats.unpaidAmount)}
                  </strong>
                  <span className="text-secondary small">{stats.unpaidBillsCount} bill(s) awaiting payment</span>
                </div>
              </div>

              <div className="col-12 col-md-4">
                <div className="card p-3 h-100">
                  <span className="text-secondary small mb-1">Refunded Bills</span>
                  <strong className="mono h3 fw-bold text-secondary mb-1">
                    {formatPrice(stats.refundedAmount)}
                  </strong>
                  <span className="text-secondary small">{stats.refundedBillsCount} refunded bill(s)</span>
                </div>
              </div>
            </div>

            <div className="card p-3 p-md-4">
              <div className="row g-2 align-items-center justify-content-between mb-3">
                <div className="col-12 col-lg-auto d-flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentFilter('all')}
                    className={`filter-tab-btn ${paymentFilter === 'all' ? 'active' : ''}`}
                    style={{ padding: '6px 12px', fontSize: 11 }}
                  >
                    All Bills ({orders.length})
                  </button>
                  {PAYMENT_STATUS_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setPaymentFilter(opt.value)}
                      className={`filter-tab-btn ${paymentFilter === opt.value ? 'active' : ''}`}
                      style={{ padding: '6px 12px', fontSize: 11 }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="col-12 col-lg-4">
                  <div className="search-input-wrap">
                    <Search size={15} className="search-input-icon" />
                    <input
                      type="text"
                      value={paymentQuery}
                      onChange={(e) => setPaymentQuery(e.target.value)}
                      placeholder="Search Bill ID, customer, UPI/Card..."
                      className="form-control search-input-field"
                    />
                  </div>
                </div>
              </div>

              {orders.length === 0 ? (
                <div className="text-center py-5">
                  <h2 className="h5 fw-bold mb-2">No Payment Bills Yet</h2>
                  <p className="text-secondary small mx-auto mb-3" style={{ maxWidth: 440 }}>
                    Place an order or load sample Indian orders (includes Paid UPI/Card and Unpaid Cash on Delivery bills).
                  </p>
                  <button type="button" onClick={handleSeedOrders} className="btn btn-primary btn-sm">
                    Load Sample Indian Orders
                  </button>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table align-middle mb-0">
                    <thead>
                      <tr className="small text-secondary text-uppercase">
                        <th>Bill / Order</th>
                        <th>Customer</th>
                        <th>Payment Method</th>
                        <th>Amount (₹)</th>
                        <th>Bill Status</th>
                        <th className="text-end">Receipt</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBills.map((order) => {
                        const payStatus = getEffectivePaymentStatus(order)
                        const payMeta = getPaymentStatusMeta(payStatus)
                        return (
                          <tr key={order.orderId}>
                            <td>
                              <strong className="mono d-block">BILL-{order.orderId}</strong>
                              <span className="text-secondary small">
                                {order.orderId} • {order.date}
                              </span>
                            </td>
                            <td className="small">
                              <strong className="d-block">{order.recipient?.fullName || 'Guest Customer'}</strong>
                              <span className="text-secondary">
                                {order.recipient?.city || 'India'}
                                {order.recipient?.phone ? ` • ${order.recipient.phone}` : ''}
                              </span>
                            </td>
                            <td className="small">
                              <span className="d-block fw-semibold">{order.paymentMethodName || 'Online Payment'}</span>
                              <span className="text-secondary mono">{order.paymentDetails || '—'}</span>
                            </td>
                            <td className="mono fw-bold">{order.totalAmount}</td>
                            <td style={{ minWidth: 185 }}>
                              <div className="d-flex align-items-center gap-2">
                                <span className={`badge rounded-pill ${payMeta.badgeClass}`}>
                                  {payMeta.label}
                                </span>
                                <select
                                  value={payStatus}
                                  onChange={(e) => handlePaymentStatusChange(order.orderId, e.target.value)}
                                  className="form-select form-select-sm"
                                  aria-label={`Update bill status for BILL-${order.orderId}`}
                                  style={{ width: 112 }}
                                >
                                  {PAYMENT_STATUS_OPTIONS.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                      {opt.label}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </td>
                            <td className="text-end">
                              <div className="d-inline-flex gap-1">
                                <button
                                  type="button"
                                  onClick={() => setReceiptOrderId(order.orderId)}
                                  className="btn btn-outline-primary btn-sm d-inline-flex align-items-center gap-1"
                                >
                                  <Eye size={13} /> View Bill
                                </button>
                                <button
                                  type="button"
                                  onClick={() => printReceiptFile(order, formatPrice)}
                                  className="btn btn-outline-secondary btn-sm"
                                  title="Print Receipt"
                                  aria-label={`Print receipt for BILL-${order.orderId}`}
                                >
                                  <Printer size={13} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    downloadReceiptFile(order, formatPrice)
                                    showToast('Receipt downloaded.', 'success')
                                  }}
                                  className="btn btn-outline-secondary btn-sm"
                                  title="Download Receipt"
                                  aria-label={`Download receipt for BILL-${order.orderId}`}
                                >
                                  <Download size={13} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* PROMO CODES TAB */}
        {activeTab === 'promos' && (
          <div className="row g-4 align-items-start">
            <div className="col-12 col-lg-4">
              <div className="card p-3 p-md-4">
                <h2 className="h5 fw-bold mb-3">Create / Update Promo Code</h2>
                <form onSubmit={handleSavePromo} className="d-flex flex-column gap-3">
                  <div>
                    <label className="form-label small fw-semibold">Promo Code *</label>
                    <input
                      type="text"
                      required
                      value={promoForm.code}
                      onChange={(e) =>
                        setPromoForm({ ...promoForm, code: e.target.value.toUpperCase() })
                      }
                      placeholder="e.g. DIWALI25"
                      className="form-control mono"
                    />
                  </div>

                  <div>
                    <label className="form-label small fw-semibold">Discount Percentage (%)</label>
                    <input
                      type="number"
                      min="1"
                      max="90"
                      required
                      value={promoForm.discountPercent}
                      onChange={(e) =>
                        setPromoForm({ ...promoForm, discountPercent: e.target.value })
                      }
                      className="form-control mono"
                    />
                  </div>

                  <div>
                    <label className="form-label small fw-semibold">Note / Campaign</label>
                    <input
                      type="text"
                      value={promoForm.description}
                      onChange={(e) => setPromoForm({ ...promoForm, description: e.target.value })}
                      placeholder="Festive offer across India"
                      className="form-control"
                    />
                  </div>

                  <div className="form-check form-switch">
                    <input
                      id="promoActiveCheck"
                      type="checkbox"
                      checked={promoForm.active}
                      onChange={(e) => setPromoForm({ ...promoForm, active: e.target.checked })}
                      className="form-check-input"
                    />
                    <label htmlFor="promoActiveCheck" className="form-check-label small fw-semibold">
                      Active at Checkout
                    </label>
                  </div>

                  <button type="submit" className="btn btn-primary w-100">
                    Save Promo Code
                  </button>
                </form>
              </div>
            </div>

            <div className="col-12 col-lg-8">
              <div className="card p-3 p-md-4">
                <h2 className="h5 fw-bold mb-3">Active &amp; Saved Promo Codes</h2>
                <div className="table-responsive">
                  <table className="table align-middle mb-0">
                    <thead>
                      <tr className="small text-secondary text-uppercase">
                        <th>Code</th>
                        <th>Discount</th>
                        <th>Description</th>
                        <th>Status</th>
                        <th className="text-end">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {promos.map((promo) => (
                        <tr key={promo.code}>
                          <td className="mono fw-bold">{promo.code}</td>
                          <td className="mono">{promo.discountPercent}% OFF</td>
                          <td className="small text-secondary">{promo.description}</td>
                          <td>
                            <button
                              type="button"
                              onClick={() => handleTogglePromo(promo.code)}
                              className={`badge rounded-pill border ${
                                promo.active
                                  ? 'bg-success-subtle text-success border-success-subtle'
                                  : 'bg-secondary-subtle text-secondary border-secondary-subtle'
                              }`}
                            >
                              {promo.active ? 'Active' : 'Paused'}
                            </button>
                          </td>
                          <td className="text-end">
                            <button
                              type="button"
                              onClick={() => handleDeletePromo(promo.code)}
                              className="btn btn-outline-danger btn-sm"
                              aria-label={`Delete ${promo.code}`}
                            >
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <AdminReceiptModal
        order={activeReceiptOrder}
        onClose={() => setReceiptOrderId(null)}
        onChangePaymentStatus={handlePaymentStatusChange}
        onDownloadReceipt={(ord) => {
          downloadReceiptFile(ord, formatPrice)
          showToast('Receipt downloaded.', 'success')
        }}
        onPrintReceipt={(ord) => printReceiptFile(ord, formatPrice)}
        formatPrice={formatPrice}
      />
    </main>
  )
}

export default Admin
