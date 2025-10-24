import { apiFetch } from '@/lib/api'
import { CartItem } from './cartService'

export interface Order {
  id: string
  orderDate: string
  status: 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'
  totalAmount: number
  customer: {
    customerId: string
  }
  orderItems: OrderItem[]
  createdAt: string
  updatedAt: string
}

export interface OrderItem {
  id: string
  quantity: number
  price: number
  cookie: {
    cookieId: string
  }
  order: {
    orderId: string
  }
}

export interface CreateOrderRequest {
  orderDate: string
  status: 'PENDING'
  totalAmount: number
  customer: {
    customerId: string
  }
  orderItems: {
    quantity: number
    price: number
    cookie: {
      cookieId: string
    }
  }[]
}

export interface Payment {
  id: string
  amount: number
  paymentMethod: 'CREDIT_CARD' | 'DEBIT_CARD' | 'CASH' | 'BANK_TRANSFER'
  status: 'PENDING' | 'COMPLETED' | 'FAILED'
  paymentDate: string
  order: {
    orderId: string
  }
}

export interface CreatePaymentRequest {
  amount: number
  paymentMethod: 'CREDIT_CARD' | 'DEBIT_CARD' | 'CASH' | 'BANK_TRANSFER'
  status: 'PENDING'
  paymentDate: string
  order: {
    orderId: string
  }
}

// Create order from cart items
export async function createOrderFromCart(
  cartItems: CartItem[], 
  customerId: string
): Promise<Order> {
  try {
    const orderDate = new Date().toISOString()
    const totalAmount = cartItems.reduce((sum, item) => sum + item.price, 0)
    
    const orderRequest: CreateOrderRequest = {
      orderDate,
      status: 'PENDING',
      totalAmount,
      customer: {
        customerId
      },
      orderItems: cartItems.map(item => ({
        quantity: item.quantity,
        price: item.cookie.price,
        cookie: {
          cookieId: item.cookie.id
        }
      }))
    }

    const response = await apiFetch<Order, CreateOrderRequest>('/orders', {
      method: 'POST',
      body: orderRequest,
    })
    
    return response
  } catch (err) {
    console.error('Create order error:', err)
    throw err
  }
}

// Get all orders
export async function getOrders(): Promise<Order[]> {
  try {
    const response = await apiFetch<Order[]>('/orders')
    return response
  } catch (err) {
    console.error('Get orders error:', err)
    throw err
  }
}

// Get order by ID
export async function getOrderById(orderId: string): Promise<Order> {
  try {
    const response = await apiFetch<Order>(`/orders/${orderId}`)
    return response
  } catch (err) {
    console.error('Get order error:', err)
    throw err
  }
}

// Create payment for order
export async function createPayment(orderId: string, paymentMethod: string): Promise<Payment> {
  try {
    const order = await getOrderById(orderId)
    
    const paymentRequest: CreatePaymentRequest = {
      amount: order.totalAmount,
      paymentMethod: paymentMethod as any,
      status: 'PENDING',
      paymentDate: new Date().toISOString(),
      order: {
        orderId: orderId
      }
    }

    const response = await apiFetch<Payment, CreatePaymentRequest>('/payments', {
      method: 'POST',
      body: paymentRequest,
    })
    
    return response
  } catch (err) {
    console.error('Create payment error:', err)
    throw err
  }
}

// Update order status
export async function updateOrderStatus(orderId: string, status: Order['status']): Promise<Order> {
  try {
    const response = await apiFetch<Order, { status: Order['status'] }>(`/orders/${orderId}`, {
      method: 'PUT',
      body: { status },
    })
    
    return response
  } catch (err) {
    console.error('Update order status error:', err)
    throw err
  }
}