'use client'

import { motion } from 'framer-motion'
import { CheckCircle2, Shield, RefreshCw, Phone } from 'lucide-react'
import GoldButton from './GoldButton'

interface CheckoutCardProps {
  onPay: () => void
  loading: boolean
  error?: string | null
  phone: string
  onPhoneChange: (val: string) => void
}

const features = [
  'Lifetime access to all Osho teachings',
  'New content added monthly',
  'Offline listening available',
  'Cancel anytime, no questions asked',
]

const oshoQuote = '"The moment you accept the responsibility of both failure and success, you end the fear."'

export default function CheckoutCard({ onPay, loading, error, phone, onPhoneChange }: CheckoutCardProps) {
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

        {/* Phone number input */}
        <div className="mb-6 relative">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Mobile Number
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Phone className="h-5 w-5 text-gray-500" />
            </div>
            <input
              type="tel"
              value={phone}
              onChange={(e) => onPhoneChange(e.target.value.replace(/\D/g, ''))}
              placeholder="10-digit number"
              maxLength={10}
              className="block w-full pl-10 pr-3 py-3 border border-osh-gold/30 rounded-xl bg-black/20 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-osh-gold focus:border-transparent transition-all"
            />
          </div>
        </div>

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
          <GoldButton onClick={onPay} loading={loading} disabled={phone.length !== 10}>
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
