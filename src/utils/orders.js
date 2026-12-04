const ORDERS_KEY = 'velora_orders'
const LEGACY_ORDERS_KEY = 'zaptro_orders'
export const ORDERS_UPDATED_EVENT = 'velora:orders-updated'

export const ORDER_STATUS_OPTIONS = [
  {
    value: 'confirmed',
    label: 'Confirmed',
    badgeClass: 'bg-success-subtle text-success border border-success-subtle',
    progress: 25
  },
  {
    value: 'packed',
    label: 'Packed & Ready',
    badgeClass: 'bg-info-subtle text-info-emphasis border border-info-subtle',
    progress: 50
  },
  {
    value: 'in_transit',
    label: 'In Transit',
    badgeClass: 'bg-primary-subtle text-primary border border-primary-subtle',
    progress: 75
  },
  {
    value: 'delivered',
    label: 'Delivered',
    badgeClass: 'bg-success-subtle text-success border border-success-subtle',
    progress: 100
  },
  {
    value: 'cancelled',
    label: 'Cancelled',
    badgeClass: 'bg-danger-subtle text-danger border border-danger-subtle',
    progress: 100
  }
]

export const PAYMENT_STATUS_OPTIONS = [
  {
    value: 'paid',
    label: 'Paid',
    badgeClass: 'bg-success-subtle text-success border border-success-subtle'
  },
  {
    value: 'unpaid',
    label: 'Unpaid',
    badgeClass: 'bg-warning-subtle text-warning-emphasis border border-warning-subtle'
  },
  {
    value: 'refunded',
    label: 'Refunded',
    badgeClass: 'bg-secondary-subtle text-secondary border border-secondary-subtle'
  }
]

export const isCodOrder = (order) =>
  Boolean(order?.paymentMethodName?.toLowerCase().includes('cash on delivery'))

export const getEffectivePaymentStatus = (order) => {
  const explicit = order?.paymentStatus
  if (explicit === 'paid' || explicit === 'unpaid' || explicit === 'refunded') {
    return explicit
  }
  if (isCodOrder(order)) {
    return order?.status === 'delivered' ? 'paid' : 'unpaid'
  }
  return order?.status === 'cancelled' ? 'refunded' : 'paid'
}

export const getPaymentStatusMeta = (orderOrStatus) => {
  const value =
    typeof orderOrStatus === 'string'
      ? orderOrStatus
      : getEffectivePaymentStatus(orderOrStatus)
  return (
    PAYMENT_STATUS_OPTIONS.find((opt) => opt.value === value) ||
    PAYMENT_STATUS_OPTIONS[1]
  )
}

export const getOrderStatusMeta = (status) => {
  return (
    ORDER_STATUS_OPTIONS.find((opt) => opt.value === status) || ORDER_STATUS_OPTIONS[0]
  )
}

const notifyOrdersUpdated = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(ORDERS_UPDATED_EVENT))
  }
}

export const getSavedOrders = () => {
  try {
    const primary = localStorage.getItem(ORDERS_KEY)
    if (primary) {
      const parsed = JSON.parse(primary)
      return Array.isArray(parsed) ? parsed : []
    }
    const legacy = localStorage.getItem(LEGACY_ORDERS_KEY)
    if (legacy) {
      const parsedLegacy = JSON.parse(legacy)
      if (Array.isArray(parsedLegacy)) {
        localStorage.setItem(ORDERS_KEY, legacy)
        return parsedLegacy
      }
    }
    return []
  } catch {
    return []
  }
}

export const saveOrders = (orders) => {
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders))
    notifyOrdersUpdated()
  } catch {
    // ignore storage errors
  }
}

export const addOrderRecord = (order) => {
  const existing = getSavedOrders()
  const updated = [order, ...existing]
  saveOrders(updated)
  return updated
}

export const updateOrderStatus = (orderId, nextStatus) => {
  const existing = getSavedOrders()
  const updatedList = existing.map((ord) => {
    if (ord.orderId.toUpperCase() !== orderId.toUpperCase()) return ord

    const cod = isCodOrder(ord)
    const currentPayStatus = getEffectivePaymentStatus(ord)

    if (nextStatus === 'cancelled') {
      return {
        ...ord,
        status: 'cancelled',
        paymentStatus: cod ? 'unpaid' : 'refunded',
        cancelReason: ord.cancelReason || 'Cancelled by Admin',
        cancelledAt:
          ord.cancelledAt ||
          new Date().toLocaleString('en-IN', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          }),
        refundStatus: ord.refundStatus || (cod ? 'No Charge (COD)' : 'Refund Initiated (3–5 business days)')
      }
    }

    if (nextStatus === 'delivered' && cod && currentPayStatus === 'unpaid') {
      return {
        ...ord,
        status: 'delivered',
        paymentStatus: 'paid',
        paidAt:
          ord.paidAt ||
          new Date().toLocaleString('en-IN', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })
      }
    }

    return {
      ...ord,
      status: nextStatus
    }
  })

  saveOrders(updatedList)
  return updatedList
}

