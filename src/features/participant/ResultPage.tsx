import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import DoneIcon from '@mui/icons-material/Done'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { PageHeader } from '../../shared/components/PageHeader'
import { formatDuration } from '../../shared/format'
import { useDocumentMeta } from '../../shared/hooks/useDocumentMeta'
import {
  getQuestionById,
  getSubmissionById,
  getTestById,
  getUserName,
  optionLabel,
} from '../../shared/storage'

export default function ResultPage() {
  const { submissionId } = useParams()
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)
  const submission = useMemo(
    () => (submissionId ? getSubmissionById(submissionId) : undefined),
    [submissionId],
  )
  const test = submission ? getTestById(submission.testId) : undefined
  const participantName = submission ? getUserName(submission.participantId) : ''
  const resultTitle = test ? `${test.title} Result` : 'Assessment Result'
  const resultDescription = submission
    ? `${participantName} scored ${submission.score}/${submission.total} (${submission.percentage}%).`
    : 'Assessment result summary.'

  useDocumentMeta({
    title: `${resultTitle} | Assessly`,
    description: resultDescription,
    og: {
      title: resultTitle,
      description: resultDescription,
      type: 'article',
      url: window.location.href,
    },
  })

  useEffect(() => {
    const timeout = window.setTimeout(() => setLoading(false), 450)
    return () => window.clearTimeout(timeout)
  }, [])

  if (loading) {
    return <ResultSkeleton />
  }

  if (!submission || !test) {
    return (
      <Alert severity="error" role="alert">
        Result not found.
      </Alert>
    )
  }

  const shareUrl = `${window.location.origin}/share/results/${submission.id}`

  const copyShareLink = async () => {
    await navigator.clipboard.writeText(shareUrl)
    setCopied(true)
  }

  return (
    <>
      <PageHeader
        eyebrow="Result"
        title={test.title}
        action={
          <Button
            variant="outlined"
            startIcon={copied ? <DoneIcon /> : <ContentCopyIcon />}
            onClick={() => void copyShareLink()}
          >
            {copied ? 'Copied' : 'Share'}
          </Button>
        }
      />
      <Box
        component="section"
        aria-label="Result summary"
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
        <SummaryCard label="Participant" value={participantName} />
        <SummaryCard
          label="Score"
          value={`${submission.score}/${submission.total}`}
        />
        <SummaryCard
          label="Percentage"
          value={`${submission.percentage}%`}
          tone={submission.passed ? 'success' : 'error'}
        />
        <SummaryCard
          label="Time taken"
          value={formatDuration(submission.timeTakenSeconds)}
        />
      </Box>
      <Card component="section">
        <CardContent sx={{ p: 0 }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1}
            sx={{ justifyContent: 'space-between', p: 3, pb: 1 }}
          >
            <Typography variant="h2">Breakdown</Typography>
            <Chip
              label={submission.passed ? 'Passed' : 'Failed'}
              color={submission.passed ? 'success' : 'error'}
            />
          </Stack>
          <Box sx={{ overflowX: 'auto' }}>
            <Table aria-label="Per question result">
              <TableHead>
                <TableRow>
                  <TableCell>Question</TableCell>
                  <TableCell>Your answer</TableCell>
                  <TableCell>Correct answer</TableCell>
                  <TableCell>Outcome</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {submission.breakdown.map((item) => {
                  const question = getQuestionById(item.questionId)
                  const selectedLabel =
                    question && item.selected
                      ? `${item.selected}. ${optionLabel(question, item.selected)}`
                      : 'Not answered'
                  const correctLabel = question
                    ? `${item.correct}. ${optionLabel(question, item.correct)}`
                    : item.correct

                  return (
                    <TableRow key={item.questionId}>
                      <TableCell>{question?.question ?? item.questionId}</TableCell>
                      <TableCell>{selectedLabel}</TableCell>
                      <TableCell>{correctLabel}</TableCell>
                      <TableCell>
                        <Chip
                          label={item.isCorrect ? 'Correct' : 'Incorrect'}
                          color={item.isCorrect ? 'success' : 'error'}
                          variant="outlined"
                        />
                      </TableCell>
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

function SummaryCard({
  label,
  value,
  tone,
}: {
  label: string
  value: string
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
            overflowWrap: 'anywhere',
          }}
        >
          {value}
        </Typography>
      </CardContent>
    </Card>
  )
}

function ResultSkeleton() {
  return (
    <Stack spacing={2} aria-label="Loading result">
      <Skeleton variant="text" height={60} width="45%" />
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', md: 'repeat(4, minmax(0, 1fr))' },
        }}
      >
        {[0, 1, 2, 3].map((item) => (
          <Skeleton key={item} variant="rounded" height={132} />
        ))}
      </Box>
      <Skeleton variant="rounded" height={420} />
    </Stack>
  )
}
