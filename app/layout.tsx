import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

export const metadata: Metadata = {
  title: 'TATA AIG Health Insurance Application',
  description: 'Complete your health insurance application with TATA AIG using voice commands and AI assistance',
  generator: 'v0.app',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-teal-50">
          {/* TATA AIG Header */}
          <header className="bg-white shadow-sm border-b border-blue-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-16">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-teal-600 rounded-lg flex items-center justify-center">
                      <span className="text-white font-bold text-lg">TA</span>
                    </div>
                    <div>
                      <h1 className="text-xl font-bold text-gray-900">TATA AIG</h1>
                      <p className="text-xs text-gray-600">WITH YOU ALWAYS</p>
                    </div>
                  </div>
                </div>
                <nav className="hidden md:flex space-x-8">
                  <a href="#" className="text-gray-700 hover:text-blue-600 font-medium">Personal</a>
                  <a href="#" className="text-gray-700 hover:text-blue-600 font-medium">Business</a>
                  <a href="#" className="text-gray-700 hover:text-blue-600 font-medium">Claims</a>
                  <a href="#" className="text-gray-700 hover:text-blue-600 font-medium">Support</a>
                </nav>
                <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium transition-colors">
                  My Policy
                </button>
              </div>
            </div>
          </header>
          
          <main className="flex-1">
            {children}
          </main>
        </div>
        <Analytics />
      </body>
    </html>
  )
}
