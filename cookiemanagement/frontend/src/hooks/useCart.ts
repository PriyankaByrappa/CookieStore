import { useState, useEffect, useCallback } from 'react'
import { Cookie } from '@/types/cookie'
import { CartItem, addToCartSession, removeFromCartSession, updateCartItemQuantitySession, clearCartSession, calculateCartTotal, createOrderFromCartSession } from '@/services/cartService'
import { useEnhancedAuth } from '@/context/EnhancedAuthContext'
import toast from 'react-hot-toast'

export function useCart() {
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { user } = useEnhancedAuth()

  // Load cart from session storage on mount
  useEffect(() => {
    const loadCart = () => {
      try {
        const storedCart = sessionStorage.getItem('cookie_cart')
        if (storedCart) {
          const parsedCart = JSON.parse(storedCart)
          setCartItems(parsedCart)
        }
      } catch (error) {
        console.error('Failed to load cart from storage:', error)
        setError('Failed to load cart')
      }
    }

    loadCart()
  }, [])

  // Add item to cart
  const addToCart = useCallback((cookie: Cookie, quantity: number = 1) => {
    setIsLoading(true)
    setError(null)
    
    try {
      const updatedCart = addToCartSession(cookie, quantity)
      setCartItems(updatedCart)
    } catch (err) {
      setError('Failed to add item to cart')
      console.error('Add to cart error:', err)
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Remove item from cart
  const removeFromCart = useCallback((cookieId: string) => {
    setIsLoading(true)
    setError(null)
    
    try {
      const updatedCart = removeFromCartSession(cookieId)
      setCartItems(updatedCart)
    } catch (err) {
      setError('Failed to remove item from cart')
      console.error('Remove from cart error:', err)
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Update item quantity
  const updateQuantity = useCallback((cookieId: string, quantity: number) => {
    setIsLoading(true)
    setError(null)
    
    try {
      const updatedCart = updateCartItemQuantitySession(cookieId, quantity)
      setCartItems(updatedCart)
    } catch (err) {
      setError('Failed to update item quantity')
      console.error('Update quantity error:', err)
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Clear cart
  const clearCart = useCallback(() => {
    setIsLoading(true)
    setError(null)
    
    try {
      clearCartSession()
      setCartItems([])
    } catch (err) {
      setError('Failed to clear cart')
      console.error('Clear cart error:', err)
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Get item quantity for a specific cookie
  const getItemQuantity = useCallback((cookieId: string): number => {
    const item = cartItems.find(item => item.cookie.id === cookieId)
    return item ? item.quantity : 0
  }, [cartItems])

  // Check if item is in cart
  const isInCart = useCallback((cookieId: string): boolean => {
    return cartItems.some(item => item.cookie.id === cookieId)
  }, [cartItems])

  // Checkout - create order from cart
  const checkout = useCallback(async (paymentMethod: string = 'CREDIT_CARD') => {
    if (!user) {
      toast.error('Please login to place an order')
      return { success: false, orderId: '' }
    }

    if (cartItems.length === 0) {
      toast.error('Your cart is empty')
      return { success: false, orderId: '' }
    }

    setIsLoading(true)
    setError(null)
    
    try {
      const result = await createOrderFromCartSession(cartItems, user.id)
      
      if (result.success) {
        setCartItems([])
        toast.success('Order placed successfully!')
        return { success: true, orderId: result.orderId }
      } else {
        toast.error('Failed to place order')
        return { success: false, orderId: '' }
      }
    } catch (err) {
      setError('Failed to place order')
      toast.error('Failed to place order')
      console.error('Checkout error:', err)
      return { success: false, orderId: '' }
    } finally {
      setIsLoading(false)
    }
  }, [cartItems, user])

  // Calculate totals
  const totalItems = cartItems.reduce((total, item) => total + item.quantity, 0)
  const totalAmount = calculateCartTotal(cartItems)

  return {
    cartItems,
    totalItems,
    totalAmount,
    isLoading,
    error,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    checkout,
    getItemQuantity,
    isInCart,
  }
}
