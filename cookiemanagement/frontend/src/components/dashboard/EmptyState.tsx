import React from 'react'
import { motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

interface EmptyStateProps {
  onAddCookie?: () => void
}

export function EmptyState({ onAddCookie }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center justify-center py-16"
    >
      <Card className="p-8 max-w-md w-full text-center">
        <CardContent className="space-y-6">
          <motion.div
            animate={{ opacity: [0.9, 1, 0.9], scale: [0.98, 1, 0.98] }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
            className="mx-auto w-24 h-24 rounded-full flex items-center justify-center bg-muted"
          >
            <span className="text-base font-semibold text-foreground">No Data</span>
          </motion.div>
          
          <div className="space-y-2">
            <h3 className="text-2xl font-bold text-foreground">
              No cookies available yet
            </h3>
            <p className="text-muted-foreground">
              Start building your delicious cookie collection by adding your first cookie to the inventory.
            </p>
          </div>
          
          {onAddCookie && (
            <Button
              onClick={onAddCookie}
              className="bg-foreground text-background hover:bg-foreground/90 shadow-lg"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Your First Cookie
            </Button>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}
