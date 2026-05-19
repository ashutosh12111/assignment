'use client'

import LockIcon from '@mui/icons-material/Lock'
import SchoolIcon from '@mui/icons-material/School'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  FormControl,
  FormControlLabel,
  FormLabel,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { getParticipants } from '../../shared/storage'
import type { Role } from '../../shared/types'
import { useAuth } from './useAuth'

const adminCredentials = {
  email: 'admin@example.com',
  password: 'admin123',
}

const participantPassword = 'participant123'

export default function LoginPage() {
  const { session, login, expiredAlert, clearExpiredAlert } = useAuth()
  const router = useRouter()
  const participants = useMemo(() => getParticipants(), [])
  const [role, setRole] = useState<Role>('admin')
  const [participantId, setParticipantId] = useState(participants[0]?.id ?? '')
  const [adminEmail, setAdminEmail] = useState(adminCredentials.email)
  const [adminPassword, setAdminPassword] = useState(adminCredentials.password)
  const [participantEmail, setParticipantEmail] = useState(
    participants[0]?.email ?? '',
  )
  const [participantAccessCode, setParticipantAccessCode] =
    useState(participantPassword)
  const [error, setError] = useState('')

  useEffect(() => {
    if (session) {
      router.replace(session.role === 'admin' ? '/admin' : '/participant/tests')
    }
  }, [router, session])

  if (session) {
    return null
  }

  const selectedParticipant = participants.find(
    (participant) => participant.id === participantId,
  )

  const handleRoleChange = (nextRole: Role) => {
    setRole(nextRole)
    setError('')
    clearExpiredAlert()
  }

  const handleParticipantChange = (nextParticipantId: string) => {
    const participant = participants.find((item) => item.id === nextParticipantId)
    setParticipantId(nextParticipantId)
    setParticipantEmail(participant?.email ?? '')
  }

  const nextPath = (nextRole: Role) => {
    if (typeof window === 'undefined') {
      return null
    }

    const requestedPath = new URLSearchParams(window.location.search).get('next')
    if (!requestedPath) {
      return null
    }

    if (nextRole === 'admin' && requestedPath.startsWith('/admin')) {
      return requestedPath
    }

    if (nextRole === 'participant' && requestedPath.startsWith('/participant')) {
      return requestedPath
    }

    return null
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    clearExpiredAlert()
    setError('')

    if (role === 'admin') {
      const isValidAdmin =
        adminEmail.trim().toLowerCase() === adminCredentials.email &&
        adminPassword === adminCredentials.password

      if (!isValidAdmin) {
        setError('Admin email or password is incorrect.')
        return
      }

      login('admin')
      router.replace(nextPath('admin') ?? '/admin')
      return
    }

    const isValidParticipant =
      participantEmail.trim().toLowerCase() ===
        selectedParticipant?.email.toLowerCase() &&
      participantAccessCode === participantPassword

    if (!isValidParticipant) {
      setError('Participant email or access code is incorrect.')
      return
    }

    login('participant', participantId)
    router.replace(nextPath('participant') ?? '/participant/tests')
  }

  return (
    <Box
      sx={{
        alignItems: 'center',
        bgcolor: 'background.default',
        display: 'grid',
        minHeight: '100vh',
        py: 4,
      }}
    >
      <Container component="main" maxWidth="sm">
        <Card component="section" sx={{ borderRadius: 2 }}>
          <CardContent sx={{ p: { xs: 3, md: 4 } }}>
            <Stack spacing={3}>
              <Stack spacing={1}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <SchoolIcon color="primary" aria-hidden="true" />
                  <Typography variant="h1">Assessly</Typography>
                </Stack>
                <Typography sx={{ color: 'text.secondary' }}>
                  Choose a role, enter the matching demo credentials, and start
                  the assessment flow.
                </Typography>
              </Stack>
              {expiredAlert ? (
                <Alert severity="warning" role="alert">
                  Your session expired. Sign in again to continue.
                </Alert>
              ) : null}
              {error ? (
                <Alert severity="error" role="alert">
                  {error}
                </Alert>
              ) : null}
              <Box component="form" onSubmit={handleSubmit}>
                <Stack spacing={3}>
                  <FormControl>
                    <FormLabel id="role-choice-label">Role</FormLabel>
                    <RadioGroup
                      row
                      aria-labelledby="role-choice-label"
                      value={role}
                      onChange={(event) =>
                        handleRoleChange(event.target.value as Role)
                      }
                    >
                      <FormControlLabel
                        value="admin"
                        control={<Radio />}
                        label="Admin"
                      />
                      <FormControlLabel
                        value="participant"
                        control={<Radio />}
                        label="Participant"
                      />
                    </RadioGroup>
                  </FormControl>
                  {role === 'admin' ? (
                    <Stack spacing={2} component="section" aria-label="Admin login">
                      <TextField
                        label="Admin email"
                        type="email"
                        value={adminEmail}
                        onChange={(event) => setAdminEmail(event.target.value)}
                        required
                      />
                      <TextField
                        label="Admin password"
                        type="password"
                        value={adminPassword}
                        onChange={(event) => setAdminPassword(event.target.value)}
                        required
                      />
                      <Typography sx={{ color: 'text.secondary' }}>
                        Demo: admin@example.com / admin123
                      </Typography>
                    </Stack>
                  ) : (
                    <Stack
                      spacing={2}
                      component="section"
                      aria-label="Participant login"
                    >
                      <TextField
                        select
                        slotProps={{ select: { native: true } }}
                        label="Participant profile"
                        value={participantId}
                        onChange={(event) =>
                          handleParticipantChange(event.target.value)
                        }
                      >
                        {participants.map((participant) => (
                          <option key={participant.id} value={participant.id}>
                            {participant.name}
                          </option>
                        ))}
                      </TextField>
                      <TextField
                        label="Participant email"
                        type="email"
                        value={participantEmail}
                        onChange={(event) =>
                          setParticipantEmail(event.target.value)
                        }
                        required
                      />
                      <TextField
                        label="Access code"
                        type="password"
                        value={participantAccessCode}
                        onChange={(event) =>
                          setParticipantAccessCode(event.target.value)
                        }
                        required
                      />
                      <Typography sx={{ color: 'text.secondary' }}>
                        Demo access code: participant123
                      </Typography>
                    </Stack>
                  )}
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    startIcon={<LockIcon />}
                    aria-label={`Sign in as ${role}`}
                  >
                    Sign in
                  </Button>
                </Stack>
              </Box>
            </Stack>
          </CardContent>
        </Card>
      </Container>
    </Box>
  )
}
