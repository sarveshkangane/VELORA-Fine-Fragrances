import { getOrderStatusMeta, getEffectivePaymentStatus, getPaymentStatusMeta } from './orders'

const escapeHtml = (value) => {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export const buildReceiptHtml = (order, formatPrice) => {
  const items = Array.isArray(order.items) ? order.items : []
  const itemRows =
    items.length > 0
      ? items
          .map((item) => {
            const qty = item.quantity || 1
            const lineTotal = formatPrice
              ? formatPrice(item.price * qty)
              : `₹${Math.round((item.price || 0) * qty).toLocaleString('en-IN')}`
            const sizeText = item.selectedSize || item.volumeLabel ? ` (${item.selectedSize || item.volumeLabel})` : ''
            return `
              <tr>
                <td>${escapeHtml(item.name + sizeText)}</td>
                <td style="text-align:center;">${qty}</td>
                <td style="text-align:right;font-family:monospace;">${escapeHtml(lineTotal)}</td>
              </tr>
            `
          })
          .join('')
      : `<tr><td colspan="3" style="color:#64748b;">No itemized products recorded</td></tr>`

  const statusText = getOrderStatusMeta(order.status).label
  const paymentStatus = getEffectivePaymentStatus(order)
  const paymentMeta = getPaymentStatusMeta(paymentStatus)
  const paymentBg =
    paymentStatus === 'paid' ? '#f0fdf4' : paymentStatus === 'unpaid' ? '#fefce8' : '#f1f5f9'
  const paymentColor =
    paymentStatus === 'paid' ? '#16a34a' : paymentStatus === 'unpaid' ? '#a16207' : '#475569'
  const recipient = order.recipient || {}

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Payment Bill & Receipt - ${escapeHtml(order.orderId)}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #f8fafc; color: #0f172a; margin: 0; padding: 32px 16px; }
    .receipt { max-width: 640px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 28px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid #e2e8f0; padding-bottom: 16px; margin-bottom: 20px; }
    .brand { font-size: 22px; font-weight: 800; margin: 0; }
    .muted { color: #64748b; font-size: 13px; margin: 4px 0 0; }
    .badges { display: flex; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; background: ${order.status === 'cancelled' ? '#fef2f2' : '#f0fdf4'}; color: ${order.status === 'cancelled' ? '#dc2626' : '#16a34a'}; }
    .pay-badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; background: ${paymentBg}; color: ${paymentColor}; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px; font-size: 13px; }
    .box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 14px; }
    th { text-align: left; font-size: 12px; text-transform: uppercase; color: #64748b; border-bottom: 1px solid #e2e8f0; padding: 8px 0; }
    td { padding: 10px 0; border-bottom: 1px solid #f1f5f9; }
    .totals { display: flex; flex-direction: column; gap: 6px; font-size: 14px; border-top: 1px solid #e2e8f0; padding-top: 14px; }
    .row { display: flex; justify-content: space-between; }
    .total-row { font-size: 18px; font-weight: 800; padding-top: 8px; border-top: 1px solid #e2e8f0; margin-top: 4px; }
    @media print { body { background: #ffffff; padding: 0; } .receipt { border: none; } }
  </style>
</head>
<body>
  <div class="receipt">
    <div class="header">
      <div>
        <h1 class="brand">Velora Parfums — Payment Bill</h1>
        <p class="muted">Bill No: <strong>BILL-${escapeHtml(order.orderId)}</strong> • Order: <strong>${escapeHtml(order.orderId)}</strong></p>
        <p class="muted">Date: ${escapeHtml(order.date || '')}${order.time ? ` • ${escapeHtml(order.time)}` : ''}</p>
      </div>
      <div class="badges">
        <span class="pay-badge">Bill: ${escapeHtml(paymentMeta.label)}</span>
        <span class="badge">${escapeHtml(statusText)}</span>
      </div>
    </div>

    <div class="grid">
      <div class="box">
        <strong>Customer & Shipping</strong>
        <p class="muted">${escapeHtml(recipient.fullName || 'Customer')}</p>
        ${recipient.address ? `<p class="muted">${escapeHtml(recipient.address)}, ${escapeHtml(recipient.city || '')} ${escapeHtml(recipient.state || '')} ${escapeHtml(recipient.zip || '')}</p>` : ''}
        ${recipient.phone ? `<p class="muted">${escapeHtml(recipient.phone)}</p>` : ''}
        ${recipient.email ? `<p class="muted">${escapeHtml(recipient.email)}</p>` : ''}
      </div>
      <div class="box">
        <strong>Payment & Billing</strong>
        <p class="muted">Method: ${escapeHtml(order.paymentMethodName || 'Online Payment')}</p>
        ${order.paymentDetails ? `<p class="muted">Ref: ${escapeHtml(order.paymentDetails)}</p>` : ''}
        <p class="muted">Bill Status: <strong>${escapeHtml(paymentMeta.label)}</strong></p>
        ${order.paidAt ? `<p class="muted">Paid At: ${escapeHtml(order.paidAt)}</p>` : ''}
        ${order.shippingMethod ? `<p class="muted">Shipping: ${escapeHtml(order.shippingMethod)}</p>` : ''}
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Item</th>
          <th style="text-align:center;">Qty</th>
          <th style="text-align:right;">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${itemRows}
      </tbody>
    </table>

    <div class="totals">
      ${order.subtotalAmount ? `<div class="row"><span>Subtotal</span><span>${escapeHtml(order.subtotalAmount)}</span></div>` : ''}
      ${order.discountAmount ? `<div class="row" style="color:#16a34a;"><span>Discount</span><span>-${escapeHtml(order.discountAmount)}</span></div>` : ''}
      ${order.shippingAmount ? `<div class="row"><span>Shipping</span><span>${escapeHtml(order.shippingAmount)}</span></div>` : ''}
      <div class="row total-row">
        <span>Total</span>
        <span>${escapeHtml(order.totalAmount || '')}</span>
      </div>
    </div>

    ${
      order.status === 'cancelled'
        ? `<div class="box" style="margin-top:16px;background:#fef2f2;border-color:#fecaca;color:#dc2626;">
            <strong>Cancelled</strong>: ${escapeHtml(order.cancelReason || 'Cancelled by customer')}<br/>
            <span>${escapeHtml(order.refundStatus || 'Refund initiated')}</span>
          </div>`
        : ''
    }
  </div>
</body>
</html>`
}

export const downloadReceiptFile = (order, formatPrice) => {
  if (!order) return
  const html = buildReceiptHtml(order, formatPrice)
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.download = `Velora-Receipt-${order.orderId || 'order'}.html`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export const printReceiptFile = (order, formatPrice) => {
  if (!order) return
  const html = buildReceiptHtml(order, formatPrice)
  const printWindow = window.open('', '_blank', 'width=760,height=860')
  if (!printWindow) {
    downloadReceiptFile(order, formatPrice)
    return
  }
  printWindow.document.open()
  printWindow.document.write(html)
  printWindow.document.close()
  printWindow.focus()
  setTimeout(() => printWindow.print(), 250)
}
