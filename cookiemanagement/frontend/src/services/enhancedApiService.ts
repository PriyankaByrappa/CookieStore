import { JWTAuthService, authenticatedFetch } from './jwtAuthService'
import { Cookie, CreateCookieRequest, UpdateCookieRequest } from '@/types/cookie'
import { Order, CreateOrderRequest } from '@/types/order'

// Enhanced API Service with automatic JWT handling
export class EnhancedApiService {
  // Cookie Management APIs
  static async getCookies(): Promise<Cookie[]> {
    try {
      const response = await authenticatedFetch<Cookie[]>('/cookies')
      return response.map(cookie => ({
        ...cookie,
        id: cookie.id.toString(),
        createdAt: new Date(cookie.createdAt),
        updatedAt: new Date(cookie.updatedAt)
      }))
    } catch (error) {
      console.error('Get cookies error:', error)
      throw new Error('Failed to fetch cookies')
    }
  }

  static async createCookie(cookieData: CreateCookieRequest): Promise<Cookie> {
    try {
      const backendRequest = {
        name: cookieData.name,
        flavor: cookieData.flavor,
        price: cookieData.price,
        quantity: cookieData.quantityAvailable,
        stock: cookieData.quantityAvailable,
      }
      
      const response = await authenticatedFetch<Cookie, typeof backendRequest>('/cookies', {
        method: 'POST',
        body: backendRequest,
      })
      
      return {
        ...response,
        id: response.id.toString(),
        quantityAvailable: response.quantityAvailable || 0,
        createdAt: new Date(response.createdAt),
        updatedAt: new Date(response.updatedAt)
      }
    } catch (error) {
      console.error('Create cookie error:', error)
      throw new Error('Failed to create cookie')
    }
  }

  static async updateCookie(cookieData: UpdateCookieRequest): Promise<Cookie> {
    try {
      const response = await authenticatedFetch<Cookie, UpdateCookieRequest>(`/cookies/${cookieData.id}`, {
        method: 'PUT',
        body: cookieData,
      })
      
      return {
        ...response,
        id: response.id.toString(),
        createdAt: new Date(response.createdAt),
        updatedAt: new Date(response.updatedAt)
      }
    } catch (error) {
      console.error('Update cookie error:', error)
      throw new Error('Failed to update cookie')
    }
  }

  static async deleteCookie(id: string): Promise<void> {
    try {
      await authenticatedFetch<void>(`/cookies/${id}`, {
        method: 'DELETE',
      })
    } catch (error) {
      console.error('Delete cookie error:', error)
      throw new Error('Failed to delete cookie')
    }
  }

  // Order Management APIs
  static async getOrders(): Promise<Order[]> {
    try {
      const response = await authenticatedFetch<Order[]>('/orders')
      return response.map(order => ({
        ...order,
        orderDate: new Date(order.orderDate).toISOString(),
        createdAt: new Date(order.createdAt).toISOString(),
        updatedAt: new Date(order.updatedAt).toISOString()
      }))
    } catch (error) {
      console.error('Get orders error:', error)
      throw new Error('Failed to fetch orders')
    }
  }

  static async getOrderById(orderId: string): Promise<Order> {
    try {
      const response = await authenticatedFetch<Order>(`/orders/${orderId}`)
      return {
        ...response,
        orderDate: new Date(response.orderDate).toISOString(),
        createdAt: new Date(response.createdAt).toISOString(),
        updatedAt: new Date(response.updatedAt).toISOString()
      }
    } catch (error) {
      console.error('Get order error:', error)
      throw new Error('Failed to fetch order')
    }
  }

  static async createOrder(orderData: CreateOrderRequest): Promise<Order> {
    try {
      const response = await authenticatedFetch<Order, CreateOrderRequest>('/orders', {
        method: 'POST',
        body: orderData,
      })
      
      return {
        ...response,
        orderDate: new Date(response.orderDate).toISOString(),
        createdAt: new Date(response.createdAt).toISOString(),
        updatedAt: new Date(response.updatedAt).toISOString()
      }
    } catch (error) {
      console.error('Create order error:', error)
      throw new Error('Failed to create order')
    }
  }

