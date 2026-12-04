import { useState } from 'react'
import { X, AlertTriangle, RotateCcw } from 'lucide-react'

const CANCEL_REASONS = [
  'Ordered by mistake',
  'Found a better price elsewhere',
  'Delivery takes too long',
  'Need to change shipping address or items',
  'Other'
]

const CancelOrderModal = ({ isOpen, order, onClose, onConfirmCancel }) => {
  const [reason, setReason] = useState(CANCEL_REASONS[0])
  const [note, setNote] = useState('')

  if (!isOpen || !order) return null

  const isCod = order.paymentMethodName?.toLowerCase().includes('cash on delivery')

  const handleSubmit = (e) => {
    e.preventDefault()
    onConfirmCancel({
      orderId: order.orderId,
      reason,
      note: note.trim()
    })
    setNote('')
    setReason(CANCEL_REASONS[0])
  }

  return (
    <div className="modal-backdrop-custom" onClick={onClose}>
      <div className="modal-panel-custom modal-sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header-custom">
          <div className="d-flex align-items-center gap-2">
            <AlertTriangle size={18} className="text-danger" />
            <div>
              <h2 className="h6 fw-bold mb-0">Cancel Order</h2>
              <p className="text-secondary mono mb-0" style={{ fontSize: 12 }}>
                {order.orderId} {order.totalAmount ? `• ${order.totalAmount}` : ''}
              </p>
            </div>
          </div>

          <button type="button" onClick={onClose} className="icon-btn" aria-label="Close modal">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body-custom d-flex flex-column gap-3">
            <p className="text-secondary small mb-0">
              Select a reason for cancelling this order. Once confirmed, the shipment will be stopped and any refund will be initiated automatically.
            </p>

            <div>
              <span className="form-label fw-semibold small d-block mb-2">Reason for Cancellation</span>
              <div className="d-flex flex-column gap-2">
                {CANCEL_REASONS.map((item) => (
                  <label
                    key={item}
                    className={`cancel-reason-option ${reason === item ? 'active' : ''}`}
                  >
                    <input
                      type="radio"
                      name="cancelReason"
                      className="form-check-input mt-0"
                      value={item}
                      checked={reason === item}
                      onChange={() => setReason(item)}
                    />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="form-label fw-semibold small" htmlFor="cancel-note">
                Additional Note (Optional)
              </label>
              <textarea
                id="cancel-note"
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Any extra details..."
                className="form-control"
              />
            </div>

            <div className="p-3 rounded-3 bg-light border small">
              <div className="d-flex align-items-center gap-2 fw-bold mb-1">
                <RotateCcw size={14} className="text-primary" />
                <span>Refund Summary</span>
              </div>
              {isCod ? (
                <p className="text-secondary mb-0">
                  No payment was collected (Cash on Delivery). No charge will be made.
                </p>
              ) : (
                <p className="text-secondary mb-0">
                  {order.totalAmount ? (
                    <>
                      <strong className="mono text-dark">{order.totalAmount}</strong> will be refunded to{' '}
                    </>
                  ) : (
                    'Your full payment will be refunded to '
                  )}
                  <strong className="text-dark">
                    {order.paymentMethodName || 'your original payment method'}
                  </strong>{' '}
                  within 3–5 business days.
                </p>
              )}
            </div>
          </div>

          <div className="modal-footer-custom">
            <button type="button" onClick={onClose} className="btn btn-outline-secondary">
              Keep Order
            </button>
            <button type="submit" className="btn btn-danger">
              Confirm Cancellation
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CancelOrderModal
