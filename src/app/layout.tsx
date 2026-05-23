import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'K-Beauty Cosmetics',
  description: 'Premium K-Beauty Product Page',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  )
}