import type { Metadata } from 'next'
import LoginPage from '../../features/auth/LoginPage'

export const metadata: Metadata = {
  title: 'Login',
  description: 'Sign in to Assessly with an admin or participant demo account.',
  alternates: {
    canonical: '/login',
  },
}

export default function Page() {
  return <LoginPage />
}
