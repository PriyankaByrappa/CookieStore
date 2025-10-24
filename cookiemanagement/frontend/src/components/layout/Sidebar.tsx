import React from 'react'
import { motion } from 'framer-motion'
import { 
  LayoutDashboard, 
  Cookie, 
  ShoppingCart, 
  BarChart3, 
  Settings,
  Home
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface SidebarProps {
  activeTab: string
  onTabChange: (tab: string) => void
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'inventory', label: 'Cookie Inventory', icon: Cookie },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
]

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  return (
    <motion.aside
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 md:pt-16"
    >
      <div className="flex flex-col flex-grow pt-5 overflow-y-auto bg-background border-r">
        <div className="flex flex-col flex-grow px-4 space-y-2">
          {menuItems.map((item, index) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <Button
                  variant={isActive ? "default" : "ghost"}
                  className={cn(
                    "w-full justify-start text-left font-medium transition-all duration-200",
                    isActive 
                      ? "bg-gradient-to-r from-cookie-vanilla to-cookie-chocolate text-white shadow-lg" 
                      : "hover:bg-cookie-cream hover:text-foreground"
                  )}
                  onClick={() => onTabChange(item.id)}
                >
                  <Icon className="mr-3 h-5 w-5" />
                  {item.label}
                </Button>
              </motion.div>
            )
          })}
        </div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="p-4 border-t"
        >
          <div className="text-xs text-muted-foreground text-center">
            {/* © 2025 CookieStore Inc. */}
            {/* <br /> */}
            {/* Made with ❤️ by Nova */}
          </div>
        </motion.div>
      </div>
    </motion.aside>
  )
}
