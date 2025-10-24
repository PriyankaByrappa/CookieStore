import { useState, useEffect, useCallback } from 'react'
import { Cookie, CreateCookieRequest, UpdateCookieRequest } from '@/types/cookie'
import toast from 'react-hot-toast'
import { listCookies, createCookie, updateCookieById, deleteCookieById } from '@/services/cookieService'

// Mock data for development
const mockCookies: Cookie[] = [
  {
    id: '1',
    name: 'Chocolate Chip Delight',
    flavor: 'Chocolate',
    price: 2.99,
    quantityAvailable: 25,
    imageUrl: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400&h=300&fit=crop',
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
  },
  {
    id: '2',
    name: 'Vanilla Dream',
    flavor: 'Vanilla',
    price: 2.49,
    quantityAvailable: 30,
    imageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&h=300&fit=crop',
    createdAt: new Date('2024-01-16'),
    updatedAt: new Date('2024-01-16'),
  },
  {
    id: '3',
    name: 'Strawberry Swirl',
    flavor: 'Strawberry',
    price: 3.29,
    quantityAvailable: 15,
    imageUrl: 'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?w=400&h=300&fit=crop',
    createdAt: new Date('2024-01-17'),
    updatedAt: new Date('2024-01-17'),
  },
  {
    id: '4',
    name: 'Butter Sugar Bliss',
    flavor: 'Butter',
    price: 2.79,
    quantityAvailable: 20,
    imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop',
    createdAt: new Date('2024-01-18'),
    updatedAt: new Date('2024-01-18'),
  },
  {
    id: '5',
    name: 'Oatmeal Raisin Classic',
    flavor: 'Oatmeal',
    price: 2.89,
    quantityAvailable: 18,
    imageUrl: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400&h=300&fit=crop',
    createdAt: new Date('2024-01-19'),
    updatedAt: new Date('2024-01-19'),
  },
]

export function useCookies() {
  const [cookies, setCookies] = useState<Cookie[]>(mockCookies)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Fetch cookies from API
  const fetchCookies = useCallback(async () => {
    setLoading(true)
    setError(null)
    
    try {
      const data = await listCookies()
      if (data && data.length > 0) {
        setCookies(data)
      } else {
        // Backend returned empty or failed; use mock data for a friendly demo experience
        setCookies(mockCookies)
      }
    } catch (err) {
      setError('Failed to fetch cookies')
      toast.error('Failed to fetch cookies')
    } finally {
      setLoading(false)
    }
  }, [])

  // Add new cookie
  const addCookie = useCallback(async (cookieData: CreateCookieRequest) => {
    setLoading(true)
    setError(null)
    
    try {
      const created = await createCookie(cookieData)
      setCookies(prev => [...prev, created])
      toast.success('Cookie added successfully!')
    } catch (err) {
      setError('Failed to add cookie')
      toast.error('Failed to add cookie')
    } finally {
      setLoading(false)
    }
  }, [])

  // Update cookie
  const updateCookie = useCallback(async (cookieData: UpdateCookieRequest) => {
    setLoading(true)
    setError(null)
    
    try {
      const updated = await updateCookieById(cookieData)
      setCookies(prev => prev.map(cookie => (cookie.id === updated.id ? updated : cookie)))
      toast.success('Cookie updated successfully!')
    } catch (err) {
      setError('Failed to update cookie')
      toast.error('Failed to update cookie')
    } finally {
      setLoading(false)
    }
  }, [])

  // Delete cookie
  const deleteCookie = useCallback(async (id: string) => {
    setLoading(true)
    setError(null)
    
    try {
      await deleteCookieById(id)
      setCookies(prev => prev.filter(cookie => cookie.id !== id))
      toast.success('Cookie deleted successfully!')
    } catch (err) {
      setError('Failed to delete cookie')
      toast.error('Failed to delete cookie')
    } finally {
      setLoading(false)
    }
  }, [])

  // Load cookies on mount
  useEffect(() => {
    fetchCookies()
  }, [fetchCookies])

  return {
    cookies,
    loading,
    error,
    addCookie,
    updateCookie,
    deleteCookie,
    refetch: fetchCookies,
  }
}
