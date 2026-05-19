import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import SendIcon from '@mui/icons-material/Send'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  FormControl,
  FormControlLabel,
  FormLabel,
  Radio,
  RadioGroup,
  Stack,
  Typography,
} from '@mui/material'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom'
import { formatDuration } from '../../shared/format'
import { useDocumentMeta } from '../../shared/hooks/useDocumentMeta'
import {
  getQuestionsForTest,
  getSubmissionForTest,
  getTestById,
  getTestStatus,
  optionLabel,
  submitTest,
} from '../../shared/storage'
import type { AnswerKey } from '../../shared/types'
import { useAuth } from '../auth/useAuth'

const answerKeys: AnswerKey[] = ['A', 'B', 'C', 'D']

function getInitialSeconds(test: ReturnType<typeof getTestById>) {
  if (!test) {
    return 0
  }

  const expiresInSeconds = Math.max(
    0,
    Math.floor((new Date(test.expiresAt).getTime() - Date.now()) / 1000),
  )
  return Math.min(test.timeLimitMinutes * 60, expiresInSeconds)
}

export default function TestTakingPage() {
  const { testId } = useParams()
  const { session } = useAuth()
  const navigate = useNavigate()
  const test = useMemo(() => (testId ? getTestById(testId) : undefined), [testId])
  const questions = useMemo(
    () => (test ? getQuestionsForTest(test) : []),
    [test],
  )
  const [startedAt] = useState(() => new Date().toISOString())
  const [remainingSeconds, setRemainingSeconds] = useState(() =>
    getInitialSeconds(test),
  )
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, AnswerKey>>({})
  const [isSubmitted, setIsSubmitted] = useState(false)
  const submittedRef = useRef(false)

  useDocumentMeta({
    title: `${test?.title ?? 'Test'} | Assessly`,
    description: 'Participant test-taking page with countdown and keyboard navigation.',
  })

  const question = questions[currentIndex]
  const status =
    test && session ? getTestStatus(test, session.userId) : ('Expired' as const)

  const finishTest = useCallback(() => {
    if (!test || !session || submittedRef.current) {
      return
    }

    submittedRef.current = true
    setIsSubmitted(true)
    const submission = submitTest({
      test,
      participantId: session.userId,
      answers,
      startedAt,
    })
    navigate(`/participant/results/${submission.id}`, { replace: true })
  }, [answers, navigate, session, startedAt, test])

  useEffect(() => {
    if (!test || status !== 'Pending') {
      return undefined
    }

    const interval = window.setInterval(() => {
      setRemainingSeconds((current) => Math.max(0, current - 1))
    }, 1000)

    return () => window.clearInterval(interval)
  }, [status, test])

  useEffect(() => {
    if (remainingSeconds === 0 && test && status === 'Pending') {
      finishTest()
    }
  }, [finishTest, remainingSeconds, status, test])

  if (!test || !session) {
    return (
      <Alert severity="error" role="alert">
        Test not found.
      </Alert>
    )
  }

  if (status === 'Attempted') {
    const submission = getSubmissionForTest(test.id, session.userId)
    return (
      <Stack spacing={2} role="alert">
        <Alert severity="info">This test has already been attempted.</Alert>
        {submission ? (
          <Button
            component={RouterLink}
            to={`/participant/results/${submission.id}`}
            variant="contained"
          >
            Open result
          </Button>
        ) : null}
      </Stack>
    )
  }

  if (status === 'Expired' || !question) {
    return (
      <Stack spacing={2} role="alert">
        <Alert severity="warning">This test is no longer available.</Alert>
        <Button component={RouterLink} to="/participant/tests" variant="contained">
          Back to tests
        </Button>
      </Stack>
    )
  }

  const selected = answers[question.id] ?? ''
  const answeredCount = Object.keys(answers).length

  const setAnswer = (answer: AnswerKey) => {
    setAnswers((current) => ({ ...current, [question.id]: answer }))
  }

  const moveQuestion = (direction: -1 | 1) => {
    setCurrentIndex((current) =>
      Math.min(questions.length - 1, Math.max(0, current + direction)),
    )
  }

  const handleOptionKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(event.key)) {
      return
    }

    event.preventDefault()
    const currentAnswer = answers[question.id] ?? 'A'
    const currentAnswerIndex = answerKeys.indexOf(currentAnswer)
    const offset = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : -1
    const nextAnswer =
      answerKeys[
        (currentAnswerIndex + offset + answerKeys.length) % answerKeys.length
      ]
    setAnswer(nextAnswer)
  }

  return (
    <Box
      component="section"
      aria-labelledby="test-title"
      sx={{
        display: 'grid',
        gap: 3,
        gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 320px' },
      }}
    >
      <Stack spacing={2}>
        <Stack
          component="header"
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          sx={{
            alignItems: { xs: 'stretch', md: 'center' },
            justifyContent: 'space-between',
          }}
        >
          <Box>
            <Typography id="test-title" variant="h1">
              {test.title}
            </Typography>
            <Typography sx={{ color: 'text.secondary', mt: 1 }}>
              Question {currentIndex + 1} of {questions.length}
            </Typography>
          </Box>
          <Chip
            component="div"
            color={remainingSeconds < 60 ? 'error' : 'primary'}
            label={`Time ${formatDuration(remainingSeconds)}`}
            aria-live="polite"
            role="status"
            sx={{ alignSelf: { xs: 'flex-start', md: 'center' }, fontSize: '1rem' }}
          />
        </Stack>
        <Card>
          <CardContent>
            <Stack spacing={3}>
              <Typography variant="h2">{question.question}</Typography>
              <FormControl component="fieldset">
                <FormLabel component="legend">Answer choices</FormLabel>
                <RadioGroup
                  value={selected}
                  onChange={(event) => setAnswer(event.target.value as AnswerKey)}
                  onKeyDown={handleOptionKeyDown}
                  aria-label={`Answers for question ${currentIndex + 1}`}
                >
                  {answerKeys.map((answer) => (
                    <FormControlLabel
                      key={answer}
                      value={answer}
                      control={<Radio />}
                      label={`${answer}. ${optionLabel(question, answer)}`}
                      sx={{
                        alignItems: 'flex-start',
                        border: '1px solid',
                        borderColor:
                          selected === answer ? 'primary.main' : 'divider',
                        borderRadius: 1,
                        m: 0,
                        mb: 1,
                        minHeight: 56,
                        p: 1.25,
                      }}
                    />
                  ))}
                </RadioGroup>
              </FormControl>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1}
                sx={{ justifyContent: 'space-between' }}
              >
                <Button
                  variant="outlined"
                  startIcon={<ArrowBackIcon />}
                  onClick={() => moveQuestion(-1)}
                  disabled={currentIndex === 0}
                >
                  Previous
                </Button>
                {currentIndex < questions.length - 1 ? (
                  <Button
                    variant="contained"
                    endIcon={<ArrowForwardIcon />}
                    onClick={() => moveQuestion(1)}
                  >
                    Next
                  </Button>
                ) : (
                  <Button
                    variant="contained"
                    color="success"
                    endIcon={<SendIcon />}
                    onClick={finishTest}
                  >
                    Submit
                  </Button>
                )}
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      </Stack>
      <Card component="aside" aria-label="Question navigator">
        <CardContent>
          <Stack spacing={2}>
            <Typography variant="h2">Progress</Typography>
            <Typography sx={{ color: 'text.secondary' }}>
              {answeredCount} of {questions.length} answered
            </Typography>
            <Box
              sx={{
                display: 'grid',
                gap: 1,
                gridTemplateColumns: 'repeat(5, minmax(44px, 1fr))',
              }}
            >
              {questions.map((item, index) => (
                <Button
                  key={item.id}
                  variant={index === currentIndex ? 'contained' : 'outlined'}
                  color={answers[item.id] ? 'primary' : 'inherit'}
                  onClick={() => setCurrentIndex(index)}
                  aria-label={`Go to question ${index + 1}`}
                  sx={{ minWidth: 44, aspectRatio: '1 / 1' }}
                >
                  {index + 1}
                </Button>
              ))}
            </Box>
            <Button
              variant="contained"
              color="success"
              endIcon={<SendIcon />}
              onClick={finishTest}
              disabled={isSubmitted}
            >
              Submit test
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  )
}
