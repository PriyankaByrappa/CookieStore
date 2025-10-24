import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Trash2, Edit, Eye, ShoppingCart, Plus, Minus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Cookie } from '@/types/cookie'
import { formatPrice } from '@/lib/utils'
import { useCart } from '@/hooks/useCart'

interface CookieCardProps {
  cookie: Cookie
  onDelete: (id: string) => void
  viewMode: 'grid' | 'list'
}

export function CookieCard({ cookie, onDelete, viewMode }: CookieCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [imageError, setImageError] = useState(false)
  const { addToCart, removeFromCart, getItemQuantity, isInCart } = useCart()

  const handleDelete = () => {
    onDelete(cookie.id)
  }

  const handleAddToCart = () => {
    addToCart(cookie, 1)
  }

  const handleRemoveFromCart = () => {
    removeFromCart(cookie.id)
  }

  const handleUpdateQuantity = (quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cookie.id)
    } else {
      // For now, just add/remove single items
      if (quantity > getItemQuantity(cookie.id)) {
        addToCart(cookie, quantity - getItemQuantity(cookie.id))
      } else {
        removeFromCart(cookie.id)
        if (quantity > 0) {
          addToCart(cookie, quantity)
        }
      }
    }
  }

  const itemQuantity = getItemQuantity(cookie.id)
  const inCart = isInCart(cookie.id)

  if (viewMode === 'list') {
    return (
      <motion.div
        whileHover={{ scale: 1.02 }}
        transition={{ duration: 0.2 }}
        onHoverStart={() => setIsHovered(true)}
        onHoverEnd={() => setIsHovered(false)}
      >
        <Card className="overflow-hidden hover:shadow-lg transition-all duration-300">
          <div className="flex">
            <div className="w-32 h-32 flex-shrink-0">
              {!imageError ? (
                <img
                  src={cookie.imageUrl}
                  alt={cookie.name}
                  className="w-full h-full object-cover"
                  onError={() => setImageError(true)}
                />
              ) : (
                <div className="w-full h-full bg-muted flex items-center justify-center">
                  <span className="text-xl font-semibold text-foreground">IMG</span>
                </div>
              )}
            </div>
            
            <div className="flex-1 p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{cookie.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="secondary" className="bg-cookie-cream text-foreground">
                      {cookie.flavor}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {cookie.quantityAvailable} in stock
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-cookie-chocolate mt-2">
                    {formatPrice(cookie.price)}
                  </p>
                </div>
                
                <div className="flex gap-2">
                  {inCart ? (
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleUpdateQuantity(itemQuantity - 1)}
                        disabled={itemQuantity <= 1}
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-8 text-center font-medium">{itemQuantity}</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleUpdateQuantity(itemQuantity + 1)}
                        disabled={itemQuantity >= cookie.quantityAvailable}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={handleRemoveFromCart}
                      >
                        Remove
                      </Button>
                    </div>
                  ) : (
                    <Button
                      variant="default"
                      size="sm"
                      onClick={handleAddToCart}
                      disabled={cookie.quantityAvailable <= 0}
                    >
                      <ShoppingCart className="mr-2 h-4 w-4" />
                      Add to Cart
                    </Button>
                  )}
                  <Button variant="ghost" size="icon">
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={handleDelete}
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>
    )
  }

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      transition={{ duration: 0.2 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 cookie-card-hover">
        <div className="relative">
          <div className="aspect-square overflow-hidden">
            {!imageError ? (
              <img
                src={cookie.imageUrl}
                alt={cookie.name}
                className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="w-full h-full bg-muted flex items-center justify-center">
                <span className="text-xl font-semibold text-foreground">IMG</span>
              </div>
            )}
          </div>
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: isHovered ? 1 : 0 }}
            transition={{ duration: 0.2 }}
            className="absolute top-2 right-2 flex gap-1"
          >
            <Button variant="ghost" size="icon" className="h-8 w-8 bg-white/90 hover:bg-white">
              <Eye className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 bg-white/90 hover:bg-white">
              <Edit className="h-4 w-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={handleDelete}
              className="h-8 w-8 bg-white/90 hover:bg-white text-destructive hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </motion.div>
        </div>
        
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="font-semibold text-lg line-clamp-1">{cookie.name}</h3>
              <Badge variant="secondary" className="mt-1">
                {cookie.flavor}
              </Badge>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="pt-0">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {formatPrice(cookie.price)}
                </p>
                <p className="text-sm text-muted-foreground">
                  {cookie.quantityAvailable} in stock
                </p>
              </div>
            </div>
            
            {inCart ? (
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleUpdateQuantity(itemQuantity - 1)}
                  disabled={itemQuantity <= 1}
                  className="flex-1"
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-8 text-center font-medium">{itemQuantity}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleUpdateQuantity(itemQuantity + 1)}
                  disabled={itemQuantity >= cookie.quantityAvailable}
                  className="flex-1"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <Button
                variant="default"
                className="w-full"
                onClick={handleAddToCart}
                disabled={cookie.quantityAvailable <= 0}
              >
                <ShoppingCart className="mr-2 h-4 w-4" />
                Add to Cart
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
