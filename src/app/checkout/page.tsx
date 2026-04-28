'use client'

import { useState, Suspense } from 'react'
import { load } from '@cashfreepayments/cashfree-js'
import { Loader2 } from 'lucide-react'
import CheckoutCard from '@/components/CheckoutCard'
import BackgroundGlow from '@/components/BackgroundGlow'

function CheckoutContent() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [phone, setPhone] = useState('')

  const handlePay = async () => {

    setLoading(true)
    setError(null)

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/cashfree-initiate`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
            'apikey': process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
          },
          body: JSON.stringify({ amount: 20, phone }),
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to initiate payment')
      }

      const cashfree = await load({
        mode: "sandbox", // Set to "production" in production
      })

      if (cashfree) {
        cashfree.checkout({
          paymentSessionId: data.paymentSessionId,
        })
      } else {
        throw new Error('Failed to load Cashfree SDK')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred. Please try again.')
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4">
      <CheckoutCard
        onPay={handlePay}
        loading={loading}
        error={error}
        phone={phone}
        onPhoneChange={setPhone}
      />
    </main>
  )
}

function CheckoutLoading() {
  return (
    <BackgroundGlow variant="amber">
      <div className="flex flex-col items-center justify-center">
        <Loader2 className="w-12 h-12 text-osh-gold animate-spin mb-4" />
        <p className="text-gray-400">Loading checkout...</p>
      </div>
    </BackgroundGlow>
  )
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<CheckoutLoading />}>
      <CheckoutContent />
    </Suspense>
  )
}
