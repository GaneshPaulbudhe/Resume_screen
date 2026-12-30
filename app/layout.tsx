import type { Metadata } from 'next'
import localFont from 'next/font/local'
import './globals.css'

// UI subset of the bundled Noto Sans Regular (SIL OFL, public/fonts/OFL.txt).
// Load the original mapping on demand for text outside the landing page alphabet.
const ui = localFont({ src: './noto-ui.woff2', variable: '--noto-ui', display: 'swap', adjustFontFallback: false })
const noto = localFont({ src: '../public/fonts/NotoSans-Regular.woff2', variable: '--noto-full', display: 'swap', preload: false })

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
      <body className={`${ui.variable} ${noto.variable}`} style={{ fontFamily: 'var(--noto-ui), var(--noto-full), sans-serif' }}><noscript><p style={{ padding: '1rem', textAlign: 'center' }}>Enable JavaScript to analyze documents and use the editing tools.</p></noscript>{children}</body>
    </html>
  )
}
