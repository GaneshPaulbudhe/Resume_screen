import type { Metadata } from 'next'
import localFont from 'next/font/local'
import './globals.css'

const noto = localFont({ src: '../public/fonts/NotoSans-Regular.woff2', display: 'swap' })

export const metadata: Metadata = {
  title: 'CareerLens - Resume Analysis',
  description: 'Explainable skill coverage, reviewer feedback, and clean resume export',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={noto.className}><noscript><p style={{ padding: '1rem', textAlign: 'center' }}>Enable JavaScript to analyze documents and use the editing tools.</p></noscript>{children}</body>
    </html>
  )
}
