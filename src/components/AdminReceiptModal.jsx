import { X, Download, Printer, CheckCircle2, Clock } from 'lucide-react'
import {
  getEffectivePaymentStatus,
  getPaymentStatusMeta,
  getOrderStatusMeta,
  PAYMENT_STATUS_OPTIONS
} from '../utils/orders'

const AdminReceiptModal = ({
  order,
  onClose,
  onChangePaymentStatus,
  onDownloadReceipt,
  onPrintReceipt,
  formatPrice
}) => {
  if (!order) return null

  const paymentStatus = getEffectivePaymentStatus(order)
  const paymentMeta = getPaymentStatusMeta(paymentStatus)
  const orderMeta = getOrderStatusMeta(order.status)
  const items = Array.isArray(order.items) ? order.items : []
  const recipient = order.recipient || {}

  return (
    <div className="modal-backdrop-custom" onClick={onClose}>
      <div className="modal-panel-custom modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header-custom">
          <div>
            <span className="eyebrow-label mb-1">Payment Bill &amp; Receipt</span>
            <h2 className="h5 fw-bold mb-0 mono">BILL-{order.orderId}</h2>
          </div>

          <button type="button" onClick={onClose} className="icon-btn" aria-label="Close receipt">
            <X size={16} />
          </button>
        </div>

        <div className="p-3 p-md-4 overflow-y-auto d-flex flex-column gap-3">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 pb-3 border-bottom">
            <div className="small text-secondary">
              <strong className="text-dark">Order:</strong>{' '}
              <span className="mono">{order.orderId}</span> • {order.date}
              {order.time ? ` • ${order.time}` : ''}
            </div>

            <div className="d-flex flex-wrap align-items-center gap-2">
              <span className={`badge rounded-pill d-inline-flex align-items-center gap-1 ${paymentMeta.badgeClass}`}>
                {paymentStatus === 'paid' ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                Bill: {paymentMeta.label}
              </span>
              <span className={`badge rounded-pill ${orderMeta.badgeClass}`}>
                Order: {orderMeta.label}
              </span>
            </div>
          </div>

          <div className="row g-3 small">
            <div className="col-12 col-md-6">
              <div className="p-3 bg-light border h-100">
                <strong className="d-block text-uppercase mb-2" style={{ fontSize: 11, letterSpacing: '0.08em' }}>
                  Customer &amp; Delivery
                </strong>
                <p className="fw-semibold mb-1">{recipient.fullName || 'Guest Customer'}</p>
                {recipient.address && (
                  <p className="text-secondary mb-1">
                    {recipient.address}, {recipient.city} {recipient.state} {recipient.zip}
                  </p>
                )}
                {recipient.phone && <p className="text-secondary mb-1">{recipient.phone}</p>}
                {recipient.email && <p className="text-secondary mb-0">{recipient.email}</p>}
              </div>
            </div>

            <div className="col-12 col-md-6">
              <div className="p-3 bg-light border h-100">
                <strong className="d-block text-uppercase mb-2" style={{ fontSize: 11, letterSpacing: '0.08em' }}>
                  Billing Details
                </strong>
                <p className="mb-1">
                  <span className="text-secondary">Method:</span>{' '}
                  <strong>{order.paymentMethodName || 'Online Payment'}</strong>
                </p>
                {order.paymentDetails && (
                  <p className="mb-1">
                    <span className="text-secondary">Reference:</span>{' '}
                    <span className="mono">{order.paymentDetails}</span>
                  </p>
                )}
                <p className="mb-1">
                  <span className="text-secondary">Bill Status:</span>{' '}
                  <strong>{paymentMeta.label}</strong>
                </p>
                {order.paidAt && (
                  <p className="text-secondary mb-0">Paid at: {order.paidAt}</p>
                )}
              </div>
            </div>
          </div>

          <div className="table-responsive border">
            <table className="table table-sm align-middle mb-0">
              <thead className="table-light">
                <tr className="small text-secondary text-uppercase">
                  <th>Item</th>
                  <th className="text-center">Qty</th>
                  <th className="text-end">Unit Price</th>
                  <th className="text-end">Amount</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center text-secondary small py-3">
                      No itemized products recorded for this order.
                    </td>
                  </tr>
                ) : (
                  items.map((item, idx) => {
                    const qty = item.quantity || 1
                    const size = item.selectedSize || item.volumeLabel
                    return (
                      <tr key={`${item.id || idx}-${size || 'std'}`}>
                        <td className="small">
                          <strong>{item.name}</strong>
                          {size && <span className="text-secondary"> ({size})</span>}
                        </td>
                        <td className="text-center mono small">{qty}</td>
                        <td className="text-end mono small">{formatPrice(item.price)}</td>
                        <td className="text-end mono fw-semibold small">
                          {formatPrice((item.price || 0) * qty)}
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="ms-auto w-100" style={{ maxWidth: 320 }}>
            <div className="d-flex flex-column gap-1 small">
              {order.subtotalAmount && (
                <div className="d-flex justify-content-between text-secondary">
                  <span>Subtotal</span>
                  <span className="mono text-dark">{order.subtotalAmount}</span>
                </div>
              )}
              {order.discountAmount && (
                <div className="d-flex justify-content-between text-success">
                  <span>Promo Discount</span>
                  <span className="mono">-{order.discountAmount}</span>
                </div>
              )}
              {order.shippingAmount && (
                <div className="d-flex justify-content-between text-secondary">
                  <span>Shipping</span>
                  <span className="mono text-dark">{order.shippingAmount}</span>
                </div>
              )}
              <div className="d-flex justify-content-between align-items-baseline pt-2 mt-1 border-top fw-bold fs-5">
                <span>Total Bill</span>
                <span className="mono">{order.totalAmount}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-3 border-top bg-light d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div className="d-flex align-items-center gap-2">
            <label htmlFor="modalPaymentStatus" className="small fw-semibold mb-0">
              Update Bill:
            </label>
            <select
              id="modalPaymentStatus"
              value={paymentStatus}
              onChange={(e) => onChangePaymentStatus(order.orderId, e.target.value)}
              className="form-select form-select-sm"
              style={{ width: 130 }}
            >
              {PAYMENT_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onPrintReceipt(order)}
              className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1"
            >
              <Printer size={14} /> Print Bill
            </button>
            <button
              type="button"
              onClick={() => onDownloadReceipt(order)}
              className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1"
            >
              <Download size={14} /> Download Receipt
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminReceiptModal
