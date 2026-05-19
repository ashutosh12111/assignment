import type { Metadata } from 'next'
import TestTakingPage from '../../../../../features/participant/TestTakingPage'
import { ProtectedShell } from '../../../../../shell/ProtectedShell'

export const metadata: Metadata = {
  title: 'Take Assessment',
  description: 'Timed assessment screen with keyboard-friendly navigation and auto-submit.',
  alternates: {
    canonical: '/participant/tests/take',
  },
  robots: {
    index: false,
    follow: false,
  },
}

export default function Page() {
  return (
    <ProtectedShell role="participant">
      <TestTakingPage />
    </ProtectedShell>
  )
}
