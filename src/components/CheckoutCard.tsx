'use client'

import { motion } from 'framer-motion'
import { CheckCircle2, Shield, RefreshCw } from 'lucide-react'
import GoldButton from './GoldButton'

interface CheckoutCardProps {
  onPay: () => void
  loading: boolean
  error?: string | null
  phone?: string | null
}

const features = [
  'Lifetime access to all Osho teachings',
  'New content added monthly',
  'Offline listening available',
  'Cancel anytime, no questions asked',
]

const oshoQuote = '"The moment you accept the responsibility of both failure and success, you end the fear."'

export default function CheckoutCard({ onPay, loading, error, phone }: CheckoutCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="w-full max-w-md mx-auto"
    >
      <div className="bg-osh-card border border-osh-gold/30 rounded-3xl shadow-2xl p-8 md:p-10">
        {/* Badge */}
        <div className="flex justify-center mb-6">
          <span className="border border-osh-gold/30 rounded-full px-4 py-1 text-osh-gold text-sm font-medium">
            Special Offer
          </span>
        </div>

        {/* Phone number display */}
        {phone && (
          <div className="text-center mb-6">
            <p className="text-gray-500 text-sm">Purchasing for</p>
            <p className="text-osh-gold font-medium">{phone}</p>
          </div>
        )}

        {/* Price display */}
        <div className="text-center mb-8">
          <p className="text-gray-500 line-through text-2xl mb-1">₹999</p>
          <p className="text-7xl font-bold text-white">₹20</p>
          <p className="text-osh-gold text-sm mt-2">One-time payment, lifetime access</p>
        </div>

        {/* Features */}
        <ul className="space-y-3 mb-8">
          {features.map((feature, idx) => (
            <motion.li
              key={feature}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + idx * 0.1 }}
              className="flex items-center gap-3 text-gray-300"
            >
              <CheckCircle2 className="w-5 h-5 text-osh-gold flex-shrink-0" />
              <span>{feature}</span>
            </motion.li>
          ))}
        </ul>

        {/* CTA Button */}
        <div className="mb-6">
          <GoldButton onClick={onPay} loading={loading}>
            {loading ? 'Processing...' : 'Buy Access Now'}
          </GoldButton>
        </div>

        {/* Error message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400 text-sm text-center"
          >
            {error}
          </motion.div>
        )}

        {/* Trust badges */}
        <div className="flex items-center justify-center gap-6 text-gray-500 text-sm">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            <span>Secure Payment</span>
          </div>
          <div className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4" />
            <span>30-Day Guarantee</span>
          </div>
        </div>
      </div>

      {/* Osho Quote */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="text-center text-gray-500 text-sm font-serif italic mt-8 px-4"
      >
        {oshoQuote}
      </motion.p>
      <p className="text-center text-gray-600 text-xs mt-2">— Osho</p>
    </motion.div>
  )
}
