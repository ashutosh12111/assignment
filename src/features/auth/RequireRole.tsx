import { Alert, Button, Stack, Typography } from '@mui/material'
import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import type { Role } from '../../shared/types'
import { useAuth } from './useAuth'

interface RequireRoleProps {
  role: Role
  children: ReactNode
}

export function RequireRole({ role, children }: RequireRoleProps) {
  const { session, logout, secondsUntilExpiry } = useAuth()
  const location = useLocation()

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (secondsUntilExpiry <= 0) {
    return <ExpiredRedirect from={location.pathname} />
  }

  if (session.role !== role) {
    return (
      <Stack spacing={2} role="alert" sx={{ maxWidth: 620 }}>
        <Alert severity="error">
          This signed-in role cannot open the requested workspace.
        </Alert>
        <Typography variant="h1">Access restricted</Typography>
        <Button variant="contained" onClick={() => logout()}>
          Sign in with another role
        </Button>
      </Stack>
    )
  }

  return children
}

function ExpiredRedirect({ from }: { from: string }) {
  const { logout } = useAuth()

  useEffect(() => {
    logout('expired')
  }, [logout])

  return <Navigate to="/login" replace state={{ from }} />
}
