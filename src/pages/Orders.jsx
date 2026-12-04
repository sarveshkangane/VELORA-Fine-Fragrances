import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Package, Truck, Download, RotateCcw, XCircle, ArrowRight } from 'lucide-react'
import { useCart } from '../context/CartContext'
import {
  getSavedOrders,
  cancelOrderRecord,
  getOrderStatusMeta,
  getPaymentStatusMeta,
  ORDERS_UPDATED_EVENT
} from '../utils/orders'
import { downloadReceiptFile } from '../utils/receipt'
import CancelOrderModal from '../components/CancelOrderModal'

const Orders = () => {
  const { addToCart, formatPrice, showToast } = useCart()
  const [orders, setOrders] = useState(() => getSavedOrders())
  const [cancelTarget, setCancelTarget] = useState(null)

  useEffect(() => {
    const syncOrders = () => setOrders(getSavedOrders())
    window.addEventListener(ORDERS_UPDATED_EVENT, syncOrders)
    window.addEventListener('storage', syncOrders)
    return () => {
      window.removeEventListener(ORDERS_UPDATED_EVENT, syncOrders)
      window.removeEventListener('storage', syncOrders)
    }
  }, [])

  const handleReorder = (order) => {
    if (!order.items || order.items.length === 0) return
    order.items.forEach((item) => addToCart(item, item.quantity || 1))
    showToast(`Added ${order.items.length} item(s) from ${order.orderId} to your bag.`, 'success')
  }

  const handleConfirmCancel = ({ orderId, reason, note }) => {
    const updated = cancelOrderRecord({ orderId, reason, note })
    setOrders(updated)
    setCancelTarget(null)
    showToast(`Order ${orderId} cancelled.`, 'info')
  }

  return (
    <main className="page-section">
      <div className="container">
        <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-4">
          <div>
            <span className="eyebrow-label mb-1">Order History</span>
            <h1 className="editorial-heading display-6 fw-bold mb-1">My Orders</h1>
            <p className="text-secondary mb-0">
              Track shipments, download receipts, reorder favorites, or cancel active orders.
            </p>
          </div>
          <Link to="/products" className="btn btn-outline-secondary btn-sm">
            Continue Shopping
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="empty-state-box">
            <div className="empty-state-icon">
              <Package size={26} />
            </div>
            <h2 className="h4 fw-bold mb-2">No orders placed yet</h2>
            <p className="text-secondary small mx-auto mb-4" style={{ maxWidth: 380 }}>
              Once you place an order, it will appear here with tracking and downloadable receipts.
            </p>
            <Link to="/products" className="btn btn-primary d-inline-flex align-items-center gap-2">
              Browse Fragrances <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className="d-flex flex-column gap-3">
            {orders.map((order) => {
              const isCancelled = order.status === 'cancelled'
              const statusMeta = getOrderStatusMeta(order.status)
              const paymentMeta = getPaymentStatusMeta(order)
              return (
                <div key={order.orderId} className="card p-3 p-md-4">
                  <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 pb-3 border-bottom">
                    <div>
                      <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                        <strong className="mono h5 mb-0">{order.orderId}</strong>
                        <span className={`badge rounded-pill ${statusMeta.badgeClass}`}>
                          {statusMeta.label}
                        </span>
                        <span className={`badge rounded-pill ${paymentMeta.badgeClass}`}>
                          Bill: {paymentMeta.label}
                        </span>
                      </div>
                      <p className="text-secondary small mb-0">
                        Placed on {order.date} {order.time ? `• ${order.time}` : ''} • {order.paymentMethodName}
                      </p>
                    </div>

                    <div className="text-md-end">
                      <span className="text-secondary small d-block">Total</span>
                      <strong className="mono h5 mb-0">{order.totalAmount}</strong>
                    </div>
                  </div>

                  {order.items && order.items.length > 0 && (
                    <div className="d-flex flex-wrap gap-2 py-3 border-bottom">
                      {order.items.map((item, idx) => (
                        <Link
                          key={idx}
                          to={`/product/${item.id}`}
                          className="d-flex align-items-center gap-2 p-2 border bg-light text-dark small"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            style={{ width: 36, height: 42, objectFit: 'cover' }}
                          />
                          <div>
                            <strong className="d-block">{item.name}</strong>
                            <span className="text-secondary mono" style={{ fontSize: 11 }}>
                              {item.selectedSize || item.volumeLabel} • Qty {item.quantity || 1}
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}

                  {isCancelled && (
                    <div className="alert alert-danger py-2 px-3 mt-3 mb-0 small">
                      <strong>Cancelled:</strong> {order.cancelReason} — {order.refundStatus}
                    </div>
                  )}

                  <div className="d-flex flex-wrap gap-2 pt-3">
                    <Link
                      to={`/track-order?id=${order.orderId}`}
                      className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1"
                    >
                      <Truck size={14} /> Track Order
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        downloadReceiptFile(order, formatPrice)
                        showToast('Receipt downloaded.', 'success')
                      }}
                      className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1"
                    >
                      <Download size={14} /> Download Receipt
                    </button>

                    {order.items && order.items.length > 0 && (
                      <button
                        type="button"
                        onClick={() => handleReorder(order)}
                        className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1"
                      >
                        <RotateCcw size={14} /> Reorder
                      </button>
                    )}

                    {!isCancelled && (
                      <button
                        type="button"
                        onClick={() => setCancelTarget(order)}
                        className="btn btn-outline-danger btn-sm ms-sm-auto d-inline-flex align-items-center gap-1"
                      >
                        <XCircle size={14} /> Cancel Order
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <CancelOrderModal
        isOpen={!!cancelTarget}
        order={cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirmCancel={handleConfirmCancel}
      />
    </main>
  )
}

export default Orders
