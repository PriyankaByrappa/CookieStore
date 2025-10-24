import React, { useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ThemeProvider } from '@/context/ThemeContext'
import { EnhancedAuthProvider, useEnhancedAuth } from '@/context/EnhancedAuthContext'
import { Layout } from '@/components/layout/Layout'
import { AuthPage } from '@/components/auth/AuthPage'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { MainDashboard } from '@/components/dashboard/MainDashboard'
import { CookieInventoryDashboard } from '@/components/dashboard/CookieInventoryDashboard'
import { AnalyticsDashboard } from '@/components/dashboard/AnalyticsDashboard'
import { OrdersDashboard } from '@/components/dashboard/OrdersDashboard'
import { SettingsDashboard } from '@/components/dashboard/SettingsDashboard'

const queryClient = new QueryClient()

function AppContent() {
  const { isAuthenticated } = useEnhancedAuth()
  const [activeTab, setActiveTab] = useState('dashboard')

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <MainDashboard />
      case 'inventory':
        return <CookieInventoryDashboard />
      case 'analytics':
        return <AnalyticsDashboard />
      case 'orders':
        return <OrdersDashboard />
      case 'settings':
        return <SettingsDashboard />
      default:
        return <MainDashboard />
    }
  }

  if (!isAuthenticated) {
    return <AuthPage />
  }

  return (
    <ProtectedRoute>
      <Layout activeTab={activeTab} onTabChange={setActiveTab}>
        {renderContent()}
      </Layout>
    </ProtectedRoute>
  )
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="system" storageKey="cookie-store-theme">
        <EnhancedAuthProvider>
          <AppContent />
        </EnhancedAuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}

export default App
