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
import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { getParticipants } from '../../shared/storage'
import type { Role } from '../../shared/types'
import { useDocumentMeta } from '../../shared/hooks/useDocumentMeta'
import { useAuth } from './useAuth'

export default function LoginPage() {
  const { session, login, expiredAlert, clearExpiredAlert } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from
  const [role, setRole] = useState<Role>('admin')
  const participants = useMemo(() => getParticipants(), [])
  const [participantId, setParticipantId] = useState(participants[0]?.id ?? '')

  useDocumentMeta({
    title: 'Login | Assessly',
    description: 'Mock login for the online assessment platform.',
  })

  if (session) {
    return (
      <Navigate
        to={session.role === 'admin' ? '/admin' : '/participant/tests'}
        replace
      />
    )
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    clearExpiredAlert()
    login(role, role === 'participant' ? participantId : undefined)
    navigate(
      from ??
        (role === 'admin' ? '/admin' : '/participant/tests'),
      { replace: true },
    )
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'background.default',
        display: 'grid',
        alignItems: 'center',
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
                  Sign in with a demo role. The session token expires after 15
                  minutes.
                </Typography>
              </Stack>
              {expiredAlert ? (
                <Alert severity="warning" role="alert">
                  Your session expired. Sign in again to continue.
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
                      onChange={(event) => setRole(event.target.value as Role)}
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
                  {role === 'participant' ? (
                    <TextField
                      select
                      slotProps={{ select: { native: true } }}
                      label="Participant profile"
                      value={participantId}
                      onChange={(event) => setParticipantId(event.target.value)}
                    >
                      {participants.map((participant) => (
                        <option key={participant.id} value={participant.id}>
                          {participant.name}
                        </option>
                      ))}
                    </TextField>
                  ) : null}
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
