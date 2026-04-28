'use client'

import { motion } from 'framer-motion'
import { Check, X, Loader2 } from 'lucide-react'

interface PaymentStatusIconProps {
  type: 'success' | 'error' | 'loading'
  size?: 'md' | 'lg'
}

export default function PaymentStatusIcon({ type, size = 'md' }: PaymentStatusIconProps) {
  const dimensions = size === 'lg' ? 'w-24 h-24' : 'w-16 h-16'
  const iconSize = size === 'lg' ? 'w-12 h-12' : 'w-8 h-8'

  const configs = {
    success: {
      bg: 'bg-green-500',
      shadow: 'shadow-green-glow',
      icon: Check,
    },
    error: {
      bg: 'bg-red-500',
      shadow: 'shadow-red-glow',
      icon: X,
    },
    loading: {
      bg: 'bg-osh-gold',
      shadow: 'shadow-gold-glow',
      icon: Loader2,
    },
  }

  const config = configs[type]
  const Icon = config.icon

  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{
        delay: 0.2,
        type: 'spring',
        bounce: type === 'loading' ? 0 : 0.6,
        duration: 0.5,
      }}
      className={`${dimensions} ${config.bg} ${config.shadow} rounded-full flex items-center justify-center`}
    >
      <Icon className={`${iconSize} text-white ${type === 'loading' ? 'animate-spin' : ''}`} />
    </motion.div>
  )
}
