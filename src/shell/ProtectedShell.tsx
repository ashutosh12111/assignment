import type { ReactNode } from 'react'
import { RequireRole } from '../features/auth/RequireRole'
import type { Role } from '../shared/types'
import { AppShell } from './AppShell'

export function ProtectedShell({
  role,
  children,
}: {
  role: Role
  children: ReactNode
}) {
  return (
    <AppShell>
      <RequireRole role={role}>{children}</RequireRole>
    </AppShell>
  )
}