export const updateOrderPaymentStatus = (orderId, nextPaymentStatus) => {
  const existing = getSavedOrders()
  const updatedList = existing.map((ord) => {
    if (ord.orderId.toUpperCase() !== orderId.toUpperCase()) return ord

    return {
      ...ord,
      paymentStatus: nextPaymentStatus,
      paidAt:
        nextPaymentStatus === 'paid'
          ? ord.paidAt ||
            new Date().toLocaleString('en-IN', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })
          : null
    }
  })

  saveOrders(updatedList)
  return updatedList
}

export const cancelOrderRecord = ({ orderId, reason, note }) => {
  const existing = getSavedOrders()
  const cancelledAt = new Date().toLocaleString('en-IN', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })

  const matched = existing.find((ord) => ord.orderId.toUpperCase() === orderId.toUpperCase())
  const isCod = matched?.paymentMethodName?.toLowerCase().includes('cash on delivery')
  const refundStatus = isCod ? 'No Charge (COD)' : 'Refund Initiated (3–5 business days)'

  let updatedList
  if (matched) {
    updatedList = existing.map((ord) =>
      ord.orderId.toUpperCase() === orderId.toUpperCase()
        ? {
            ...ord,
            status: 'cancelled',
            cancelReason: reason,
            cancelNote: note,
            cancelledAt,
            refundStatus
          }
        : ord
    )
  } else {
    updatedList = [
      {
        orderId: orderId.toUpperCase(),
        status: 'cancelled',
        date: new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' }),
        totalAmount: '₹2,995',
        paymentMethodName: 'Credit Card',
        cancelReason: reason,
        cancelNote: note,
        cancelledAt,
        refundStatus,
        items: []
      },
      ...existing
    ]
  }

  saveOrders(updatedList)
  return updatedList
}

export const seedSampleOrder = () => {
  const existing = getSavedOrders()
  if (existing.length > 0) return existing

  const sampleOrders = [
    {
      orderId: 'VLR-849201',
      status: 'in_transit',
      date: new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' }),
      time: '11:30 AM',
      items: [
        {
          id: 'prod-1',
          name: 'Velora Noir Oud',
          selectedSize: '100 ml',
          quantity: 1,
          price: 2995,
          image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1000&q=80'
        }
      ],
      subtotalAmount: '₹2,995',
      discountAmount: null,
      shippingAmount: 'FREE',
      totalAmount: '₹2,995',
      rawTotal: 2995,
      currency: 'INR',
      shippingMethod: 'Standard Express',
      paymentMethodName: 'UPI',
      paymentDetails: 'aarav@okhdfcbank',
      paymentStatus: 'paid',
      paidAt: 'Paid online via UPI',
      recipient: {
        fullName: 'Aarav Mehta',
        email: 'aarav.mehta@example.in',
        phone: '+91 98201 44521',
        address: '42 Linking Road, Bandra West',
        city: 'Mumbai',
        state: 'Maharashtra',
        zip: '400050',
        country: 'India'
      }
    },
    {
      orderId: 'VLR-614092',
      status: 'confirmed',
      date: new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' }),
      time: '02:15 PM',
      items: [
        {
          id: 'prod-5',
          name: 'Rose Éclat',
          selectedSize: '75 ml',
          quantity: 1,
          price: 2595,
          image: 'https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=1000&q=80'
        }
      ],
      subtotalAmount: '₹2,595',
      discountAmount: '₹519',
      shippingAmount: 'FREE',
      totalAmount: '₹2,076',
      rawTotal: 2076,
      currency: 'INR',
      shippingMethod: 'Priority Next-Day',
      paymentMethodName: 'Credit / Debit Card',
      paymentDetails: '•••• 4821',
      paymentStatus: 'paid',
      paidAt: 'Paid online via Card',
      recipient: {
        fullName: 'Ananya Sharma',
        email: 'ananya.s@example.in',
        phone: '+91 98112 77319',
        address: '18 Khan Market',
        city: 'New Delhi',
        state: 'Delhi',
        zip: '110003',
        country: 'India'
      }
    },
    {
      orderId: 'VLR-703418',
      status: 'packed',
      date: new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' }),
      time: '04:45 PM',
      items: [
        {
          id: 'prod-4',
          name: 'Steele Reserve',
          selectedSize: '100 ml',
          quantity: 1,
          price: 2795,
          image: 'https://images.unsplash.com/photo-1563170352-ba54fb431add?auto=format&fit=crop&w=1000&q=80'
        }
      ],
      subtotalAmount: '₹2,795',
      discountAmount: null,
      shippingAmount: 'FREE',
      totalAmount: '₹2,795',
      rawTotal: 2795,
      currency: 'INR',
      shippingMethod: 'Standard Express',
      paymentMethodName: 'Cash on Delivery',
      paymentDetails: 'Pay on Delivery',
      paymentStatus: 'unpaid',
      paidAt: null,
      recipient: {
        fullName: 'Rohan Kulkarni',
        email: 'rohan.k@example.in',
        phone: '+91 98230 51890',
        address: '14 FC Road, Shivajinagar',
        city: 'Pune',
        state: 'Maharashtra',
        zip: '411004',
        country: 'India'
      }
    }
  ]

  saveOrders(sampleOrders)
  return sampleOrders
}
