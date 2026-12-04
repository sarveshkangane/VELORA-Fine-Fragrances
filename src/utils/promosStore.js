const PROMOS_KEY = 'velora_promos'
export const PROMOS_UPDATED_EVENT = 'velora:promos-updated'

export const DEFAULT_PROMOS = [
  {
    code: 'SCENT20',
    discountPercent: 20,
    active: true,
    description: 'House signature 20% off on all fragrances'
  },
  {
    code: 'WELCOME10',
    discountPercent: 10,
    active: true,
    description: 'Welcome 10% savings for first-time buyers'
  },
  {
    code: 'ZAPTRO20',
    discountPercent: 20,
    active: true,
    description: 'Legacy VIP 20% promo code'
  }
]

const notifyPromosUpdated = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PROMOS_UPDATED_EVENT))
  }
}

export const getPromos = () => {
  try {
    const saved = localStorage.getItem(PROMOS_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      if (Array.isArray(parsed)) return parsed
    }
    localStorage.setItem(PROMOS_KEY, JSON.stringify(DEFAULT_PROMOS))
    return DEFAULT_PROMOS
  } catch {
    return DEFAULT_PROMOS
  }
}

export const savePromos = (list) => {
  try {
    localStorage.setItem(PROMOS_KEY, JSON.stringify(list))
    notifyPromosUpdated()
  } catch {
    // ignore storage errors
  }
}

export const upsertPromo = (promo) => {
  const cleanCode = String(promo.code || '').trim().toUpperCase()
  if (!cleanCode) return getPromos()

  const normalized = {
    code: cleanCode,
    discountPercent: Math.min(90, Math.max(1, Number(promo.discountPercent) || 10)),
    active: promo.active !== false,
    description: promo.description?.trim() || `${promo.discountPercent}% instant savings`
  }

  const list = getPromos()
  const exists = list.some((item) => item.code.toUpperCase() === cleanCode)
  const next = exists
    ? list.map((item) => (item.code.toUpperCase() === cleanCode ? normalized : item))
    : [normalized, ...list]

  savePromos(next)
  return next
}

export const togglePromoActive = (code) => {
  const clean = String(code || '').toUpperCase()
  const next = getPromos().map((item) =>
    item.code.toUpperCase() === clean ? { ...item, active: !item.active } : item
  )
  savePromos(next)
  return next
}

export const deletePromo = (code) => {
  const clean = String(code || '').toUpperCase()
  const next = getPromos().filter((item) => item.code.toUpperCase() !== clean)
  savePromos(next)
  return next
}

export const findActivePromo = (code) => {
  const clean = String(code || '').trim().toUpperCase()
  if (!clean) return null
  return getPromos().find((item) => item.code.toUpperCase() === clean && item.active) || null
}
