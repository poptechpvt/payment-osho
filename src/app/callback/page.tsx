'use client'

import { Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import BackgroundGlow from '@/components/BackgroundGlow'

const MAX_RETRIES = 5
const RETRY_INTERVAL = 3000

function CallbackContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [attempt, setAttempt] = useState(0)

  const orderId = searchParams.get('orderId') || searchParams.get('merchantOrderId')

  useEffect(() => {
    if (!orderId) {
      router.replace('/error')
      return
    }

    const verifyPayment = async (currentAttempt: number) => {
      setAttempt(currentAttempt)

      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/cashfree-verify`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
            'apikey': process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
          },
          body: JSON.stringify({ orderId }),
        })

        const data = await response.json()

        if (data.status === 'COMPLETED') {
          router.replace('/success')
        } else if (data.status === 'FAILED' || data.status === 'CANCELLED') {
          router.replace('/error')
        } else if (currentAttempt < MAX_RETRIES) {
          setTimeout(() => verifyPayment(currentAttempt + 1), RETRY_INTERVAL)
        } else {
          router.replace('/error')
        }
      } catch {
        if (currentAttempt < MAX_RETRIES) {
          setTimeout(() => verifyPayment(currentAttempt + 1), RETRY_INTERVAL)
        } else {
          router.replace('/error')
        }
      }
    }

    verifyPayment(1)
  }, [orderId, router])

  return (
    <BackgroundGlow variant="amber">
      <div className="text-center">
        <Loader2 className="w-12 h-12 text-osh-gold animate-spin mx-auto mb-6" />
        <h1 className="text-2xl font-semibold text-white mb-2">Verifying Payment</h1>
        <p className="text-gray-400">
          Attempt {attempt} of {MAX_RETRIES}...
        </p>
      </div>
    </BackgroundGlow>
  )
}

function LoadingFallback() {
  return (
    <BackgroundGlow variant="amber">
      <div className="text-center">
        <Loader2 className="w-12 h-12 text-osh-gold animate-spin mx-auto mb-6" />
        <h1 className="text-2xl font-semibold text-white mb-2">Loading...</h1>
      </div>
    </BackgroundGlow>
  )
}

export default function CallbackPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <CallbackContent />
    </Suspense>
  )
}
