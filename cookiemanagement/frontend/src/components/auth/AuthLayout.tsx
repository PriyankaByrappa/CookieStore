import React from 'react'
import { motion } from 'framer-motion'

interface AuthLayoutProps {
  children: React.ReactNode
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-neutral-100 to-neutral-200 dark:from-neutral-900 dark:via-neutral-950 dark:to-black relative overflow-hidden">
      {/* Background Cookie Decorations */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Floating Cookie Icons */}
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ 
              opacity: 0,
              scale: 0,
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight
            }}
            animate={{ 
              opacity: [0, 0.3, 0],
              scale: [0, 1, 0],
              y: [null, -100]
            }}
            transition={{
              duration: Math.random() * 3 + 2,
              repeat: Infinity,
              delay: Math.random() * 2,
              ease: "easeOut"
            }}
            className="absolute text-neutral-400/20 dark:text-neutral-600/20"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
          >
            {/* icon removed */}
          </motion.div>
        ))}
        
        {/* Sparkle Effects */}
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={`sparkle-${i}`}
            initial={{ 
              opacity: 0,
              scale: 0,
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight
            }}
            animate={{ 
              opacity: [0, 1, 0],
              scale: [0, 1, 0],
              rotate: [0, 180, 360]
            }}
            transition={{
              duration: Math.random() * 2 + 1,
              repeat: Infinity,
              delay: Math.random() * 3,
              ease: "easeInOut"
            }}
            className="absolute text-neutral-500/30 dark:text-neutral-400/20"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
          >
            {/* icon removed */}
          </motion.div>
        ))}
      </div>

      {/* Main Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            {/* Left Side - Branding */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="hidden lg:block text-center lg:text-left"
            >
              <div className="space-y-8">
                {/* Logo and Title */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="flex items-center justify-center lg:justify-start space-x-4"
                >
                  <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center shadow-2xl">
                    <span className="text-xl font-semibold text-foreground">CS</span>
                  </div>
                  <div>
                    <h1 className="text-4xl font-bold text-foreground">
                      Cookie Store
                    </h1>
                    <p className="text-lg text-muted-foreground font-medium">
                      Management System
                    </p>
                  </div>
                </motion.div>

                {/* Features List */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                  className="space-y-6"
                >
                  <h2 className="text-2xl font-semibold text-foreground">
                    Manage Your Cookie Business
                  </h2>
                  
                  <div className="space-y-4">
                    {[
                      ' 1.Track cookie inventory in real-time',
                      ' 2.Monitor sales and analytics',
                      ' 3.Manage customer orders',
                      ' 4.Beautiful, responsive interface',
                      ' 5.Secure authentication system',
                      ' 6.Works on all devices'
                    ].map((feature, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4, delay: 0.6 + index * 0.1 }}
                        className="flex items-center space-x-3 text-muted-foreground"
                      >
                        <span className="text-lg">{feature}</span>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>

                {/* Testimonial */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.8 }}
                  className="bg-muted/40 backdrop-blur-sm rounded-2xl p-6 border border-border"
                >
                  {/* <blockquote className="text-foreground/90 italic">
                    "This system has revolutionized how we manage our cookie business. 
                    The interface is intuitive and the analytics help us make better decisions."
                  </blockquote>
                  <cite className="block mt-4 text-muted-foreground font-medium">
                    — Sarah Johnson, Cookie Store Owner
                  </cite> */}
                </motion.div>
              </div>
            </motion.div>

            {/* Right Side - Auth Form */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="flex justify-center lg:justify-end"
            >
              {children}
            </motion.div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1 }}
        className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-center text-cookie-chocolate/60 text-sm"
      >
        {/* <p>© 2025 CookieStore Inc. | Made with ❤️ by Nova</p> */}
      </motion.div>
    </div>
  )
}
