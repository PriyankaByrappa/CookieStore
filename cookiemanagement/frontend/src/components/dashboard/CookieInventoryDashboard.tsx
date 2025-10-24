import React, { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Search, Filter, Plus, Grid, List } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useCookies } from '@/hooks/useCookies'
import { Cookie, CookieFlavor, SortOption, SortDirection } from '@/types/cookie'
import { formatPrice } from '@/lib/utils'
import { AddCookieModal } from './AddCookieModal'
import { CookieCard } from './CookieCard'
import { EmptyState } from './EmptyState'

const FLAVORS: CookieFlavor[] = [
  'Chocolate', 'Vanilla', 'Strawberry', 'Butter', 'Sugar',
  'Oatmeal', 'Peanut Butter', 'Snickerdoodle', 'Double Chocolate', 'Red Velvet'
]

const SORT_OPTIONS = [
  { value: 'name', label: 'Name' },
  { value: 'price', label: 'Price' },
  { value: 'quantity', label: 'Quantity' },
  { value: 'createdAt', label: 'Date Added' },
]

export function CookieInventoryDashboard() {
  const { cookies, loading, deleteCookie } = useCookies()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedFlavor, setSelectedFlavor] = useState<string>('all')
  const [sortBy, setSortBy] = useState<SortOption>('name')
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  // Filter and sort cookies
  const filteredAndSortedCookies = useMemo(() => {
    let filtered = cookies.filter(cookie => {
      const matchesSearch = cookie.name.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesFlavor = selectedFlavor === 'all' || cookie.flavor === selectedFlavor
      return matchesSearch && matchesFlavor
    })

    // Sort cookies
    filtered.sort((a, b) => {
      let aValue: any, bValue: any
      
      switch (sortBy) {
        case 'name':
          aValue = a.name.toLowerCase()
          bValue = b.name.toLowerCase()
          break
        case 'price':
          aValue = a.price
          bValue = b.price
          break
        case 'quantity':
          aValue = a.quantityAvailable
          bValue = b.quantityAvailable
          break
        case 'createdAt':
          aValue = new Date(a.createdAt).getTime()
          bValue = new Date(b.createdAt).getTime()
          break
        default:
          return 0
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1
      return 0
    })

    return filtered
  }, [cookies, searchTerm, selectedFlavor, sortBy, sortDirection])

  const handleDeleteCookie = async (id: string) => {
    await deleteCookie(id)
  }

  if (loading) {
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Cookie Inventory
          </h1>
          <p className="text-muted-foreground">
            Manage your cookie collection
          </p>
        </div>
        
        <Button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-foreground text-background hover:bg-foreground/90 shadow-lg"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Cookie
        </Button>
      </motion.div>

      {/* Filter and Sort Bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <Card className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search cookies..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Flavor Filter */}
            <Select value={selectedFlavor} onValueChange={setSelectedFlavor}>
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder="Filter by flavor" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Flavors</SelectItem>
                {FLAVORS.map(flavor => (
                  <SelectItem key={flavor} value={flavor}>{flavor}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Sort Options */}
            <div className="flex gap-2">
              <Select value={sortBy} onValueChange={(value) => setSortBy(value as SortOption)}>
                <SelectTrigger className="w-full lg:w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SORT_OPTIONS.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                size="icon"
                onClick={() => setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')}
                className="shrink-0"
              >
                <Filter className="h-4 w-4" />
              </Button>
            </div>

            {/* View Mode Toggle */}
            <div className="flex gap-1 p-1 bg-muted rounded-lg">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('grid')}
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Results Count */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="text-sm text-muted-foreground"
      >
        {filteredAndSortedCookies.length} cookie{filteredAndSortedCookies.length !== 1 ? 's' : ''} found
      </motion.div>

      {/* Cookie Grid/List */}
      {filteredAndSortedCookies.length === 0 ? (
        <EmptyState />
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className={
            viewMode === 'grid'
              ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              : "space-y-4"
          }
        >
          {filteredAndSortedCookies.map((cookie, index) => (
            <motion.div
              key={cookie.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <CookieCard
                cookie={cookie}
                onDelete={handleDeleteCookie}
                viewMode={viewMode}
              />
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Add Cookie Modal */}
      <AddCookieModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />
    </div>
  )
}
