import { apiFetch } from '@/lib/api'
import { LoginRequest, RegisterRequest, User } from '@/types/auth'

export interface JWTAuthResponse {
  token: string
  refreshToken?: string
  user: User
  expiresIn: number
}

export interface TokenValidationResponse {
  valid: boolean
  user?: User
  expiresAt?: number
}

// JWT Token Management
export class JWTManager {
  private static readonly TOKEN_KEY = 'auth_token'
  private static readonly REFRESH_TOKEN_KEY = 'refresh_token'
  private static readonly USER_KEY = 'user_data'
  private static readonly EXPIRES_KEY = 'token_expires'

  // Store JWT token with expiration
  static setToken(token: string, expiresIn: number): void {
    const expiresAt = Date.now() + (expiresIn * 1000)
    localStorage.setItem(this.TOKEN_KEY, token)
    localStorage.setItem(this.EXPIRES_KEY, expiresAt.toString())
  }

  // Get JWT token
  static getToken(): string | null {
    const token = localStorage.getItem(this.TOKEN_KEY)
    const expiresAt = localStorage.getItem(this.EXPIRES_KEY)
    
    if (!token || !expiresAt) return null
    
    // Check if token is expired
    if (Date.now() > parseInt(expiresAt)) {
      this.clearTokens()
      return null
    }
    
    return token
  }

  // Store refresh token
  static setRefreshToken(refreshToken: string): void {
    localStorage.setItem(this.REFRESH_TOKEN_KEY, refreshToken)
  }

  // Get refresh token
  static getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_TOKEN_KEY)
  }

  // Store user data
  static setUser(user: User): void {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user))
  }

  // Get user data
  static getUser(): User | null {
    try {
      const userData = localStorage.getItem(this.USER_KEY)
      return userData ? JSON.parse(userData) : null
    } catch {
      return null
    }
  }

  // Check if user is authenticated
  static isAuthenticated(): boolean {
    const token = this.getToken()
    const user = this.getUser()
    return !!(token && user)
  }

  // Clear all tokens and user data
  static clearTokens(): void {
    localStorage.removeItem(this.TOKEN_KEY)
    localStorage.removeItem(this.REFRESH_TOKEN_KEY)
    localStorage.removeItem(this.USER_KEY)
    localStorage.removeItem(this.EXPIRES_KEY)
  }

  // Check if token is about to expire (within 5 minutes)
  static isTokenExpiringSoon(): boolean {
    const expiresAt = localStorage.getItem(this.EXPIRES_KEY)
    if (!expiresAt) return true
    
    const timeUntilExpiry = parseInt(expiresAt) - Date.now()
    return timeUntilExpiry < 5 * 60 * 1000 // 5 minutes
  }
}

// Enhanced Authentication Service
export class JWTAuthService {
  // Login with enhanced error handling
  static async login(credentials: LoginRequest): Promise<JWTAuthResponse> {
    try {
      const response = await apiFetch<{
        token: string
        type: string
        email: string
        role: string
        expiresIn?: number
      }, LoginRequest>('/auth/login', {
        method: 'POST',
        body: credentials,
      })
      
      // Create user object from response
      const user: User = {
        id: response.email, // Using email as ID
        email: response.email,
        name: response.email.split('@')[0],
        role: response.role === 'ROLE_ADMIN' ? 'admin' : 
              response.role === 'ROLE_MANAGER' ? 'manager' : 'employee',
        createdAt: new Date(),
        lastLogin: new Date(),
      }
      
      // Store tokens and user data
      JWTManager.setToken(response.token, response.expiresIn || 3600)
      JWTManager.setUser(user)
      
      return {
        token: response.token,
        user,
        expiresIn: response.expiresIn || 3600
      }
    } catch (error) {
      console.error('Login error:', error)
      throw new Error('Invalid credentials. Please try again.')
    }
  }

  // Register with enhanced error handling
  static async register(userData: RegisterRequest): Promise<JWTAuthResponse> {
    try {
      // Convert frontend payload to backend format
      const backendPayload = {
        name: userData.name,
        email: userData.email,
        password: userData.password,
        phonenumber: '1234567890', // Default phone number
        address: 'Default Address', // Default address
      }
      
      const response = await apiFetch<{
        message: string
      }, typeof backendPayload>('/auth/register', {
        method: 'POST',
        body: backendPayload,
      })
      
      // After successful registration, automatically login
      return await this.login({
        email: userData.email,
        password: userData.password,
      })
    } catch (error) {
      console.error('Registration error:', error)
      throw new Error('Registration failed. Please try again.')
    }
  }

  // Refresh JWT token
  static async refreshToken(): Promise<string | null> {
    try {
      const refreshToken = JWTManager.getRefreshToken()
      if (!refreshToken) {
        throw new Error('No refresh token available')
      }
      
      const response = await apiFetch<{ token: string }, { refreshToken: string }>('/auth/refresh', {
        method: 'POST',
        body: { refreshToken },
      })
      
      JWTManager.setToken(response.token, 3600) // Default 1 hour
      return response.token
    } catch (error) {
      console.error('Token refresh failed:', error)
      JWTManager.clearTokens()
      return null
    }
  }

  // Validate JWT token with backend
  static async validateToken(): Promise<TokenValidationResponse> {
    try {
      const token = JWTManager.getToken()
      if (!token) {
        return { valid: false }
      }

      const response = await apiFetch<{
        valid: boolean
        user?: any
        expiresAt?: number
      }>('/auth/validate', {
        method: 'GET',
      })
      
      if (response.valid && response.user) {
        JWTManager.setUser(response.user)
        return {
          valid: true,
          user: response.user,
          expiresAt: response.expiresAt
        }
      }
      
      return { valid: false }
    } catch (error) {
      console.error('Token validation failed:', error)
      return { valid: false }
    }
  }

  // Logout and clear all data
  static async logout(): Promise<void> {
    try {
      // Optionally call backend logout endpoint
      await apiFetch('/auth/logout', {
        method: 'POST',
      })
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      // Always clear local data
      JWTManager.clearTokens()
    }
  }

  // Get current user
  static getCurrentUser(): User | null {
    return JWTManager.getUser()
  }

  // Check authentication status
  static isAuthenticated(): boolean {
    return JWTManager.isAuthenticated()
  }

  // Auto-refresh token if needed
  static async ensureValidToken(): Promise<boolean> {
    if (!JWTManager.isAuthenticated()) {
      return false
    }

    if (JWTManager.isTokenExpiringSoon()) {
      const newToken = await this.refreshToken()
      return !!newToken
    }

    return true
  }
}

// Enhanced API fetch with automatic token refresh
export async function authenticatedFetch<TResponse = unknown, TBody = unknown>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
    body?: TBody
    headers?: Record<string, string>
    signal?: AbortSignal
  } = {}
): Promise<TResponse> {
  // Ensure we have a valid token
  const hasValidToken = await JWTAuthService.ensureValidToken()
  if (!hasValidToken) {
    throw new Error('Authentication required')
  }

  // Get current token
  const token = JWTManager.getToken()
  if (!token) {
    throw new Error('No authentication token available')
  }

  // Make request with JWT token
  return apiFetch<TResponse, TBody>(path, {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': `Bearer ${token}`,
    },
  })
}
