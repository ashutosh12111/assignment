import type { Metadata } from 'next'
import TestBuilderPage from '../../../../features/admin/TestBuilderPage'
import { ProtectedShell } from '../../../../shell/ProtectedShell'

export const metadata: Metadata = {
  title: 'Create Test',
  description: 'Create a timed assessment by selecting questions and assigning participants.',
  alternates: {
    canonical: '/admin/tests/new',
  },
  robots: {
    index: false,
    follow: false,
  },
}

export default function Page() {
  return (
    <ProtectedShell role="admin">
      <TestBuilderPage />
    </ProtectedShell>
  )
}
