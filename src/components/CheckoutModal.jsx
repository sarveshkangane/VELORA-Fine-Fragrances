import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  X,
  CreditCard,
  Lock,
  Truck,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  QrCode,
  Banknote,
  Printer,
  Download,
  XCircle
} from 'lucide-react'
import { useCart } from '../context/CartContext'
import CancelOrderModal from './CancelOrderModal'
import { downloadReceiptFile } from '../utils/receipt'
import { addOrderRecord, cancelOrderRecord } from '../utils/orders'
import { decrementStockForOrder } from '../utils/productsStore'

const PAYMENT_OPTIONS = [
  { id: 'card', label: 'Card', icon: CreditCard },
  { id: 'upi', label: 'UPI', icon: QrCode },
  { id: 'cod', label: 'Cash on Delivery', icon: Banknote }
]

const CheckoutModal = ({ isOpen, onClose }) => {
  const {
    cartItem,
    subtotal,
    discountAmount,
    shipping,
    total,
    promoCode,
    clearCart,
    formatPrice,
    currency,
    showToast
  } = useCart()

  const [step, setStep] = useState(1)
  const [shippingForm, setShippingForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    country: 'India',
    shippingMethod: 'standard'
  })

  const [paymentMethod, setPaymentMethod] = useState('card')
  const [cardData, setCardData] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: ''
  })
  const [upiId, setUpiId] = useState('')

  const [lastOrderDetails, setLastOrderDetails] = useState(null)
  const [showInvoice, setShowInvoice] = useState(false)
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false)

  if (!isOpen) return null

  const priorityShippingFee = shippingForm.shippingMethod === 'priority' ? 149 : 0
  const finalTotal = total + priorityShippingFee

  const handleCardNumberChange = (e) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 16)
    setCardData({ ...cardData, number: val.match(/.{1,4}/g)?.join(' ') || val })
  }

  const handleExpiryChange = (e) => {
    let val = e.target.value.replace(/\D/g, '').slice(0, 4)
    if (val.length >= 3) val = `${val.slice(0, 2)}/${val.slice(2)}`
    setCardData({ ...cardData, expiry: val })
  }

  const getPaymentMethodLabel = (method) => {
    if (method === 'card') return 'Credit / Debit Card'
    if (method === 'upi') return 'UPI'
    return 'Cash on Delivery'
  }

  const getPaymentDetailsString = (method) => {
    if (method === 'card') return `•••• ${cardData.number.slice(-4) || '0000'}`
    if (method === 'upi') return upiId || 'UPI Payment'
    return 'Pay on Delivery'
  }

  const handlePlaceOrder = () => {
    setStep(4)
    setTimeout(() => {
      const orderId = `VLR-${Math.floor(100000 + Math.random() * 900000)}`
      const orderSummary = {
        orderId,
        status: 'confirmed',
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        items: [...cartItem],
        subtotalAmount: formatPrice(subtotal),
        discountAmount: discountAmount > 0 ? formatPrice(discountAmount) : null,
        shippingAmount: shipping === 0 && priorityShippingFee === 0 ? 'FREE' : formatPrice(shipping + priorityShippingFee),
        totalAmount: formatPrice(finalTotal),
        rawTotal: finalTotal,
        currency,
        shippingMethod: shippingForm.shippingMethod === 'priority' ? 'Priority Next-Day' : 'Standard Express',
        paymentMethodName: getPaymentMethodLabel(paymentMethod),
        paymentDetails: getPaymentDetailsString(paymentMethod),
        paymentStatus: paymentMethod === 'cod' ? 'unpaid' : 'paid',
        paidAt:
          paymentMethod === 'cod'
            ? null
            : new Date().toLocaleString('en-IN', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              }),
        recipient: { ...shippingForm }
      }

      addOrderRecord(orderSummary)
      decrementStockForOrder(cartItem)
      setLastOrderDetails(orderSummary)
      setStep(5)
      clearCart()
    }, 900)
  }

  const handleConfirmCancelOrder = ({ orderId, reason, note }) => {
    const updatedList = cancelOrderRecord({ orderId, reason, note })
    const updatedOrder = updatedList.find((ord) => ord.orderId === orderId) || {
      ...lastOrderDetails,
      status: 'cancelled',
      cancelReason: reason,
      cancelNote: note
    }

    setLastOrderDetails(updatedOrder)
    setIsCancelModalOpen(false)
    showToast(`Order ${orderId} cancelled.`, 'info')
  }

  const getPinEta = (pin) => {
    if (!/^\d{6}$/.test(pin)) return null
    const metroStarts = ['1', '4', '5', '6', '7']
    return metroStarts.includes(pin[0])
      ? 'Estimated delivery: 1–2 business days (Express Metro)'
      : 'Estimated delivery: 3–4 business days across India'
  }
  const pinEta = getPinEta(shippingForm.zip)

  return (
    <div className="modal-backdrop-custom" onClick={() => step !== 4 && onClose()}>
      <div className="modal-panel-custom" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header-custom">
          <div>
            <h2 className="h5 fw-bold mb-0">Checkout</h2>
            <p className="text-secondary small mb-0">
              Total: <strong className="mono text-dark">{formatPrice(finalTotal)}</strong>
            </p>
          </div>

          {step !== 4 && step !== 5 && (
            <button type="button" onClick={onClose} className="icon-btn" aria-label="Close checkout">
              <X size={16} />
            </button>
          )}
        </div>

        <div className="modal-body-custom">
          {step < 4 && (
            <div className="mb-4">
              <div className="row text-center small fw-bold mb-2">
                <div className={`col ${step >= 1 ? 'text-primary' : 'text-secondary'}`}>1. Shipping</div>
                <div className={`col ${step >= 2 ? 'text-primary' : 'text-secondary'}`}>2. Payment</div>
                <div className={`col ${step >= 3 ? 'text-primary' : 'text-secondary'}`}>3. Review</div>
              </div>
              <div className="progress" style={{ height: 6 }}>
                <div
                  className="progress-bar"
                  style={{ width: step === 1 ? '33%' : step === 2 ? '66%' : '100%' }}
                />
              </div>
            </div>
          )}

          {step === 1 && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                setStep(2)
              }}
              className="d-flex flex-column gap-3"
            >
              <div className="row g-3">
                <div className="col-12 col-sm-6">
                  <label className="form-label fw-semibold small">Full Name</label>
                  <input
                    type="text"
                    required
                    className="form-control"
                    placeholder="Aarav Sharma"
                    value={shippingForm.fullName}
                    onChange={(e) => setShippingForm({ ...shippingForm, fullName: e.target.value })}
                  />
                </div>
                <div className="col-12 col-sm-6">
                  <label className="form-label fw-semibold small">Email</label>
                  <input
                    type="email"
                    required
                    className="form-control"
                    placeholder="aarav@example.in"
                    value={shippingForm.email}
                    onChange={(e) => setShippingForm({ ...shippingForm, email: e.target.value })}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label fw-semibold small">Street Address</label>
                  <input
                    type="text"
                    required
                    className="form-control"
                    placeholder="100 Feet Road, Indiranagar"
                    value={shippingForm.address}
                    onChange={(e) => setShippingForm({ ...shippingForm, address: e.target.value })}
                  />
                </div>
                <div className="col-12 col-sm-6">
                  <label className="form-label fw-semibold small">City</label>
                  <input
                    type="text"
                    required
                    className="form-control"
                    placeholder="Bengaluru"
                    value={shippingForm.city}
                    onChange={(e) => setShippingForm({ ...shippingForm, city: e.target.value })}
                  />
                </div>
                <div className="col-6 col-sm-3">
                  <label className="form-label fw-semibold small">State</label>
                  <input
                    type="text"
                    required
                    className="form-control"
                    placeholder="Karnataka"
                    value={shippingForm.state}
                    onChange={(e) => setShippingForm({ ...shippingForm, state: e.target.value })}
                  />
                </div>
                <div className="col-6 col-sm-3">
                  <label className="form-label fw-semibold small">PIN Code</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    pattern="\d{6}"
                    title="Enter a valid 6-digit Indian PIN code"
                    className="form-control mono"
                    placeholder="560038"
                    value={shippingForm.zip}
                    onChange={(e) => setShippingForm({ ...shippingForm, zip: e.target.value.replace(/\D/g, '').slice(0, 6) })}
                  />
                </div>
                {pinEta && (
                  <div className="col-12">
                    <div className="small text-success fw-semibold">{pinEta}</div>
                  </div>
                )}
                <div className="col-12 col-sm-6">
                  <label className="form-label fw-semibold small">Phone</label>
                  <input
                    type="tel"
                    className="form-control"
                    placeholder="+91 98765 43210"
                    value={shippingForm.phone}
                    onChange={(e) => setShippingForm({ ...shippingForm, phone: e.target.value })}
                  />
                </div>
                <div className="col-12 col-sm-6">
                  <label className="form-label fw-semibold small">Country</label>
                  <input
                    type="text"
                    readOnly
                    className="form-control bg-light"
                    value="India"
                  />
                </div>
              </div>

              <div className="row g-2">
                <div className="col-12 col-sm-6">
                  <button
                    type="button"
                    onClick={() => setShippingForm({ ...shippingForm, shippingMethod: 'standard' })}
                    className={`payment-tab flex-row justify-content-between align-items-center ${
                      shippingForm.shippingMethod === 'standard' ? 'active' : ''
                    }`}
                  >
                    <span>Standard Shipping</span>
                    <strong className="text-success">
                      {shipping === 0 ? 'FREE' : formatPrice(shipping)}
                    </strong>
                  </button>
                </div>
                <div className="col-12 col-sm-6">
                  <button
                    type="button"
                    onClick={() => setShippingForm({ ...shippingForm, shippingMethod: 'priority' })}
                    className={`payment-tab flex-row justify-content-between align-items-center ${
                      shippingForm.shippingMethod === 'priority' ? 'active' : ''
                    }`}
                  >
                    <span>Priority Shipping</span>
                    <strong>+{formatPrice(149)}</strong>
                  </button>
                </div>
              </div>

              <div className="d-flex justify-content-end pt-2">
                <button type="submit" className="btn btn-primary d-inline-flex align-items-center gap-2">
                  Continue <ArrowRight size={15} />
                </button>
              </div>
            </form>
          )}

          {step === 2 && (
            <div className="d-flex flex-column gap-3">
              <div className="row g-2">
                {PAYMENT_OPTIONS.map((tab) => {
                  const Icon = tab.icon
                  return (
                    <div className="col-12 col-sm-4" key={tab.id}>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod(tab.id)}
                        className={`payment-tab ${paymentMethod === tab.id ? 'active' : ''}`}
                      >
                        <Icon size={16} />
                        <span>{tab.label}</span>
                      </button>
                    </div>
                  )
                })}
              </div>

              {paymentMethod === 'card' && (
                <div className="p-3 rounded-3 bg-light border">
                  <div className="row g-2">
                    <div className="col-12">
                      <label className="form-label fw-semibold small">Card Number</label>
                      <input
                        type="text"
                        className="form-control mono"
                        placeholder="4532 8901 2345 8892"
                        value={cardData.number}
                        onChange={handleCardNumberChange}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-semibold small">Name on Card</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Sarah Vance"
                        value={cardData.name}
                        onChange={(e) => setCardData({ ...cardData, name: e.target.value })}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label fw-semibold small">Expiry (MM/YY)</label>
                      <input
                        type="text"
                        className="form-control mono"
                        placeholder="08/28"
                        value={cardData.expiry}
                        onChange={handleExpiryChange}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label fw-semibold small">CVV</label>
                      <input
                        type="password"
                        maxLength={4}
                        className="form-control mono"
                        placeholder="•••"
                        value={cardData.cvv}
                        onChange={(e) => setCardData({ ...cardData, cvv: e.target.value.replace(/\D/g, '') })}
                      />
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'upi' && (
                <div className="p-3 rounded-3 bg-light border">
                  <label className="form-label fw-semibold small">UPI ID</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="username@bank"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                  />
                </div>
              )}

              {paymentMethod === 'cod' && (
                <div className="p-3 rounded-3 bg-light border small text-secondary">
                  Pay with cash or UPI when your package arrives at your doorstep.
                </div>
              )}

              <div className="d-flex justify-content-between pt-3 border-top">
                <button type="button" onClick={() => setStep(1)} className="btn btn-outline-secondary d-inline-flex align-items-center gap-1">
                  <ArrowLeft size={15} /> Back
                </button>
                <button type="button" onClick={() => setStep(3)} className="btn btn-primary d-inline-flex align-items-center gap-1">
                  Review Order <ArrowRight size={15} />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="d-flex flex-column gap-3">
              <div className="row g-3">
                <div className="col-12 col-sm-6">
                  <div className="card p-3 h-100 small">
                    <div className="d-flex justify-content-between mb-1">
                      <span className="text-secondary">Ship To</span>
                      <button type="button" onClick={() => setStep(1)} className="btn btn-link btn-sm p-0">
                        Edit
                      </button>
                    </div>
                    <strong>{shippingForm.fullName}</strong>
                    <p className="text-secondary mb-0">
                      {shippingForm.address}, {shippingForm.city}, {shippingForm.state} {shippingForm.zip}
                    </p>
                  </div>
                </div>

                <div className="col-12 col-sm-6">
                  <div className="card p-3 h-100 small">
                    <div className="d-flex justify-content-between mb-1">
                      <span className="text-secondary">Payment</span>
                      <button type="button" onClick={() => setStep(2)} className="btn btn-link btn-sm p-0">
                        Change
                      </button>
                    </div>
                    <strong>{getPaymentMethodLabel(paymentMethod)}</strong>
                    <p className="text-secondary mono mb-0">{getPaymentDetailsString(paymentMethod)}</p>
                  </div>
                </div>
              </div>

              <div className="card p-3 small">
                <strong className="d-block mb-2">Items ({cartItem.length})</strong>
                <div className="d-flex flex-column gap-1">
                  {cartItem.map((it) => (
                    <div key={it.id} className="d-flex justify-content-between">
                      <span>{it.quantity || 1}x {it.name}</span>
                      <strong className="mono">{formatPrice(it.price * (it.quantity || 1))}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card p-3 small d-flex flex-column gap-2">
                <div className="d-flex justify-content-between text-secondary">
                  <span>Subtotal</span>
                  <strong className="mono text-dark">{formatPrice(subtotal)}</strong>
                </div>
                {discountAmount > 0 && (
                  <div className="d-flex justify-content-between text-success">
                    <span>Promo ({promoCode})</span>
                    <strong className="mono">-{formatPrice(discountAmount)}</strong>
                  </div>
                )}
                <div className="d-flex justify-content-between text-secondary">
                  <span>Shipping</span>
                  <strong className="mono text-dark">
                    {shipping + priorityShippingFee === 0 ? 'FREE' : formatPrice(shipping + priorityShippingFee)}
                  </strong>
                </div>
                <div className="d-flex justify-content-between pt-2 border-top fw-bold fs-6">
                  <span>Total</span>
                  <span className="mono">{formatPrice(finalTotal)}</span>
                </div>
              </div>

              <div className="d-flex justify-content-between pt-2 border-top">
                <button type="button" onClick={() => setStep(2)} className="btn btn-outline-secondary d-inline-flex align-items-center gap-1">
                  <ArrowLeft size={15} /> Back
                </button>
                <button type="button" onClick={handlePlaceOrder} className="btn btn-primary d-inline-flex align-items-center gap-2">
                  <Lock size={15} /> Place Order ({formatPrice(finalTotal)})
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="text-center py-5">
              <div className="spinner-border text-primary mb-3" role="status" />
              <h3 className="h5 fw-bold mb-1">Placing Order...</h3>
              <p className="text-secondary small mb-0">Please wait a moment.</p>
            </div>
          )}

          {step === 5 && lastOrderDetails && (
            <div className="d-flex flex-column gap-3">
              <div className="text-center">
                {lastOrderDetails.status === 'cancelled' ? (
                  <>
                    <XCircle size={42} className="text-danger mb-2" />
                    <h2 className="h4 fw-bold mb-1">Order Cancelled</h2>
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={42} className="text-success mb-2" />
                    <h2 className="h4 fw-bold mb-1">Order Confirmed!</h2>
                  </>
                )}
                <p className="text-secondary small mb-0">
                  Order ID: <strong className="mono text-dark">{lastOrderDetails.orderId}</strong>
                </p>
              </div>

              {lastOrderDetails.status === 'cancelled' && (
                <div className="alert alert-danger mb-0 small">
                  <strong className="d-block">Cancellation Confirmed</strong>
                  <span>Reason: {lastOrderDetails.cancelReason}</span>
                  {lastOrderDetails.cancelNote && (
                    <span className="d-block mt-1">Note: {lastOrderDetails.cancelNote}</span>
                  )}
                  <span className="d-block mt-1 fw-semibold">{lastOrderDetails.refundStatus}</span>
                </div>
              )}

              {showInvoice && (
                <div className="card p-3 mono small">
                  <strong className="d-block mb-2">Receipt</strong>
                  {lastOrderDetails.items.map((it, idx) => (
                    <div key={idx} className="d-flex justify-content-between mb-1">
                      <span>{it.quantity || 1}x {it.name}</span>
                      <span>{formatPrice(it.price * (it.quantity || 1))}</span>
                    </div>
                  ))}
                  <div className="border-top pt-2 mt-2 d-flex justify-content-between fw-bold">
                    <span>Total</span>
                    <span>{lastOrderDetails.totalAmount}</span>
                  </div>
                </div>
              )}

              <div className="d-flex flex-wrap gap-2">
                <Link
                  to={`/track-order?id=${lastOrderDetails.orderId}`}
                  onClick={onClose}
                  className="btn btn-primary flex-grow-1 d-inline-flex align-items-center justify-content-center gap-2"
                >
                  <Truck size={15} /> Track Order
                </Link>
                {lastOrderDetails.status !== 'cancelled' && (
                  <button
                    type="button"
                    onClick={() => setIsCancelModalOpen(true)}
                    className="btn btn-outline-danger d-inline-flex align-items-center gap-1"
                  >
                    <XCircle size={15} /> Cancel Order
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowInvoice(!showInvoice)}
                  className="btn btn-outline-secondary d-inline-flex align-items-center gap-1"
                >
                  <Printer size={15} /> {showInvoice ? 'Hide Receipt' : 'Receipt'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    downloadReceiptFile(lastOrderDetails, formatPrice)
                    showToast('Receipt downloaded.', 'success')
                  }}
                  className="btn btn-outline-secondary d-inline-flex align-items-center gap-1"
                >
                  <Download size={15} /> Download Receipt
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose()
                    setStep(1)
                  }}
                  className="btn btn-outline-secondary"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <CancelOrderModal
        isOpen={isCancelModalOpen}
        order={lastOrderDetails}
        onClose={() => setIsCancelModalOpen(false)}
        onConfirmCancel={handleConfirmCancelOrder}
      />
    </div>
  )
}

export default CheckoutModal
