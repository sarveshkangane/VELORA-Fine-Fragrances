import { useState, useEffect } from 'react'
import { PRODUCTS } from '../data/products'

const PRODUCTS_KEY = 'velora_products'
export const DEFAULT_STOCK_QTY = 24
export const PRODUCTS_UPDATED_EVENT = 'velora:products-updated'

export const getProductStockQty = (product) => {
  if (typeof product?.stockQty === 'number' && !Number.isNaN(product.stockQty)) {
    return Math.max(0, Math.round(product.stockQty))
  }
  return product?.inStock === false ? 0 : DEFAULT_STOCK_QTY
}

export const isProductInStock = (product) =>
  Boolean(product && product.inStock !== false && getProductStockQty(product) > 0)

const notifyProductsUpdated = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PRODUCTS_UPDATED_EVENT))
  }
}

export const getProducts = () => {
  try {
    const saved = localStorage.getItem(PRODUCTS_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      if (Array.isArray(parsed)) return parsed
    }
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(PRODUCTS))
    return PRODUCTS
  } catch {
    return PRODUCTS
  }
}

export const saveProducts = (list) => {
  try {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(list))
    notifyProductsUpdated()
  } catch {
    // ignore storage errors
  }
}

export const upsertProduct = (product) => {
  const qty = getProductStockQty(product)
  const normalized = {
    ...product,
    stockQty: product.inStock === false ? 0 : qty,
    inStock: product.inStock !== false && qty > 0
  }
  const list = getProducts()
  const exists = list.some((p) => p.id === normalized.id)
  const next = exists
    ? list.map((p) => (p.id === normalized.id ? normalized : p))
    : [normalized, ...list]
  saveProducts(next)
  return next
}

export const updateProductStockQty = (id, nextQty) => {
  const qty = Math.max(0, Math.round(Number(nextQty) || 0))
  const list = getProducts()
  const next = list.map((p) =>
    p.id === id
      ? {
          ...p,
          stockQty: qty,
          inStock: qty > 0,
          lastStockQty: qty > 0 ? qty : p.lastStockQty || getProductStockQty(p) || DEFAULT_STOCK_QTY
        }
      : p
  )
  saveProducts(next)
  return next
}

export const toggleProductStock = (id) => {
  const list = getProducts()
  const next = list.map((p) => {
    if (p.id !== id) return p
    const currentlyInStock = isProductInStock(p)
    if (currentlyInStock) {
      return {
        ...p,
        lastStockQty: getProductStockQty(p) || DEFAULT_STOCK_QTY,
        stockQty: 0,
        inStock: false
      }
    }
    const restoredQty = p.lastStockQty && p.lastStockQty > 0 ? p.lastStockQty : DEFAULT_STOCK_QTY
    return {
      ...p,
      stockQty: restoredQty,
      inStock: true
    }
  })
  saveProducts(next)
  return next
}

export const decrementStockForOrder = (items) => {
  if (!Array.isArray(items) || items.length === 0) return getProducts()
  const qtyById = items.reduce((acc, item) => {
    if (!item?.id) return acc
    acc[item.id] = (acc[item.id] || 0) + (item.quantity || 1)
    return acc
  }, {})

  const list = getProducts()
  const next = list.map((p) => {
    const orderedQty = qtyById[p.id]
    if (!orderedQty) return p
    const current = getProductStockQty(p)
    const remaining = Math.max(0, current - orderedQty)
    return {
      ...p,
      stockQty: remaining,
      inStock: remaining > 0
    }
  })
  saveProducts(next)
  return next
}

export const deleteProduct = (id) => {
  const next = getProducts().filter((p) => p.id !== id)
  saveProducts(next)
  return next
}

export const resetProductsToDefault = () => {
  saveProducts(PRODUCTS)
  return PRODUCTS
}

export const useProducts = () => {
  const [products, setProducts] = useState(() => getProducts())

  useEffect(() => {
    const sync = () => setProducts(getProducts())
    window.addEventListener(PRODUCTS_UPDATED_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(PRODUCTS_UPDATED_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  return products
}
