import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import "./globals.css"
import { AuthProvider } from "@/contexts/auth-context"

export const metadata: Metadata = {
  title: "Raja App",
  description: "my raja",
  generator: "Raja Khamari",
  openGraph: {
    title: "Raja App",
    description: "my raja",
    url: "https://your-app-url.com", // replace with your deployed app URL
    siteName: "Raja App",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Raja App",
    description: "my raja",
  },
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
}
        `}</style>
      </head>
      <body className="antialiased bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  )
}
