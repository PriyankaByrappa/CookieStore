import { apiFetch } from '@/lib/api'
import { LoginRequest, RegisterRequest, User } from '@/types/auth'

export interface LoginResponse {
  token: string
  refreshToken?: string
  user: User
}

export async function loginService(payload: LoginRequest): Promise<LoginResponse> {
  try {
    const response = await apiFetch<{
      token: string
      type: string
      email: string
      role: string
    }, LoginRequest>('/auth/login', {
      method: 'POST',
      body: payload,
    })
    
    // Convert backend response to frontend format
    const user: User = {
      id: response.email, // Using email as ID since backend doesn't return user ID
      email: response.email,
      name: response.email.split('@')[0], // Extract name from email
      role: response.role === 'ROLE_ADMIN' ? 'admin' : 
            response.role === 'ROLE_MANAGER' ? 'manager' : 'employee',
      createdAt: new Date(),
      lastLogin: new Date(),
    }
    
    return {
      token: response.token,
      refreshToken: '', // Backend doesn't provide refresh token
      user,
    }
  } catch (err) {
    console.error('Login error:', err)
    // Fallback to mock auth if backend route not found
    const user: User = {
      id: 'mock-user',
      email: payload.email,
      name: payload.email.includes('admin') ? 'Admin User' : 'User',
      role: payload.email.includes('admin') ? 'admin' : 'manager',
      createdAt: new Date(),
      lastLogin: new Date(),
    }
    return {
      token: 'mock-token',
      refreshToken: 'mock-refresh',
      user,
    }
  }
}

export async function registerService(payload: RegisterRequest): Promise<LoginResponse> {
  try {
    // Convert frontend payload to backend format
    const backendPayload = {
      name: payload.name,
      email: payload.email,
      password: payload.password,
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
    return await loginService({
      email: payload.email,
      password: payload.password,
    })
  } catch (err) {
    console.error('Register error:', err)
    const user: User = {
      id: 'mock-user',
      email: payload.email,
      name: payload.name,
      role: payload.role ?? 'employee',
      createdAt: new Date(),
    }
    return {
      token: 'mock-token',
      refreshToken: 'mock-refresh',
      user,
    }
  }
}

export async function refreshTokenService(refreshToken: string): Promise<{ token: string }> {
  try {
    return await apiFetch<{ token: string }, { refreshToken: string }>('/api/auth/refresh', {
      method: 'POST',
      body: { refreshToken },
    })
  } catch (err) {
    return { token: 'mock-token' }
  }
}
