import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { Providers } from './providers'
import './globals.css'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: 'Assessly',
  title: {
    default: 'Assessly | Online Assessment Platform',
    template: '%s | Assessly',
  },
  description:
    'A two-role online assessment platform for admins to create tests and participants to attempt assessments.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Assessly',
    description:
      'Create online tests, attempt assessments, and review detailed results.',
    siteName: 'Assessly',
    type: 'website',
    url: '/',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
