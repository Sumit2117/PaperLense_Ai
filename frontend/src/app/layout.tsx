import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'PaperLens AI — Research Papers Made Simple',
  description:
    'Transform complex research papers into beginner-friendly visual explanations powered by AI. Understand any paper in minutes.',
  keywords: ['research paper', 'AI', 'paper summary', 'academic', 'machine learning', 'visualization'],
  openGraph: {
    title: 'PaperLens AI',
    description: 'Transform complex research papers into visual, beginner-friendly explanations.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-sans antialiased`}>{children}</body>
    </html>
  )
}
