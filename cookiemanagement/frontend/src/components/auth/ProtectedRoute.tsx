import React, { useEffect } from 'react'
import { motion } from 'framer-motion'
import { useEnhancedAuth } from '@/context/EnhancedAuthContext'
import { useNavigate, useLocation } from 'react-router-dom'
import { Shield, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredRole?: 'admin' | 'manager' | 'employee'
  fallbackPath?: string
}

export function ProtectedRoute({ 
  children, 
  requiredRole, 
  fallbackPath = '/login' 
}: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, user } = useEnhancedAuth()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      // Store the attempted URL for redirect after login
      sessionStorage.setItem('redirectAfterLogin', location.pathname)
      navigate(fallbackPath)
    }
  }, [isAuthenticated, isLoading, navigate, location.pathname, fallbackPath])

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-12 h-12 border-4 border-cookie-vanilla border-t-transparent rounded-full mx-auto mb-4"
          />
          <p className="text-muted-foreground">Verifying authentication...</p>
        </motion.div>
      </div>
    )
  }

  // Show unauthorized message if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <Card>
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-red-600" />
              </div>
              <CardTitle className="text-xl">Access Denied</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <p className="text-muted-foreground">
                You need to be logged in to access this page.
              </p>
              <Button 
                onClick={() => navigate('/login')}
                className="w-full"
              >
                Go to Login
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    )
  }

  // Check role-based access
  if (requiredRole && user) {
    const roleHierarchy = {
      'employee': 1,
      'manager': 2,
      'admin': 3
    }

    const userRoleLevel = roleHierarchy[user.role] || 0
    const requiredRoleLevel = roleHierarchy[requiredRole] || 0

    if (userRoleLevel < requiredRoleLevel) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-md"
          >
            <Card>
              <CardHeader className="text-center">
                <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertTriangle className="w-8 h-8 text-yellow-600" />
                </div>
                <CardTitle className="text-xl">Insufficient Permissions</CardTitle>
              </CardHeader>
              <CardContent className="text-center space-y-4">
                <p className="text-muted-foreground">
                  You don't have the required permissions to access this page.
                </p>
                <p className="text-sm text-muted-foreground">
                  Required role: <span className="font-semibold capitalize">{requiredRole}</span>
                  <br />
                  Your role: <span className="font-semibold capitalize">{user.role}</span>
                </p>
                <div className="flex gap-2">
                  <Button 
                    variant="outline"
                    onClick={() => navigate(-1)}
                    className="flex-1"
                  >
                    Go Back
                  </Button>
                  <Button 
                    onClick={() => navigate('/dashboard')}
                    className="flex-1"
                  >
                    Dashboard
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      )
    }
  }

  // Render protected content
  return <>{children}</>
}

// Higher-order component for role-based protection
export function withRoleProtection<P extends object>(
  Component: React.ComponentType<P>,
  requiredRole: 'admin' | 'manager' | 'employee'
) {
  return function RoleProtectedComponent(props: P) {
    return (
      <ProtectedRoute requiredRole={requiredRole}>
        <Component {...props} />
      </ProtectedRoute>
    )
  }
}

// Hook for checking permissions
export function usePermissions() {
  const { user, isAuthenticated } = useEnhancedAuth()

  const hasRole = (role: 'admin' | 'manager' | 'employee'): boolean => {
    if (!user || !isAuthenticated) return false
    
    const roleHierarchy = {
      'employee': 1,
      'manager': 2,
      'admin': 3
    }

    const userRoleLevel = roleHierarchy[user.role] || 0
    const requiredRoleLevel = roleHierarchy[role] || 0

    return userRoleLevel >= requiredRoleLevel
  }

  const isAdmin = () => hasRole('admin')
  const isManager = () => hasRole('manager')
  const isEmployee = () => hasRole('employee')

  return {
    hasRole,
    isAdmin,
    isManager,
    isEmployee,
    user,
    isAuthenticated
  }
}