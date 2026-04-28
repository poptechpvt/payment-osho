'use client'

import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { Loader2 } from 'lucide-react'
import PaymentStatusIcon from '@/components/PaymentStatusIcon'
import BackgroundGlow from '@/components/BackgroundGlow'
import GoldButton from '@/components/GoldButton'

const REDIRECT_DELAY = 4000

export default function ErrorPage() {
  useEffect(() => {
    const timer = setTimeout(() => {
      window.location.href = 'https://oshoplay.in'
    }, REDIRECT_DELAY)

    return () => clearTimeout(timer)
  }, [])

  const handleReturnNow = () => {
    window.location.href = 'https://oshoplay.in'
  }

  return (
    <BackgroundGlow variant="red">
      <div className="text-center px-4">
        <PaymentStatusIcon type="error" size="lg" />

        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-3xl md:text-4xl font-bold text-white mt-8 mb-4"
        >
          Payment Failed
        </motion.h1>

        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-gray-300 text-lg mb-8"
        >
          We couldn&apos;t process your payment. Please try again.
        </motion.p>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mb-4"
        >
          <GoldButton onClick={handleReturnNow} className="w-auto px-8">
            Return to OshoPlay
          </GoldButton>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="flex items-center justify-center gap-3 text-gray-400"
        >
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Redirecting in {REDIRECT_DELAY / 1000}s...</span>
        </motion.div>
      </div>
    </BackgroundGlow>
  )
}
