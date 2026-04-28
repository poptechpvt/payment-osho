'use client'

interface BackgroundGlowProps {
  variant: 'amber' | 'green' | 'red'
  children: React.ReactNode
}

export default function BackgroundGlow({ variant, children }: BackgroundGlowProps) {
  const gradients = {
    amber: 'radial-gradient(ellipse at center, #2a2618 0%, #121212 50%)',
    green: 'radial-gradient(ellipse at center, #166534 0%, #121212 50%)',
    red: 'radial-gradient(ellipse at center, #7f1d1d 0%, #121212 50%)',
  }

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center"
      style={{ background: gradients[variant] }}
    >
      {children}
    </div>
  )
}
