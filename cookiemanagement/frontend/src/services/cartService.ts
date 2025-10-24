import { apiFetch } from '@/lib/api'
import { Cookie } from '@/types/cookie'

export interface CartItem {
  id: string
  cookie: Cookie
  quantity: number
  price: number
  cartId?: string
}

export interface Cart {
  id: string
  items: CartItem[]
  totalAmount: number
  createdAt: Date
  updatedAt: Date
}

export interface AddToCartRequest {
  cookieId: string
  quantity: number
}

export interface UpdateCartItemRequest {
  itemId: string
  quantity: number
}

// Session storage key for cart
const CART_STORAGE_KEY = 'cookie_cart'

// Get cart from session storage
export function getCartFromStorage(): CartItem[] {
  try {
    const cartData = sessionStorage.getItem(CART_STORAGE_KEY)
    return cartData ? JSON.parse(cartData) : []
  } catch {
    return []
  }
}

// Save cart to session storage
export function saveCartToStorage(items: CartItem[]): void {
  try {
    sessionStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
  } catch (error) {
    console.error('Failed to save cart to storage:', error)
  }
}

// Add item to cart (session storage)
export function addToCartSession(cookie: Cookie, quantity: number): CartItem[] {
  const currentCart = getCartFromStorage()
  const existingItemIndex = currentCart.findIndex(item => item.cookie.id === cookie.id)
  
  if (existingItemIndex >= 0) {
    // Update existing item
    currentCart[existingItemIndex].quantity += quantity
    currentCart[existingItemIndex].price = currentCart[existingItemIndex].quantity * cookie.price
  } else {
    // Add new item
    const newItem: CartItem = {
      id: Date.now().toString(),
      cookie,
      quantity,
      price: quantity * cookie.price,
    }
    currentCart.push(newItem)
  }
  
  saveCartToStorage(currentCart)
  return currentCart
}

// Remove item from cart (session storage)
export function removeFromCartSession(cookieId: string): CartItem[] {
  const currentCart = getCartFromStorage()
  const updatedCart = currentCart.filter(item => item.cookie.id !== cookieId)
  saveCartToStorage(updatedCart)
  return updatedCart
}

// Update item quantity in cart (session storage)
export function updateCartItemQuantitySession(cookieId: string, quantity: number): CartItem[] {
  const currentCart = getCartFromStorage()
  const itemIndex = currentCart.findIndex(item => item.cookie.id === cookieId)
  
  if (itemIndex >= 0) {
    if (quantity <= 0) {
      // Remove item if quantity is 0 or negative
      currentCart.splice(itemIndex, 1)
    } else {
      // Update quantity and price
      currentCart[itemIndex].quantity = quantity
      currentCart[itemIndex].price = quantity * currentCart[itemIndex].cookie.price
    }
  }
  
  saveCartToStorage(currentCart)
  return currentCart
}

// Clear cart (session storage)
export function clearCartSession(): void {
  sessionStorage.removeItem(CART_STORAGE_KEY)
}

// Create order from cart and clear cart
export async function createOrderFromCartSession(
  cartItems: CartItem[], 
  customerId: string
): Promise<{ orderId: string; success: boolean }> {
  try {
    // Import order service dynamically to avoid circular dependency
    const { createOrderFromCart } = await import('./orderService')
    
    const order = await createOrderFromCart(cartItems, customerId)
    
    // Clear cart after successful order creation
    clearCartSession()
    
    return {
      orderId: order.id,
      success: true
    }
  } catch (err) {
    console.error('Create order from cart error:', err)
    return {
      orderId: '',
      success: false
    }
  }
}

// Calculate cart total
export function calculateCartTotal(items: CartItem[]): number {
  return items.reduce((total, item) => total + item.price, 0)
}

// Backend API functions (for when backend cart API is available)
export async function addToCartBackend(request: AddToCartRequest): Promise<CartItem> {
  try {
    const response = await apiFetch<CartItem, AddToCartRequest>('/cart-items', {
      method: 'POST',
      body: request,
    })
    return response
  } catch (err) {
    console.error('Add to cart error:', err)
    throw err
  }
}

export async function getCartBackend(): Promise<Cart> {
  try {
    const response = await apiFetch<Cart>('/carts')
    return response
  } catch (err) {
    console.error('Get cart error:', err)
    throw err
  }
}

export async function updateCartItemBackend(request: UpdateCartItemRequest): Promise<CartItem> {
  try {
    const response = await apiFetch<CartItem, UpdateCartItemRequest>(`/cart-items/${request.itemId}`, {
      method: 'PUT',
      body: request,
    })
    return response
  } catch (err) {
    console.error('Update cart item error:', err)
    throw err
  }
}

export async function removeFromCartBackend(itemId: string): Promise<void> {
  try {
    await apiFetch<void>(`/cart-items/${itemId}`, {
      method: 'DELETE',
    })
  } catch (err) {
    console.error('Remove from cart error:', err)
    throw err
  }
}
