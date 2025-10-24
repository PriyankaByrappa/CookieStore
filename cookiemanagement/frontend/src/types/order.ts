export interface Order {
  id: string | number
  orderDate: Date | string
  status: OrderStatus
  totalAmount: number
  customer: Customer
  orderItems: OrderItem[]
  payment?: Payment
}

export interface Cookie {
  id: string | number
  name: string
  flavor: string
  price: number
  quantityAvailable: number
  imageUrl: string
  createdAt: Date | string
  updatedAt: Date | string
}

export interface OrderItem {
  id: string | number
  quantity: number
  price: number
  product: string
  cookie: Cookie
}

export interface Customer {
  id: string | number
  name: string
  email: string
  phone?: string
  address?: string
}

export interface Payment {
  id: string | number
  amount: number
  method: PaymentMethod
  status: PaymentStatus
  transactionId?: string
  paidAt?: Date | string
}

export type OrderStatus = 
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REFUNDED'

export type PaymentMethod = 
  | 'CASH'
  | 'CREDIT_CARD'
  | 'DEBIT_CARD'
  | 'PAYPAL'
  | 'BANK_TRANSFER'

export type PaymentStatus = 
  | 'PENDING'
  | 'COMPLETED'
  | 'FAILED'
  | 'REFUNDED'

export interface CreateOrderRequest {
  customerId: string | number
  orderItems: CreateOrderItemRequest[]
  paymentMethod: PaymentMethod
}

export interface CreateOrderItemRequest {
  cookieId: string | number
  quantity: number
  price: number
}

export interface UpdateOrderRequest {
  id: string | number
  status?: OrderStatus
  totalAmount?: number
}

export interface OrderFilters {
  status?: OrderStatus
  customerId?: string | number
  startDate?: Date | string
  endDate?: Date | string
  minAmount?: number
  maxAmount?: number
}

export interface OrderStats {
  totalOrders: number
  totalRevenue: number
  pendingOrders: number
  completedOrders: number
  averageOrderValue: number
  ordersByStatus: Record<OrderStatus, number>
  revenueByMonth: Array<{
    month: string
    revenue: number
  }>
}
