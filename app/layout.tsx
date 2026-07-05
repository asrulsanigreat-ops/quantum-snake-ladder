import type { Metadata } from 'next'
import { Inter, Orbitron } from 'next/font/google'
import './globals.css'
import Navbar from './components/Navbar'
import { I18nProvider } from './i18n/I18nContext'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const orbitron = Orbitron({ subsets: ['latin'], variable: '--font-orbitron' })

export const metadata: Metadata = {
  title: 'Quantum Snake & Ladder',
  description: 'A cosmic science learning game',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${orbitron.variable} font-sans bg-black min-h-screen flex flex-col`}>
        <I18nProvider>
          <Navbar />
          <main className="flex-1 w-full max-w-7xl mx-auto">
            {children}
          </main>
        </I18nProvider>
      </body>
    </html>
  )
}
