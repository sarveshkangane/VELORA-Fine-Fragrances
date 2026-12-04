import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Truck, CheckCircle2, XCircle, Download } from 'lucide-react'
import { useCart } from '../context/CartContext'
import CancelOrderModal from '../components/CancelOrderModal'
import { downloadReceiptFile } from '../utils/receipt'
import {
  getSavedOrders,
  cancelOrderRecord,
  getOrderStatusMeta,
  ORDERS_UPDATED_EVENT
} from '../utils/orders'

const OrderTracking = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialOrder = searchParams.get('id') || 'VLR-849201'
  const { showToast, formatPrice } = useCart()

  const [trackingInput, setTrackingInput] = useState(initialOrder)
  const [currentTrackingId, setCurrentTrackingId] = useState(initialOrder)
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false)

  const [savedOrders, setSavedOrders] = useState(() => getSavedOrders())

  useEffect(() => {
    const syncOrders = () => setSavedOrders(getSavedOrders())
    window.addEventListener(ORDERS_UPDATED_EVENT, syncOrders)
    window.addEventListener('storage', syncOrders)
    return () => {
      window.removeEventListener(ORDERS_UPDATED_EVENT, syncOrders)
      window.removeEventListener('storage', syncOrders)
    }
  }, [])

  const matchedOrder = savedOrders.find(
    (ord) => ord.orderId.toUpperCase() === currentTrackingId.toUpperCase()
  )

  const activeStatus = matchedOrder?.status || 'in_transit'
  const statusMeta = getOrderStatusMeta(activeStatus)
  const isCancelled = activeStatus === 'cancelled'
  const isDelivered = activeStatus === 'delivered'

  const handleSearch = (e) => {
    e.preventDefault()
    if (trackingInput.trim()) {
      const clean = trackingInput.trim().toUpperCase()
      setCurrentTrackingId(clean)
      setSearchParams({ id: clean })
    }
  }

  const orderToCancel = matchedOrder || {
    orderId: currentTrackingId,
    totalAmount: '',
    paymentMethodName: 'Original Payment Method'
  }

  const handleConfirmCancel = ({ orderId, reason, note }) => {
    const updatedOrders = cancelOrderRecord({ orderId, reason, note })
    setSavedOrders(updatedOrders)
    setIsCancelModalOpen(false)
    showToast(`Order ${orderId} has been cancelled.`, 'info')
  }

  const stageOrder = ['confirmed', 'packed', 'in_transit', 'delivered']
  const currentStageIdx = Math.max(0, stageOrder.indexOf(activeStatus))

  const checkpoints = isCancelled
    ? [
        {
          title: 'Order Placed',
          time: matchedOrder?.date || 'Recently',
          completed: true
        },
        {
          title: 'Order Cancelled',
          time: matchedOrder?.cancelledAt || 'Just now',
          current: true,
          completed: true,
          desc: `Reason: ${matchedOrder?.cancelReason || 'Cancelled by customer'}`
        },
        {
          title: matchedOrder?.refundStatus || 'Refund Initiated',
          time: '3–5 business days',
          completed: true
        }
      ]
    : [
        {
          title: 'Order Placed',
          time: matchedOrder ? `${matchedOrder.date}` : 'Oct 21',
          completed: currentStageIdx >= 0,
          current: currentStageIdx === 0
        },
        {
          title: 'Packed & Ready',
          time: currentStageIdx >= 1 ? 'Prepared at Atelier' : 'Pending',
          completed: currentStageIdx >= 1,
          current: currentStageIdx === 1
        },
        {
          title: 'In Transit',
          time: currentStageIdx >= 2 ? 'On the way' : 'Awaiting dispatch',
          completed: currentStageIdx >= 2,
          current: currentStageIdx === 2
        },
        {
          title: 'Delivered',
          time: isDelivered ? 'Delivered' : 'Expected Tomorrow',
          completed: isDelivered,
          current: isDelivered
        }
      ]

  return (
    <main className="page-section">
      <div className="container">
        <div className="text-center mx-auto mb-4" style={{ maxWidth: 600 }}>
          <span className="eyebrow-label mb-2">Tracking</span>
          <h1 className="editorial-heading display-6 fw-bold mb-2">Track Order</h1>
          <p className="text-secondary mb-0">
            Enter your order ID to view status, download a receipt, or cancel an active order.
          </p>
        </div>

        <div className="mx-auto mb-4" style={{ maxWidth: 520 }}>
          <form onSubmit={handleSearch} className="input-group">
            <input
              type="text"
              value={trackingInput}
              onChange={(e) => setTrackingInput(e.target.value)}
              placeholder="Order ID (e.g. VLR-849201)"
              className="form-control mono"
            />
            <button type="submit" className="btn btn-primary px-4">
              Track
            </button>
          </form>
          <div className="text-center mt-2">
            <Link to="/orders" className="small fw-semibold text-primary">
              View All Orders →
            </Link>
          </div>
        </div>

        <div className="row g-4 align-items-start">
          <div className="col-12 col-lg-7">
            <div className="card p-4">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 pb-3 border-bottom">
                <div>
                  <span className="text-secondary mono" style={{ fontSize: 11 }}>ORDER ID</span>
                  <h2 className="mono h4 fw-bold mb-0">{currentTrackingId}</h2>
                  {matchedOrder && (
                    <p className="text-secondary small mb-0">
                      {matchedOrder.date} {matchedOrder.totalAmount ? `• ${matchedOrder.totalAmount}` : ''}
                    </p>
                  )}
                </div>

                <div className="d-flex flex-wrap align-items-center gap-2">
                  <span
                    className={`badge rounded-pill d-inline-flex align-items-center gap-1 ${statusMeta.badgeClass}`}
                  >
                    {isCancelled ? (
                      <XCircle size={13} />
                    ) : isDelivered ? (
                      <CheckCircle2 size={13} />
                    ) : (
                      <Truck size={13} />
                    )}
                    {statusMeta.label}
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      const receiptOrder = matchedOrder || {
                        orderId: currentTrackingId,
                        status: 'confirmed',
                        date: 'Oct 21',
                        totalAmount: '₹2,995',
                        paymentMethodName: 'Credit Card',
                        shippingMethod: 'Standard Express',
                        items: []
                      }
                      downloadReceiptFile(receiptOrder, formatPrice)
                      showToast('Receipt downloaded.', 'success')
                    }}
                    className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1"
                  >
                    <Download size={14} /> Download Receipt
                  </button>

                  {!isCancelled && (
                    <button
                      type="button"
                      onClick={() => setIsCancelModalOpen(true)}
                      className="btn btn-outline-danger btn-sm d-inline-flex align-items-center gap-1"
                    >
                      <XCircle size={14} /> Cancel Order
                    </button>
                  )}
                </div>
              </div>

              <div className="progress my-4" style={{ height: 8 }}>
                <div
                  className={`progress-bar ${isCancelled ? 'bg-danger' : isDelivered ? 'bg-success' : ''}`}
                  style={{ width: `${statusMeta.progress}%` }}
                />
              </div>

              {isCancelled ? (
                <div className="alert alert-danger mb-0 small">
                  <strong className="d-block">Order Cancelled</strong>
                  <span>
                    Reason: {matchedOrder?.cancelReason}
                    {matchedOrder?.cancelNote ? ` — "${matchedOrder.cancelNote}"` : ''}
                  </span>
                  <span className="d-block mt-1 fw-semibold">
                    {matchedOrder?.refundStatus || 'Refund initiated.'}
                  </span>
                </div>
              ) : (
                <div className="d-flex justify-content-between small text-secondary">
                  <span className="d-inline-flex align-items-center gap-1">
                    <CheckCircle2 size={14} className="text-success" /> Mumbai, India
                  </span>
                  <span>Estimated Delivery: Tomorrow</span>
                </div>
              )}

              {matchedOrder?.items && matchedOrder.items.length > 0 && (
                <div className="d-flex flex-wrap gap-2 mt-3 pt-3 border-top">
                  {matchedOrder.items.map((it, idx) => (
                    <div key={idx} className="d-flex align-items-center gap-2 px-2 py-1 border rounded-3 small bg-light">
                      <img src={it.image} alt={it.name} style={{ width: 28, height: 28, objectFit: 'contain' }} />
                      <span>{it.quantity || 1}x {it.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="col-12 col-lg-5">
            <div className="card p-4">
              <h3 className="h5 fw-bold pb-3 mb-3 border-bottom">Order Status</h3>

              <div className="d-flex flex-column gap-3">
                {checkpoints.map((step, idx) => (
                  <div key={idx} className="d-flex align-items-start gap-3">
                    <div
                      className={`timeline-dot ${
                        isCancelled && step.current
                          ? 'cancelled'
                          : step.current
                          ? 'current'
                          : step.completed
                          ? 'completed'
                          : ''
                      }`}
                    >
                      {step.completed && !step.current ? '✓' : isCancelled && step.current ? '✕' : idx + 1}
                    </div>
                    <div>
                      <h4
                        className={`h6 fw-bold mb-0 ${
                          isCancelled && step.current
                            ? 'text-danger'
                            : step.current
                            ? 'text-primary'
                            : ''
                        }`}
                      >
                        {step.title}
                      </h4>
                      <p className="text-secondary small mb-0">{step.time}</p>
                      {step.desc && <p className="text-secondary small mb-0 mt-1">{step.desc}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <CancelOrderModal
        isOpen={isCancelModalOpen}
        order={orderToCancel}
        onClose={() => setIsCancelModalOpen(false)}
        onConfirmCancel={handleConfirmCancel}
      />
    </main>
  )
}

export default OrderTracking
