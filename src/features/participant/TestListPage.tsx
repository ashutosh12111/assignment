import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import VisibilityIcon from '@mui/icons-material/Visibility'
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material'
import { useEffect, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { PageHeader } from '../../shared/components/PageHeader'
import { formatDateTime } from '../../shared/format'
import { useDocumentMeta } from '../../shared/hooks/useDocumentMeta'
import {
  getAssignedTests,
  getSubmissionForTest,
  getTestStatus,
} from '../../shared/storage'
import type { TestStatus } from '../../shared/types'
import { useAuth } from '../auth/useAuth'

export default function TestListPage() {
  const { session } = useAuth()
  const [loading, setLoading] = useState(true)

  useDocumentMeta({
    title: 'My Tests | Assessly',
    description: 'Participant test listing with pending, attempted, and expired statuses.',
  })

  useEffect(() => {
    const timeout = window.setTimeout(() => setLoading(false), 450)
    return () => window.clearTimeout(timeout)
  }, [])

  if (!session) {
    return null
  }

  const tests = getAssignedTests(session.userId)

  return (
    <>
      <PageHeader eyebrow="Participant" title="My tests" />
      {loading ? (
        <ListingSkeleton />
      ) : (
        <Box
          component="section"
          aria-label="Assigned tests"
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: {
              xs: '1fr',
              lg: 'repeat(2, minmax(0, 1fr))',
            },
          }}
        >
          {tests.map((test) => {
            const status = getTestStatus(test, session.userId)
            const submission = getSubmissionForTest(test.id, session.userId)
            return (
              <Card component="article" key={test.id}>
                <CardContent>
                  <Stack spacing={2}>
                    <Stack
                      direction="row"
                      spacing={2}
                      sx={{
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Stack spacing={0.75}>
                        <Typography variant="h2">{test.title}</Typography>
                        <Typography sx={{ color: 'text.secondary' }}>
                          {test.questionIds.length} questions -{' '}
                          {test.timeLimitMinutes} minutes
                        </Typography>
                      </Stack>
                      <StatusChip status={status} />
                    </Stack>
                    <Typography sx={{ color: 'text.secondary' }}>
                      Expires {formatDateTime(test.expiresAt)}
                    </Typography>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                      {status === 'Pending' ? (
                        <Button
                          component={RouterLink}
                          to={`/participant/tests/${test.id}/take`}
                          variant="contained"
                          startIcon={<PlayArrowIcon />}
                        >
                          Start
                        </Button>
                      ) : null}
                      {status === 'Attempted' && submission ? (
                        <Button
                          component={RouterLink}
                          to={`/participant/results/${submission.id}`}
                          variant="outlined"
                          startIcon={<VisibilityIcon />}
                        >
                          Result
                        </Button>
                      ) : null}
                      {status === 'Expired' ? (
                        <Button disabled startIcon={<AssignmentTurnedInIcon />}>
                          Closed
                        </Button>
                      ) : null}
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            )
          })}
        </Box>
      )}
    </>
  )
}

function StatusChip({ status }: { status: TestStatus }) {
  const color =
    status === 'Attempted' ? 'success' : status === 'Expired' ? 'error' : 'primary'

  return <Chip label={status} color={color} />
}

function ListingSkeleton() {
  return (
    <Box
      sx={{
        display: 'grid',
        gap: 2,
        gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, minmax(0, 1fr))' },
      }}
      aria-label="Loading assigned tests"
    >
      {[0, 1, 2, 3].map((item) => (
        <Skeleton key={item} variant="rounded" height={190} />
      ))}
    </Box>
  )
}
