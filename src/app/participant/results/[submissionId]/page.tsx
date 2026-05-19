import type { Metadata } from 'next'
import ResultPage from '../../../../features/participant/ResultPage'
import { ProtectedShell } from '../../../../shell/ProtectedShell'

export const metadata: Metadata = {
  title: 'Assessment Result',
  description: 'Assessment score, time taken, and per-question breakdown.',
  alternates: {
    canonical: '/participant/results',
  },
  openGraph: {
    title: 'Assessment Result',
    description: 'View the assessment score and question breakdown in Assessly.',
    type: 'article',
  },
  robots: {
    index: false,
    follow: false,
  },
}

export default function Page() {
  return (
    <ProtectedShell role="participant">
      <ResultPage />
    </ProtectedShell>
  )
}
