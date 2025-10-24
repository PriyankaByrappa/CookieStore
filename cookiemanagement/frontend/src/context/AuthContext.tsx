import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { User, LoginRequest, RegisterRequest, AuthState, AuthContextType } from '@/types/auth'
import toast from 'react-hot-toast'
import { loginService, registerService, refreshTokenService } from '@/services/authService'

const AuthContext = createContext<AuthContextType | undefined>(undefined)

interface AuthProviderProps {
  children: ReactNode
}

// Mock user data for development
const mockUsers: User[] = [
  {
    id: '1',
    email: 'admin@cookiestore.com',
    name: 'Admin User',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
    createdAt: new Date('2024-01-01'),
    lastLogin: new Date()
  },
  {
    id: '2',
    email: 'manager@cookiestore.com',
    name: 'Store Manager',
    role: 'manager',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face',
    createdAt: new Date('2024-01-02'),
    lastLogin: new Date()
  }
]

export function AuthProvider({ children }: AuthProviderProps) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
    error: null
  })

  // Check for existing session on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('auth_token')
        const userData = localStorage.getItem('user_data')
        
        if (token && userData) {
          const user = JSON.parse(userData)
          setAuthState({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
            error: null
          })
        } else {
          setAuthState(prev => ({ ...prev, isLoading: false }))
        }
      } catch (error) {
        console.error('Auth check failed:', error)
        setAuthState({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
          error: 'Session expired'
        })
      }
    }

    checkAuth()
  }, [])

  const login = async (credentials: LoginRequest): Promise<void> => {
    setAuthState(prev => ({ ...prev, isLoading: true, error: null }))
    
    try {
      const resp = await loginService(credentials)

      localStorage.setItem('auth_token', resp.token)
      if (resp.refreshToken) localStorage.setItem('refresh_token', resp.refreshToken)
      localStorage.setItem('user_data', JSON.stringify(resp.user))

      setAuthState({
        user: resp.user,
        token: resp.token,
        isAuthenticated: true,
        isLoading: false,
        error: null
      })
      toast.success(`Welcome back${resp.user.name ? ", " + resp.user.name : ''}!`)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed'
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage
      }))
      toast.error(errorMessage)
      throw error
    }
  }

  const register = async (userData: RegisterRequest): Promise<void> => {
    setAuthState(prev => ({ ...prev, isLoading: true, error: null }))
    
    try {
      const resp = await registerService(userData)

      localStorage.setItem('auth_token', resp.token)
      if (resp.refreshToken) localStorage.setItem('refresh_token', resp.refreshToken)
      localStorage.setItem('user_data', JSON.stringify(resp.user))

      setAuthState({
        user: resp.user,
        token: resp.token,
        isAuthenticated: true,
        isLoading: false,
        error: null
      })
      toast.success(`Welcome to Cookie Store${resp.user.name ? ", " + resp.user.name : ''}!`)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Registration failed'
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage
      }))
      toast.error(errorMessage)
      throw error
    }
  }

  const logout = (): void => {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('user_data')
    
    setAuthState({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null
    })
    
    toast.success('Logged out successfully')
  }

  const refreshToken = async (): Promise<void> => {
    try {
      const refreshTokenValue = localStorage.getItem('refresh_token')
      if (!refreshTokenValue) {
        throw new Error('No refresh token available')
      }
      
      const { token: newToken } = await refreshTokenService(refreshTokenValue)
      localStorage.setItem('auth_token', newToken)
      
      setAuthState(prev => ({
        ...prev,
        token: newToken
      }))
    } catch (error) {
      console.error('Token refresh failed:', error)
      logout()
    }
  }

  const updateProfile = async (userData: Partial<User>): Promise<void> => {
    if (!authState.user) return
    
    try {
      const updatedUser = { ...authState.user, ...userData }
      localStorage.setItem('user_data', JSON.stringify(updatedUser))
      
      setAuthState(prev => ({
        ...prev,
        user: updatedUser
      }))
      
      toast.success('Profile updated successfully')
    } catch (error) {
      toast.error('Failed to update profile')
      throw error
    }
  }

  const resetPassword = async (email: string): Promise<void> => {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      toast.success('Password reset email sent')
    } catch (error) {
      toast.error('Failed to send reset email')
      throw error
    }
  }

  const changePassword = async (currentPassword: string, newPassword: string): Promise<void> => {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      toast.success('Password changed successfully')
    } catch (error) {
      toast.error('Failed to change password')
      throw error
    }
  }

  const value: AuthContextType = {
    ...authState,
    login,
    register,
    logout,
    refreshToken,
    updateProfile,
    resetPassword,
    changePassword
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