  static async updateOrderStatus(orderId: string, status: string): Promise<Order> {
    try {
      const response = await authenticatedFetch<Order, { status: string }>(`/orders/${orderId}`, {
        method: 'PUT',
        body: { status },
      })
      
      return {
        ...response,
        orderDate: new Date(response.orderDate).toISOString(),
        createdAt: new Date(response.createdAt).toISOString(),
        updatedAt: new Date(response.updatedAt).toISOString()
      }
    } catch (error) {
      console.error('Update order status error:', error)
      throw new Error('Failed to update order status')
    }
  }

  // User Management APIs
  static async getUsers(): Promise<any[]> {
    try {
      const response = await authenticatedFetch<any[]>('/users')
      return response
    } catch (error) {
      console.error('Get users error:', error)
      throw new Error('Failed to fetch users')
    }
  }

  static async updateUserProfile(userId: string, userData: any): Promise<any> {
    try {
      const response = await authenticatedFetch<any, any>(`/users/${userId}`, {
        method: 'PUT',
        body: userData,
      })
      return response
    } catch (error) {
      console.error('Update user profile error:', error)
      throw new Error('Failed to update user profile')
    }
  }

  // Analytics APIs
  static async getDashboardStats(): Promise<any> {
    try {
      const response = await authenticatedFetch<any>('/analytics/dashboard')
      return response
    } catch (error) {
      console.error('Get dashboard stats error:', error)
      throw new Error('Failed to fetch dashboard statistics')
    }
  }

  static async getSalesReport(startDate: string, endDate: string): Promise<any> {
    try {
      const response = await authenticatedFetch<any>(`/analytics/sales?startDate=${startDate}&endDate=${endDate}`)
      return response
    } catch (error) {
      console.error('Get sales report error:', error)
      throw new Error('Failed to fetch sales report')
    }
  }

  // File Upload APIs
  static async uploadFile(file: File, type: 'image' | 'document'): Promise<string> {
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('type', type)

      const response = await authenticatedFetch<{ url: string }, FormData>('/upload', {
        method: 'POST',
        body: formData,
      })
      
      return response.url
    } catch (error) {
      console.error('File upload error:', error)
      throw new Error('Failed to upload file')
    }
  }

  // Health Check
  static async healthCheck(): Promise<boolean> {
    try {
      await authenticatedFetch('/health')
      return true
    } catch (error) {
      console.error('Health check failed:', error)
      return false
    }
  }
}

// API Error Handler
export class ApiErrorHandler {
  static handle(error: any): string {
    if (error.response) {
      // Server responded with error status
      const status = error.response.status
      const message = error.response.data?.message || error.response.data?.error

      switch (status) {
        case 401:
          return 'Authentication required. Please login again.'
        case 403:
          return 'Access denied. You don\'t have permission to perform this action.'
        case 404:
          return 'Resource not found.'
        case 422:
          return message || 'Invalid data provided.'
        case 429:
          return 'Too many requests. Please try again later.'
        case 500:
          return 'Server error. Please try again later.'
        default:
          return message || `Request failed with status ${status}`
      }
    } else if (error.request) {
      // Network error
      return 'Network error. Please check your connection and try again.'
    } else {
      // Other error
      return error.message || 'An unexpected error occurred.'
    }
  }
}

// Request Interceptor for automatic retry on token refresh
export class RequestInterceptor {
  private static retryCount = 0
  private static maxRetries = 1

  static async intercept<T>(requestFn: () => Promise<T>): Promise<T> {
    try {
      return await requestFn()
    } catch (error: any) {
      if (error.response?.status === 401 && this.retryCount < this.maxRetries) {
        this.retryCount++
        
        try {
          // Try to refresh token
          await JWTAuthService.refreshToken()
          // Retry the original request
          return await requestFn()
        } catch (refreshError) {
          // Refresh failed, redirect to login
          window.location.href = '/login'
          throw refreshError
        }
      }
      
      throw error
    }
  }
}
