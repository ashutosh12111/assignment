import type { Metadata } from 'next'
import AdminDashboard from '../../features/admin/AdminDashboard'
import { ProtectedShell } from '../../shell/ProtectedShell'

export const metadata: Metadata = {
  title: 'Admin Dashboard',
  description: 'Admin dashboard showing tests, submissions, and pass ratios.',
  alternates: {
    canonical: '/admin',
  },
  robots: {
    index: false,
    follow: false,
  },
}

export default function Page() {
  return (
    <ProtectedShell role="admin">
      <AdminDashboard />
    </ProtectedShell>
  )
}
