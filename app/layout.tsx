import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import './globals.css'

export const metadata: Metadata = {
  title: 'clean near me',
  description: 'Created with v0',
  generator: 'v0.app',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <style>{`
html {
  font-family: ${GeistSans.style.fontFamily};
  --font-sans: ${GeistSans.variable};
  --font-mono: ${GeistMono.variable};
  background: linear-gradient(135deg, #f0fdf4 0%, #f0f9ff 100%);
  min-height: 100vh;
}
body {
  min-height: 100vh;
  background: none;
}
        `}</style>
      </head>
      <body className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 antialiased">
        <div className="font-sans text-gray-900">{children}</div>
      </body>
    </html>
  )
}
