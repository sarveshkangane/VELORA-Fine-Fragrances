import { createContext, useContext, useState, useEffect } from 'react'
import { findActivePromo } from '../utils/promosStore'

const CartContext = createContext()

const CART_KEY = 'velora_cart'
const WISHLIST_KEY = 'velora_wishlist'

const readWithMigration = (primaryKey, legacyKey, fallback) => {
  try {
    const saved = localStorage.getItem(primaryKey)
    if (saved) return JSON.parse(saved)
    const legacy = localStorage.getItem(legacyKey)
    if (legacy) {
      localStorage.setItem(primaryKey, legacy)
      return JSON.parse(legacy)
    }
    return fallback
  } catch {
    return fallback
  }
}

export const CartProvider = ({ children }) => {
  const [cartItem, setCartItem] = useState(() => readWithMigration(CART_KEY, 'zaptro_cart', []))
  const [wishlist, setWishlist] = useState(() => readWithMigration(WISHLIST_KEY, 'zaptro_wishlist', []))

  const [isWishlistOpen, setIsWishlistOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  const [promoCode, setPromoCode] = useState('')
  const [promoDiscountPercent, setPromoDiscountPercent] = useState(0)
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' })

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cartItem))
    } catch {
      // ignore storage errors
    }
  }, [cartItem])

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist))
    } catch {
      // ignore storage errors
    }
  }, [wishlist])

  const showToast = (message, type = 'success') => {
    setToast({ visible: true, message, type })
    setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }))
    }, 3000)
  }

  const formatPrice = (inrAmount) => {
    if (inrAmount === undefined || inrAmount === null) return '₹0'
    return `₹${Math.round(inrAmount).toLocaleString('en-IN')}`
  }

  const getItemKey = (item) => item.cartKey || `${item.id}-${item.selectedSize || item.volumeLabel || 'default'}`

  const addToCart = (product, quantity = 1) => {
    const selectedSize = product.selectedSize || product.volumeLabel || 'Standard'
    const cartKey = `${product.id}-${selectedSize}`

    setCartItem((prev) => {
      const existing = prev.find((item) => getItemKey(item) === cartKey)
      if (existing) {
        return prev.map((item) =>
          getItemKey(item) === cartKey
            ? { ...item, quantity: (item.quantity || 1) + quantity }
            : item
        )
      }
      return [...prev, { ...product, selectedSize, cartKey, quantity }]
    })
    showToast(`Added ${product.name} (${selectedSize}) to bag.`, 'success')
  }

  const removeFromCart = (keyOrId) => {
    const itemToRemove = cartItem.find((item) => getItemKey(item) === keyOrId || item.id === keyOrId)
    setCartItem((prev) => prev.filter((item) => getItemKey(item) !== keyOrId && item.id !== keyOrId))
    if (itemToRemove) {
      showToast(`Removed ${itemToRemove.name} from bag`, 'info')
    }
  }

  const updateQuantity = (keyOrId, delta) => {
    setCartItem((prev) =>
      prev
        .map((item) => {
          if (getItemKey(item) === keyOrId || item.id === keyOrId) {
            const newQty = (item.quantity || 1) + delta
            return newQty > 0 ? { ...item, quantity: newQty } : null
          }
          return item
        })
        .filter(Boolean)
    )
  }

  const clearCart = () => {
    setCartItem([])
    setPromoCode('')
    setPromoDiscountPercent(0)
    showToast('Bag cleared', 'info')
  }

  const toggleWishlist = (product) => {
    const exists = wishlist.some((item) => item.id === product.id)
    if (exists) {
      setWishlist((prev) => prev.filter((item) => item.id !== product.id))
      showToast(`Removed ${product.name} from wishlist`, 'info')
    } else {
      setWishlist((prev) => [...prev, product])
      showToast(`Saved ${product.name} to wishlist!`, 'success')
    }
  }

  const isInWishlist = (id) => wishlist.some((item) => item.id === id)

  const moveToCartFromWishlist = (product) => {
    addToCart(product, 1)
    setWishlist((prev) => prev.filter((item) => item.id !== product.id))
  }

  const moveAllWishlistToCart = () => {
    if (wishlist.length === 0) return
    wishlist.forEach((item) => addToCart(item, 1))
    setWishlist([])
    showToast('Moved all saved items to bag!', 'success')
  }

  const applyPromoCode = (code) => {
    const clean = code.trim().toUpperCase()
    const matchedPromo = findActivePromo(clean)
    if (matchedPromo) {
      setPromoCode(matchedPromo.code)
      setPromoDiscountPercent(matchedPromo.discountPercent)
      showToast(`Promo code ${matchedPromo.code} applied! ${matchedPromo.discountPercent}% off`, 'success')
      return { success: true, message: `${matchedPromo.discountPercent}% discount applied!` }
    }
    showToast('Invalid or inactive promo code. Try SCENT20', 'error')
    return { success: false, message: 'Invalid promo code' }
  }

  const removePromoCode = () => {
    setPromoCode('')
    setPromoDiscountPercent(0)
    showToast('Promo code removed', 'info')
  }

  const cartCount = cartItem.reduce((acc, item) => acc + (item.quantity || 1), 0)
  const wishlistCount = wishlist.length
  const subtotal = cartItem.reduce((acc, item) => acc + item.price * (item.quantity || 1), 0)
  const discountAmount = Math.round((subtotal * promoDiscountPercent) / 100)
  const freeShippingThreshold = 1999
  const shipping = subtotal === 0 ? 0 : subtotal >= freeShippingThreshold ? 0 : 99
  const total = Math.max(0, subtotal - discountAmount + shipping)

  return (
    <CartContext.Provider
      value={{
        cartItem,
        setCartItem,
        cartCount,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        wishlist,
        wishlistCount,
        toggleWishlist,
        isInWishlist,
        moveToCartFromWishlist,
        moveAllWishlistToCart,
        isWishlistOpen,
        setIsWishlistOpen,
        currency: 'INR',
        formatPrice,
        isSearchOpen,
        setIsSearchOpen,
        subtotal,
        discountAmount,
        shipping,
        total,
        freeShippingThreshold,
        promoCode,
        promoDiscountPercent,
        applyPromoCode,
        removePromoCode,
        toast,
        showToast
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) {
    return {
      cartItem: [],
      setCartItem: () => {},
      cartCount: 0,
      addToCart: () => {},
      removeFromCart: () => {},
      updateQuantity: () => {},
      clearCart: () => {},
      wishlist: [],
      wishlistCount: 0,
      toggleWishlist: () => {},
      isInWishlist: () => false,
      moveToCartFromWishlist: () => {},
      moveAllWishlistToCart: () => {},
      isWishlistOpen: false,
      setIsWishlistOpen: () => {},
      currency: 'INR',
      formatPrice: (p) => `₹${Math.round(p || 0).toLocaleString('en-IN')}`,
      isSearchOpen: false,
      setIsSearchOpen: () => {},
      subtotal: 0,
      discountAmount: 0,
      shipping: 0,
      total: 0,
      freeShippingThreshold: 1999,
      promoCode: '',
      promoDiscountPercent: 0,
      applyPromoCode: () => ({ success: false }),
      removePromoCode: () => {},
      toast: { visible: false, message: '', type: 'info' },
      showToast: () => {}
    }
  }
  return context
}
