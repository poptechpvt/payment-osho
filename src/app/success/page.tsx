'use client'

import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { Loader2 } from 'lucide-react'
import PaymentStatusIcon from '@/components/PaymentStatusIcon'
import BackgroundGlow from '@/components/BackgroundGlow'

const REDIRECT_DELAY = 3500

export default function SuccessPage() {
  useEffect(() => {
    const timer = setTimeout(() => {
      window.location.href = 'https://oshoplay.in/login?unlocked=true'
    }, REDIRECT_DELAY)

    return () => clearTimeout(timer)
  }, [])

  return (
    <BackgroundGlow variant="green">
      <div className="text-center px-4">
        <PaymentStatusIcon type="success" size="lg" />

        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-3xl md:text-4xl font-bold text-white mt-8 mb-4"
        >
          Payment Received
        </motion.h1>

        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-gray-300 text-lg mb-8"
        >
          Your lifetime access has been unlocked
        </motion.p>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex items-center justify-center gap-3 text-gray-400"
        >
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Redirecting to login...</span>
        </motion.div>
      </div>
    </BackgroundGlow>
  )
}
