import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, Package, DollarSign, Star, Plus } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useCookies } from '@/hooks/useCookies'
import { formatPrice } from '@/lib/utils'

export function MainDashboard() {
  const { cookies } = useCookies()

  const stats = useMemo(() => {
    const totalCookies = cookies.length
    const totalValue = cookies.reduce((sum, cookie) => sum + (cookie.price * cookie.quantityAvailable), 0)
    const totalQuantity = cookies.reduce((sum, cookie) => sum + cookie.quantityAvailable, 0)
    
    // Most popular flavor
    const flavorCount = cookies.reduce((acc, cookie) => {
      acc[cookie.flavor] = (acc[cookie.flavor] || 0) + 1
      return acc
    }, {} as Record<string, number>)
    
    const mostPopularFlavor = Object.entries(flavorCount)
      .sort(([,a], [,b]) => b - a)[0]?.[0] || 'None'

    // Top selling cookie
    const topSelling = cookies
      .sort((a, b) => b.quantityAvailable - a.quantityAvailable)[0]

    return {
      totalCookies,
      totalValue,
      totalQuantity,
      mostPopularFlavor,
      topSelling
    }
  }, [cookies])

  const quickStats = [
    {
      title: 'Total Cookies',
      value: stats.totalCookies,
      icon: Package,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50 dark:bg-blue-950',
      description: 'Unique cookie varieties'
    },
    {
      title: 'Total Value',
      value: formatPrice(stats.totalValue),
      icon: DollarSign,
      color: 'text-green-600',
      bgColor: 'bg-green-50 dark:bg-green-950',
      description: 'Inventory value'
    },
    {
      title: 'Total Quantity',
      value: stats.totalQuantity,
      icon: TrendingUp,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50 dark:bg-purple-950',
      description: 'Units in stock'
    },
    {
      title: 'Most Popular',
      value: stats.mostPopularFlavor,
      icon: Star,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50 dark:bg-orange-950',
      description: 'Top flavor'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center py-8"
      >
        <h1 className="text-4xl font-bold text-foreground mb-4">
          Welcome to Cookie Store Management
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Manage your delicious cookie inventory with ease. Track sales, monitor stock, and delight your customers with fresh cookies every day.
        </p>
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
              <Card className="hover:shadow-lg transition-all duration-300 cookie-card-hover">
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
                  <p className="text-xs text-muted-foreground">
                    {stat.description}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
      >
        <Card className="p-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full flex items-center justify-center bg-muted text-foreground">
              <Plus className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Add New Cookie</h3>
              <p className="text-sm text-muted-foreground">
                Expand your menu with delicious new cookie varieties
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full flex items-center justify-center bg-muted text-foreground">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Manage Inventory</h3>
              <p className="text-sm text-muted-foreground">
                Track stock levels and update quantities
              </p>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Top Selling Cookie */}
      {stats.topSelling && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Star className="w-5 h-5 text-yellow-500" />
                <span>Top Selling Cookie</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-4">
                <img
                  src={stats.topSelling.imageUrl}
                  alt={stats.topSelling.name}
                  className="w-16 h-16 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <h4 className="text-lg font-semibold">{stats.topSelling.name}</h4>
                  <p className="text-sm text-muted-foreground">{stats.topSelling.flavor}</p>
                  <div className="flex items-center space-x-4 mt-2">
                    <span className="text-2xl font-bold text-cookie-chocolate">
                      {formatPrice(stats.topSelling.price)}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {stats.topSelling.quantityAvailable} in stock
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Recent Activity Placeholder */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-muted-foreground">
              <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No recent activity to display</p>
              <p className="text-sm">Start by adding cookies to see activity here</p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
