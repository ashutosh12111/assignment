import type { Metadata } from 'next'
import TestListPage from '../../../features/participant/TestListPage'
import { ProtectedShell } from '../../../shell/ProtectedShell'

export const metadata: Metadata = {
  title: 'My Tests',
  description: 'Participant test listing with pending, attempted, and expired assessment states.',
  alternates: {
    canonical: '/participant/tests',
  },
  robots: {
    index: false,
    follow: false,
  },
}

export default function Page() {
  return (
    <ProtectedShell role="participant">
      <TestListPage />
    </ProtectedShell>
  )
}
