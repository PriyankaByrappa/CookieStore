import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { User, LoginRequest, RegisterRequest, AuthState, AuthContextType } from '@/types/auth'
import { JWTAuthService, JWTManager } from '@/services/jwtAuthService'
import toast from 'react-hot-toast'

const EnhancedAuthContext = createContext<AuthContextType | undefined>(undefined)

interface EnhancedAuthProviderProps {
  children: ReactNode
}

export function EnhancedAuthProvider({ children }: EnhancedAuthProviderProps) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
    error: null
  })

  // Initialize authentication on mount
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Check if user is already authenticated
        if (JWTManager.isAuthenticated()) {
          const user = JWTManager.getUser()
          const token = JWTManager.getToken()
          
          if (user && token) {
            // Validate token with backend
            const validation = await JWTAuthService.validateToken()
            
            if (validation.valid && validation.user) {
              setAuthState({
                user: validation.user,
                token,
                isAuthenticated: true,
                isLoading: false,
                error: null
              })
            } else {
              // Token is invalid, clear everything
              JWTManager.clearTokens()
              setAuthState({
                user: null,
                token: null,
                isAuthenticated: false,
                isLoading: false,
                error: null
              })
            }
          } else {
            setAuthState({
              user: null,
              token: null,
              isAuthenticated: false,
              isLoading: false,
              error: null
            })
          }
        } else {
          setAuthState({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
            error: null
          })
        }
      } catch (error) {
        console.error('Auth initialization failed:', error)
        setAuthState({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
          error: 'Authentication initialization failed'
        })
      }
    }

    initializeAuth()
  }, [])

  // Auto-refresh token periodically
  useEffect(() => {
    if (!authState.isAuthenticated) return

    const refreshInterval = setInterval(async () => {
      try {
        await JWTAuthService.ensureValidToken()
      } catch (error) {
        console.error('Auto-refresh failed:', error)
        // If auto-refresh fails, logout user
        logout()
      }
    }, 5 * 60 * 1000) // Check every 5 minutes

    return () => clearInterval(refreshInterval)
  }, [authState.isAuthenticated])

  // Enhanced login function
  const login = async (credentials: LoginRequest): Promise<void> => {
    setAuthState(prev => ({ ...prev, isLoading: true, error: null }))
    
    try {
      const response = await JWTAuthService.login(credentials)
      
      setAuthState({
        user: response.user,
        token: response.token,
        isAuthenticated: true,
        isLoading: false,
        error: null
      })
      
      toast.success(`Welcome back, ${response.user.name}!`)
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

  // Enhanced register function
  const register = async (userData: RegisterRequest): Promise<void> => {
    setAuthState(prev => ({ ...prev, isLoading: true, error: null }))
    
    try {
      const response = await JWTAuthService.register(userData)
      
      setAuthState({
        user: response.user,
        token: response.token,
        isAuthenticated: true,
        isLoading: false,
        error: null
      })
      
      toast.success(`Welcome to Cookie Store, ${response.user.name}!`)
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

  // Enhanced logout function
  const logout = async (): Promise<void> => {
    try {
      await JWTAuthService.logout()
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      setAuthState({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: null
      })
      
      toast.success('Logged out successfully')
    }
  }

  // Token refresh function
  const refreshToken = async (): Promise<void> => {
    try {
      const newToken = await JWTAuthService.refreshToken()
      if (newToken) {
        setAuthState(prev => ({
          ...prev,
          token: newToken
        }))
      } else {
        logout()
      }
    } catch (error) {
      console.error('Token refresh failed:', error)
      logout()
    }
  }

  // Update profile function
  const updateProfile = async (userData: Partial<User>): Promise<void> => {
    if (!authState.user) return
    
    try {
      const updatedUser = { ...authState.user, ...userData }
      JWTManager.setUser(updatedUser)
      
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

  // Reset password function
  const resetPassword = async (email: string): Promise<void> => {
    try {
      await JWTAuthService.authenticatedFetch('/auth/reset-password', {
        method: 'POST',
        body: { email },
      })
      toast.success('Password reset email sent')
    } catch (error) {
      toast.error('Failed to send reset email')
      throw error
    }
  }

  // Change password function
  const changePassword = async (currentPassword: string, newPassword: string): Promise<void> => {
    try {
      await JWTAuthService.authenticatedFetch('/auth/change-password', {
        method: 'POST',
        body: { currentPassword, newPassword },
      })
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
    <EnhancedAuthContext.Provider value={value}>
      {children}
    </EnhancedAuthContext.Provider>
  )
}

export function useEnhancedAuth(): AuthContextType {
  const context = useContext(EnhancedAuthContext)
  if (context === undefined) {
    throw new Error('useEnhancedAuth must be used within an EnhancedAuthProvider')
  }
  return context
}
