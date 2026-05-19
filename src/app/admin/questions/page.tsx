import type { Metadata } from 'next'
import QuestionImportPage from '../../../features/admin/QuestionImportPage'
import { ProtectedShell } from '../../../shell/ProtectedShell'

export const metadata: Metadata = {
  title: 'Upload Questions',
  description: 'Upload, preview, sanitize, and save assessment questions by CSV.',
  alternates: {
    canonical: '/admin/questions',
  },
  robots: {
    index: false,
    follow: false,
  },
}

export default function Page() {
  return (
    <ProtectedShell role="admin">
      <QuestionImportPage />
    </ProtectedShell>
  )
}
