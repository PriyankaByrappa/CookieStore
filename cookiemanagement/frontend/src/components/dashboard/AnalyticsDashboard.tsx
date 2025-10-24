import React, { useMemo } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, DollarSign, Package, Star } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useCookies } from '@/hooks/useCookies'
import { formatPrice } from '@/lib/utils'
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts'

const COLORS = ['#111827', '#1f2937', '#374151', '#4b5563', '#6b7280', '#9ca3af']

export function AnalyticsDashboard() {
  const { cookies } = useCookies()

  const analytics = useMemo(() => {
    const totalCookies = cookies.length
    const totalValue = cookies.reduce((sum, cookie) => sum + (cookie.price * cookie.quantityAvailable), 0)
    const totalQuantity = cookies.reduce((sum, cookie) => sum + cookie.quantityAvailable, 0)
    
    // Flavor distribution
    const flavorCount = cookies.reduce((acc, cookie) => {
      acc[cookie.flavor] = (acc[cookie.flavor] || 0) + 1
      return acc
    }, {} as Record<string, number>)
    
    const flavorData = Object.entries(flavorCount).map(([flavor, count]) => ({
      name: flavor,
      value: count,
      percentage: ((count / totalCookies) * 100).toFixed(1)
    }))

    // Top selling cookies (by quantity)
    const topSelling = cookies
      .sort((a, b) => b.quantityAvailable - a.quantityAvailable)
      .slice(0, 5)
      .map(cookie => ({
        name: cookie.name,
        quantity: cookie.quantityAvailable,
        price: cookie.price,
        value: cookie.price * cookie.quantityAvailable
      }))

    // Most popular flavor
    const mostPopularFlavor = Object.entries(flavorCount)
      .sort(([,a], [,b]) => b - a)[0]?.[0] || 'None'

    return {
      totalCookies,
      totalValue,
      totalQuantity,
      flavorData,
      topSelling,
      mostPopularFlavor
    }
  }, [cookies])

  const stats = [
    {
      title: 'Total Cookies',
      value: analytics.totalCookies,
      icon: Package,
      color: 'text-foreground',
      bgColor: 'bg-muted'
    },
    {
      title: 'Total Value',
      value: formatPrice(analytics.totalValue),
      icon: DollarSign,
      color: 'text-foreground',
      bgColor: 'bg-muted'
    },
    {
      title: 'Total Quantity',
      value: analytics.totalQuantity,
      icon: TrendingUp,
      color: 'text-foreground',
      bgColor: 'bg-muted'
    },
    {
      title: 'Most Popular',
      value: analytics.mostPopularFlavor,
      icon: Star,
      color: 'text-foreground',
      bgColor: 'bg-muted'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-3xl font-bold text-foreground">
          Analytics Dashboard
        </h1>
        <p className="text-muted-foreground">
          Insights into your cookie business performance
        </p>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {stats.map((stat, index) => {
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
                  <div className={`font-bold text-foreground ${stat.title === 'Total Value' ? 'text-3xl tracking-tight' : 'text-2xl'}`}>{stat.value}</div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </motion.div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Flavor Distribution */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Flavor Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.flavorData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percentage }) => `${name} (${percentage}%)`}
                      outerRadius={80}
                      fill="#4b5563"
                      dataKey="value"
                    >
                      {analytics.flavorData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Top Selling Cookies */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Top Selling Cookies</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.topSelling}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="name" 
                      angle={-45}
                      textAnchor="end"
                      height={100}
                      fontSize={12}
                    />
                    <YAxis />
                    <Tooltip 
                      formatter={(value, name) => [
                        name === 'quantity' ? `${value} units` : formatPrice(value as number),
                        name === 'quantity' ? 'Quantity' : 'Value'
                      ]}
                    />
                    <Bar dataKey="quantity" fill="#64748b" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Top Selling Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>Top Performing Cookies</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analytics.topSelling.map((cookie, index) => (
                <motion.div
                  key={cookie.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className="flex items-center justify-between p-4 rounded-lg bg-muted/50"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-8 h-8 rounded-full bg-foreground text-background flex items-center justify-center font-semibold text-sm">
                      {index + 1}
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">{cookie.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {cookie.quantity} units in stock
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-extrabold text-foreground text-xl">
                      {formatPrice(cookie.value)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Total value
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
