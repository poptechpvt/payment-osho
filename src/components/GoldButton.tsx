'use client'

import { motion } from 'framer-motion'
import { Loader2 } from 'lucide-react'

interface GoldButtonProps {
  onClick: () => void
  loading?: boolean
  disabled?: boolean
  children: React.ReactNode
  className?: string
}

export default function GoldButton({
  onClick,
  loading = false,
  disabled = false,
  children,
  className = '',
}: GoldButtonProps) {
  return (
    <motion.button
      onClick={onClick}
      disabled={disabled || loading}
      whileHover={{ scale: disabled || loading ? 1 : 1.02 }}
      whileTap={{ scale: disabled || loading ? 1 : 0.98 }}
      className={`
        w-full py-4 px-8 rounded-full
        bg-osh-gold-gradient text-osh-dark font-semibold text-lg
        shadow-gold-glow hover:shadow-gold-glow-lg
        transition-shadow duration-300
        flex items-center justify-center gap-3
        disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
        ${className}
      `}
    >
      {loading && <Loader2 className="w-5 h-5 animate-spin" />}
      {children}
    </motion.button>
  )
}
