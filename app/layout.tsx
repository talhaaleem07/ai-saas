import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Toaster } from 'react-hot-toast'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'AI SaaS',
  description: 'Generate AI content instantly',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
return (
  <html lang="en" suppressHydrationWarning>
    <body className={`${inter.className} overflow-hidden`}>
      {children}
      <Toaster position="top-right" />
    </body>
  </html>
)
}