import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { X, Plus, Minus, ShoppingCart, User, Package } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatPrice } from '@/lib/utils'
import { CreateOrderRequest, CreateOrderItemRequest, PaymentMethod } from '@/types/order'
import { Cookie } from '@/types/cookie'
import { listCookies } from '@/services/cookieService'
import { createOrder } from '@/services/orderService'

interface CreateOrderModalProps {
  onClose: () => void
  onOrderCreated: () => void
}

interface OrderItem {
  cookie: Cookie
  quantity: number
  price: number
}

export function CreateOrderModal({ onClose, onOrderCreated }: CreateOrderModalProps) {
  const [cookies, setCookies] = useState<Cookie[]>([])
  const [orderItems, setOrderItems] = useState<OrderItem[]>([])
  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadCookies()
  }, [])

  const loadCookies = async () => {
    try {
      setLoading(true)
      const cookiesData = await listCookies()
      setCookies(cookiesData)
    } catch (error) {
      console.error('Failed to load cookies:', error)
    } finally {
      setLoading(false)
    }
  }

  const addOrderItem = (cookie: Cookie) => {
    const existingItem = orderItems.find(item => item.cookie.id === cookie.id)
    if (existingItem) {
      setOrderItems(items =>
        items.map(item =>
          item.cookie.id === cookie.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      )
    } else {
      setOrderItems(items => [
        ...items,
        {
          cookie,
          quantity: 1,
          price: cookie.price
        }
      ])
    }
  }

  const updateQuantity = (cookieId: string | number, quantity: number) => {
    if (quantity <= 0) {
      setOrderItems(items => items.filter(item => item.cookie.id !== cookieId))
    } else {
      setOrderItems(items =>
        items.map(item =>
          item.cookie.id === cookieId
            ? { ...item, quantity }
            : item
        )
      )
    }
  }

  const removeOrderItem = (cookieId: string | number) => {
    setOrderItems(items => items.filter(item => item.cookie.id !== cookieId))
  }

  const calculateTotal = () => {
    return orderItems.reduce((total, item) => total + (item.quantity * item.price), 0)
  }

  const handleSubmit = async () => {
    console.log('Form validation:', {
      customerName,
      customerEmail,
      orderItemsLength: orderItems.length,
      orderItems
    })

    if (!customerName || !customerEmail || orderItems.length === 0) {
      alert('Please fill in all required fields and add at least one item')
      return
    }

    try {
      setIsSubmitting(true)
      
      const orderRequest: CreateOrderRequest = {
        customerId: 'temp-customer', // In a real app, you'd create or find the customer first
        orderItems: orderItems.map(item => ({
          cookieId: item.cookie.id,
          quantity: item.quantity,
          price: item.price
        })),
        paymentMethod
      }

      console.log('Creating order with request:', orderRequest)

      const newOrder = await createOrder(orderRequest, {
        name: customerName,
        email: customerEmail,
        phone: customerPhone
      })
      console.log('Order created successfully:', newOrder)
      onOrderCreated()
    } catch (error) {
      console.error('Failed to create order:', error)
      alert('Failed to create order. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) {
    return (
      <Dialog open={true} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cookie-chocolate mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading cookies...</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-2xl font-bold">Create New Order</DialogTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Customer Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Customer Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="customerName">Customer Name *</Label>
                  <Input
                    id="customerName"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter customer name"
                  />
                </div>
                <div>
                  <Label htmlFor="customerEmail">Email *</Label>
                  <Input
                    id="customerEmail"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="Enter customer email"
                  />
                </div>
                <div>
                  <Label htmlFor="customerPhone">Phone</Label>
                  <Input
                    id="customerPhone"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Enter customer phone"
                  />
                </div>
                <div>
                  <Label htmlFor="paymentMethod">Payment Method</Label>
                  <Select value={paymentMethod} onValueChange={(value) => setPaymentMethod(value as PaymentMethod)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CASH">Cash</SelectItem>
                      <SelectItem value="CREDIT_CARD">Credit Card</SelectItem>
                      <SelectItem value="DEBIT_CARD">Debit Card</SelectItem>
                      <SelectItem value="PAYPAL">PayPal</SelectItem>
                      <SelectItem value="BANK_TRANSFER">Bank Transfer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Available Cookies */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Available Cookies
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {cookies.map((cookie) => (
                    <motion.div
                      key={cookie.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50"
                    >
                      <div className="flex-1">
                        <h4 className="font-medium">{cookie.name}</h4>
                        <p className="text-sm text-muted-foreground">{cookie.flavor}</p>
                        <p className="text-sm font-medium">{formatPrice(cookie.price)}</p>
                        <p className="text-xs text-muted-foreground">
                          Stock: {cookie.quantityAvailable}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => addOrderItem(cookie)}
                        disabled={cookie.quantityAvailable <= 0}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Order Items */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5" />
                  Order Items ({orderItems.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {orderItems.length === 0 ? (
                  <div className="text-center py-8">
                    <ShoppingCart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No items added yet</p>
                    <p className="text-sm text-muted-foreground">Add cookies from the left panel</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orderItems.map((item, index) => (
                      <motion.div
                        key={item.cookie.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.1 }}
                        className="flex items-center justify-between p-3 border rounded-lg"
                      >
                        <div className="flex-1">
                          <h4 className="font-medium">{item.cookie.name}</h4>
                          <p className="text-sm text-muted-foreground">{item.cookie.flavor}</p>
                          <p className="text-sm font-medium">{formatPrice(item.price)} each</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateQuantity(item.cookie.id, item.quantity - 1)}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="w-8 text-center">{item.quantity}</span>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateQuantity(item.cookie.id, item.quantity + 1)}
                            disabled={item.quantity >= item.cookie.quantityAvailable}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeOrderItem(item.cookie.id)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="text-right ml-4">
                          <p className="font-medium">{formatPrice(item.quantity * item.price)}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}

                {orderItems.length > 0 && (
                  <div className="mt-6 pt-4 border-t">
                    <div className="flex justify-between items-center text-lg font-semibold">
                      <span>Total:</span>
                      <span>{formatPrice(calculateTotal())}</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-4">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting || orderItems.length === 0 || !customerName || !customerEmail}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {isSubmitting ? 'Creating Order...' : 'Create Order'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
