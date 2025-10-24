import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  TrendingUp, 
  Package, 
  DollarSign, 
  Star, 
  Users, 
  ShoppingCart,
  AlertCircle,
  RefreshCw
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useEnhancedAuth } from '@/context/EnhancedAuthContext'
import { EnhancedApiService } from '@/services/enhancedApiService'
import { formatPrice } from '@/lib/utils'
import toast from 'react-hot-toast'

interface DashboardStats {
  totalCookies: number
  totalOrders: number
  totalRevenue: number
  totalUsers: number
  recentOrders: any[]
  topSellingCookies: any[]
  salesGrowth: number
  orderGrowth: number
}

export function EnhancedDashboard() {
  const { user, isAuthenticated } = useEnhancedAuth()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())

  // Load dashboard data
  const loadDashboardData = async () => {
    if (!isAuthenticated) return

    setLoading(true)
    setError(null)

    try {
      // Load all data in parallel
      const [cookies, orders, users, dashboardStats] = await Promise.all([
        EnhancedApiService.getCookies(),
        EnhancedApiService.getOrders(),
        EnhancedApiService.getUsers(),
        EnhancedApiService.getDashboardStats().catch(() => null)
      ])

      // Calculate stats
      const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0)
      const recentOrders = orders.slice(0, 5)
      
      // Calculate top selling cookies
      const cookieSales = new Map()
      orders.forEach(order => {
        order.orderItems?.forEach((item: any) => {
          const cookieId = item.cookie?.cookieId
          if (cookieId) {
            cookieSales.set(cookieId, (cookieSales.get(cookieId) || 0) + item.quantity)
          }
        })
      })

      const topSellingCookies = Array.from(cookieSales.entries())
        .map(([cookieId, quantity]) => {
          const cookie = cookies.find(c => c.id === cookieId)
          return { ...cookie, salesQuantity: quantity }
        })
        .filter(Boolean)
        .sort((a, b) => b.salesQuantity - a.salesQuantity)
        .slice(0, 3)

      setStats({
        totalCookies: cookies.length,
        totalOrders: orders.length,
        totalRevenue,
        totalUsers: users.length,
        recentOrders,
        topSellingCookies,
        salesGrowth: dashboardStats?.salesGrowth || 0,
        orderGrowth: dashboardStats?.orderGrowth || 0
      })

      setLastUpdated(new Date())
    } catch (err) {
      console.error('Failed to load dashboard data:', err)
      setError('Failed to load dashboard data')
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  // Load data on mount and when authentication changes
  useEffect(() => {
    loadDashboardData()
  }, [isAuthenticated])

  // Auto-refresh every 5 minutes
  useEffect(() => {
    const interval = setInterval(loadDashboardData, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [])

  const handleRefresh = () => {
    loadDashboardData()
  }

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-2 border-cookie-vanilla border-t-transparent rounded-full"
        />
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <p className="text-red-500 mb-4">{error}</p>
        <Button onClick={handleRefresh}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Try Again
        </Button>
      </div>
    )
  }

  const quickStats = [
    {
      title: 'Total Cookies',
      value: stats?.totalCookies || 0,
      icon: Package,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50 dark:bg-blue-950',
      description: 'Cookie varieties',
      growth: '+12%'
    },
    {
      title: 'Total Orders',
      value: stats?.totalOrders || 0,
      icon: ShoppingCart,
      color: 'text-green-600',
      bgColor: 'bg-green-50 dark:bg-green-950',
      description: 'Orders placed',
      growth: `+${stats?.orderGrowth || 0}%`
    },
    {
      title: 'Total Revenue',
      value: formatPrice(stats?.totalRevenue || 0),
      icon: DollarSign,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50 dark:bg-purple-950',
      description: 'Total earnings',
      growth: `+${stats?.salesGrowth || 0}%`
    },
    {
      title: 'Total Users',
      value: stats?.totalUsers || 0,
      icon: Users,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50 dark:bg-orange-950',
      description: 'Registered users',
      growth: '+8%'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-muted-foreground">
            Here's what's happening with your cookie store today.
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            Last updated: {lastUpdated.toLocaleTimeString()}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={loading}
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </motion.div>

      {/* Quick Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {quickStats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <Card className="hover:shadow-lg transition-all duration-300">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    {stat.title}
                  </CardTitle>
                  <div className={`p-2 rounded-full ${stat.bgColor}`}>
                    <Icon className={`h-4 w-4 ${stat.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-muted-foreground">
                      {stat.description}
                    </p>
                    <Badge variant="secondary" className="text-xs">
                      {stat.growth}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" />
                Recent Orders
              </CardTitle>
            </CardHeader>
            <CardContent>
              {stats?.recentOrders.length ? (
                <div className="space-y-4">
                  {stats.recentOrders.map((order, index) => (
                    <motion.div
                      key={order.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div>
                        <p className="font-medium">Order #{order.id}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(order.orderDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{formatPrice(order.totalAmount)}</p>
                        <Badge variant="secondary" className="text-xs">
                          {order.status}
                        </Badge>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <ShoppingCart className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No recent orders</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Top Selling Cookies */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="h-5 w-5" />
                Top Selling Cookies
              </CardTitle>
            </CardHeader>
            <CardContent>
              {stats?.topSellingCookies.length ? (
                <div className="space-y-4">
                  {stats.topSellingCookies.map((cookie, index) => (
                    <motion.div
                      key={cookie.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                          <span className="text-lg">🍪</span>
                        </div>
                        <div>
                          <p className="font-medium">{cookie.name}</p>
                          <p className="text-sm text-muted-foreground">{cookie.flavor}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{cookie.salesQuantity} sold</p>
                        <p className="text-sm text-muted-foreground">{formatPrice(cookie.price)}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No sales data available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
