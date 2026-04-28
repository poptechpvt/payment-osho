import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'OshoPlay - Unlock Your Journey',
  description: 'Premium audio teachings from Osho. Lifetime access to transformative meditations and talks.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  )
}
