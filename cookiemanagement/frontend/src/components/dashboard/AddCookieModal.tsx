import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent } from '@/components/ui/card'
import { useCookies } from '@/hooks/useCookies'
import { CreateCookieRequest, CookieFlavor } from '@/types/cookie'

const FLAVORS: CookieFlavor[] = [
  'Chocolate', 'Vanilla', 'Strawberry', 'Butter', 'Sugar',
  'Oatmeal', 'Peanut Butter', 'Snickerdoodle', 'Double Chocolate', 'Red Velvet'
]

const SAMPLE_IMAGES = [
  'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=400&h=300&fit=crop',
]

interface AddCookieModalProps {
  isOpen: boolean
  onClose: () => void
}

export function AddCookieModal({ isOpen, onClose }: AddCookieModalProps) {
  const { addCookie, loading } = useCookies()
  const [formData, setFormData] = useState<CreateCookieRequest>({
    name: '',
    flavor: 'Chocolate',
    price: 0,
    quantityAvailable: 0,
    imageUrl: '',
  })
  const [selectedImage, setSelectedImage] = useState<string>('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name || !formData.flavor || formData.price <= 0 || formData.quantityAvailable < 0) {
      return
    }

    const cookieData: CreateCookieRequest = {
      ...formData,
      imageUrl: selectedImage || formData.imageUrl || SAMPLE_IMAGES[0],
    }

    await addCookie(cookieData)
    
    // Reset form
    setFormData({
      name: '',
      flavor: 'Chocolate',
      price: 0,
      quantityAvailable: 0,
      imageUrl: '',
    })
    setSelectedImage('')
    onClose()
  }

  const handleInputChange = (field: keyof CreateCookieRequest, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-foreground">
            Add New Cookie
          </DialogTitle>
          <DialogDescription>
            Fill in the details to add a delicious new cookie to your inventory.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Cookie Image Selection */}
          <div className="space-y-3">
            <Label className="text-base font-medium">Cookie Image</Label>
            <div className="grid grid-cols-3 gap-3">
              {SAMPLE_IMAGES.map((imageUrl, index) => (
                <motion.div
                  key={index}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Card 
                    className={`cursor-pointer transition-all duration-200 ${
                      selectedImage === imageUrl 
                        ? 'ring-2 ring-cookie-chocolate shadow-lg' 
                        : 'hover:shadow-md'
                    }`}
                    onClick={() => setSelectedImage(imageUrl)}
                  >
                    <CardContent className="p-0">
                      <img
                        src={imageUrl}
                        alt={`Cookie ${index + 1}`}
                        className="w-full h-24 object-cover rounded-t-lg"
                      />
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
            
            <div className="text-sm text-muted-foreground">
              Or enter a custom image URL:
            </div>
            <Input
              placeholder="https://example.com/cookie-image.jpg"
              value={formData.imageUrl}
              onChange={(e) => handleInputChange('imageUrl', e.target.value)}
            />
          </div>

          {/* Cookie Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Cookie Name *</Label>
              <Input
                id="name"
                placeholder="e.g., Chocolate Chip Delight"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="flavor">Flavor *</Label>
              <Select value={formData.flavor} onValueChange={(value) => handleInputChange('flavor', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FLAVORS.map(flavor => (
                    <SelectItem key={flavor} value={flavor}>{flavor}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="price">Price ($) *</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                placeholder="2.99"
                value={formData.price || ''}
                onChange={(e) => handleInputChange('price', parseFloat(e.target.value) || 0)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity Available *</Label>
              <Input
                id="quantity"
                type="number"
                min="0"
                placeholder="25"
                value={formData.quantityAvailable || ''}
                onChange={(e) => handleInputChange('quantityAvailable', parseInt(e.target.value) || 0)}
                required
              />
            </div>
          </div>

          {/* Preview */}
          {(selectedImage || formData.imageUrl) && (
            <div className="space-y-2">
              <Label>Preview</Label>
              <Card className="p-4">
                <div className="flex items-center space-x-4">
                  <img
                    src={selectedImage || formData.imageUrl}
                    alt="Preview"
                    className="w-16 h-16 object-cover rounded-lg"
                  />
                  <div>
                    <h4 className="font-semibold">{formData.name || 'Cookie Name'}</h4>
                    <p className="text-sm text-muted-foreground">{formData.flavor}</p>
                    <p className="text-lg font-bold text-cookie-chocolate">
                      ${formData.price || '0.00'}
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={loading || !formData.name || formData.price <= 0}
              className="bg-foreground text-background hover:bg-foreground/90"
            >
              {loading ? 'Adding...' : 'Add Cookie'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
