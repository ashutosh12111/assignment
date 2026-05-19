import AddTaskIcon from '@mui/icons-material/AddTask'
import FileUploadIcon from '@mui/icons-material/FileUpload'
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import { PageHeader } from '../../shared/components/PageHeader'
import { formatDateTime } from '../../shared/format'
import { useDocumentMeta } from '../../shared/hooks/useDocumentMeta'
import {
  formatParticipantNames,
  getDashboardMetrics,
  getSubmissions,
  getTests,
} from '../../shared/storage'

export default function AdminDashboard() {
  const metrics = getDashboardMetrics()
  const tests = getTests()
  const submissions = getSubmissions()

  useDocumentMeta({
    title: 'Admin Dashboard | Assessly',
    description: 'Admin dashboard for tests, submissions, and pass ratios.',
  })

  return (
    <>
      <PageHeader
        eyebrow="Admin"
        title="Dashboard"
        action={
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
            <Button
              component={RouterLink}
              to="/admin/questions"
              variant="outlined"
              startIcon={<FileUploadIcon />}
            >
              Upload CSV
            </Button>
            <Button
              component={RouterLink}
              to="/admin/tests/new"
              variant="contained"
              startIcon={<AddTaskIcon />}
            >
              Create test
            </Button>
          </Stack>
        }
      />
      <Box
        component="section"
        aria-label="Assessment summary"
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: {
            xs: '1fr',
            md: 'repeat(4, minmax(0, 1fr))',
          },
          mb: 3,
        }}
      >
        <MetricCard label="Tests created" value={metrics.testsCreated} />
        <MetricCard label="Submissions" value={metrics.submissionCount} />
        <MetricCard label="Passed" value={metrics.passed} tone="success" />
        <MetricCard label="Failed" value={metrics.failed} tone="error" />
      </Box>
      <Card component="section" sx={{ mb: 3 }}>
        <CardContent>
          <Stack spacing={1.5}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1}
              sx={{ justifyContent: 'space-between' }}
            >
              <Typography variant="h2">Pass ratio</Typography>
              <Chip
                label={`${metrics.passRatio}% pass`}
                color={metrics.passRatio >= 60 ? 'success' : 'warning'}
              />
            </Stack>
            <LinearProgress
              variant="determinate"
              value={metrics.passRatio}
              aria-label={`Pass ratio ${metrics.passRatio} percent`}
              sx={{ height: 12, borderRadius: 1 }}
            />
          </Stack>
        </CardContent>
      </Card>
      <Card component="section">
        <CardContent sx={{ p: 0 }}>
          <Box sx={{ p: 3, pb: 1 }}>
            <Typography variant="h2">Tests</Typography>
          </Box>
          <Box sx={{ overflowX: 'auto' }}>
            <Table aria-label="Created tests">
              <TableHead>
                <TableRow>
                  <TableCell>Test</TableCell>
                  <TableCell>Questions</TableCell>
                  <TableCell>Assigned</TableCell>
                  <TableCell>Expires</TableCell>
                  <TableCell>Submissions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {tests.map((test) => {
                  const testSubmissions = submissions.filter(
                    (submission) => submission.testId === test.id,
                  )
                  return (
                    <TableRow key={test.id}>
                      <TableCell>
                        <Typography sx={{ fontWeight: 800 }}>
                          {test.title}
                        </Typography>
                        <Typography sx={{ color: 'text.secondary' }}>
                          Pass {test.passPercentage}%
                        </Typography>
                      </TableCell>
                      <TableCell>{test.questionIds.length}</TableCell>
                      <TableCell>
                        {formatParticipantNames(test.assignedParticipantIds)}
                      </TableCell>
                      <TableCell>{formatDateTime(test.expiresAt)}</TableCell>
                      <TableCell>{testSubmissions.length}</TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </Box>
        </CardContent>
      </Card>
    </>
  )
}

function MetricCard({
  label,
  value,
  tone,
}: {
  label: string
  value: number
  tone?: 'success' | 'error'
}) {
  return (
    <Card component="article">
      <CardContent>
        <Typography sx={{ color: 'text.secondary', fontWeight: 700 }}>
          {label}
        </Typography>
        <Typography
          variant="h2"
          sx={{
            color:
              tone === 'success'
                ? 'success.main'
                : tone === 'error'
                  ? 'error.main'
                  : 'text.primary',
            mt: 1,
          }}
        >
          {value}
        </Typography>
      </CardContent>
    </Card>
  )
}
