import type { Metadata } from 'next'
import { Analytics } from '@vercel/analytics/react' // 💡 경로 수정으로 에러 원천 차단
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
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  )
}