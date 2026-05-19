import AddTaskIcon from '@mui/icons-material/AddTask'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  FormControl,
  FormControlLabel,
  FormGroup,
  FormLabel,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material'
import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '../../shared/components/PageHeader'
import { toDateTimeLocalValue } from '../../shared/format'
import { useDocumentMeta } from '../../shared/hooks/useDocumentMeta'
import { createTest, getParticipants, getQuestions } from '../../shared/storage'

export default function TestBuilderPage() {
  const navigate = useNavigate()
  const questions = useMemo(() => getQuestions(), [])
  const participants = useMemo(() => getParticipants(), [])
  const [title, setTitle] = useState('Frontend Assessment')
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(15)
  const [passPercentage, setPassPercentage] = useState(60)
  const [expiresAt, setExpiresAt] = useState(() =>
    toDateTimeLocalValue(new Date(Date.now() + 1000 * 60 * 60 * 24)),
  )
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<string[]>(
    questions.slice(0, 5).map((question) => question.id),
  )
  const [assignedParticipantIds, setAssignedParticipantIds] = useState<string[]>(
    participants.slice(0, 1).map((participant) => participant.id),
  )
  const [error, setError] = useState('')

  useDocumentMeta({
    title: 'Create Test | Assessly',
    description: 'Admin test builder for selecting questions and participants.',
  })

  const categories = Array.from(
    new Set(questions.map((question) => question.category)),
  ).sort()
  const [categoryFilter, setCategoryFilter] = useState('All')
  const filteredQuestions =
    categoryFilter === 'All'
      ? questions
      : questions.filter((question) => question.category === categoryFilter)

  const toggleQuestion = (questionId: string) => {
    setSelectedQuestionIds((current) =>
      current.includes(questionId)
        ? current.filter((id) => id !== questionId)
        : [...current, questionId],
    )
  }

  const toggleParticipant = (participantId: string) => {
    setAssignedParticipantIds((current) =>
      current.includes(participantId)
        ? current.filter((id) => id !== participantId)
        : [...current, participantId],
    )
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (!title.trim()) {
      setError('Test title is required.')
      return
    }

    if (selectedQuestionIds.length === 0) {
      setError('Select at least one question.')
      return
    }

    if (assignedParticipantIds.length === 0) {
      setError('Assign the test to at least one participant.')
      return
    }

    if (timeLimitMinutes < 1 || timeLimitMinutes > 180) {
      setError('Time limit must be between 1 and 180 minutes.')
      return
    }

    if (new Date(expiresAt).getTime() <= Date.now()) {
      setError('Expiry must be in the future.')
      return
    }

    createTest({
      title,
      questionIds: selectedQuestionIds,
      timeLimitMinutes,
      assignedParticipantIds,
      passPercentage,
      expiresAt,
    })
    navigate('/admin')
  }

  return (
    <>
      <PageHeader eyebrow="Admin" title="Create test" />
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
          display: 'grid',
          gap: 3,
          gridTemplateColumns: { xs: '1fr', lg: '380px minmax(0, 1fr)' },
        }}
      >
        <Stack spacing={2} component="section" aria-label="Test settings">
          {error ? (
            <Alert severity="error" role="alert">
              {error}
            </Alert>
          ) : null}
          <Card>
            <CardContent>
              <Stack spacing={2.5}>
                <Typography variant="h2">Settings</Typography>
                <TextField
                  label="Test title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  required
                />
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <TextField
                    label="Time limit"
                    type="number"
                    value={timeLimitMinutes}
                    onChange={(event) =>
                      setTimeLimitMinutes(Number(event.target.value))
                    }
                    slotProps={{ htmlInput: { min: 1, max: 180 } }}
                    helperText="Minutes"
                    required
                  />
                  <TextField
                    label="Pass mark"
                    type="number"
                    value={passPercentage}
                    onChange={(event) =>
                      setPassPercentage(Number(event.target.value))
                    }
                    slotProps={{ htmlInput: { min: 1, max: 100 } }}
                    helperText="Percent"
                    required
                  />
                </Stack>
                <TextField
                  label="Expires at"
                  type="datetime-local"
                  value={expiresAt}
                  onChange={(event) => setExpiresAt(event.target.value)}
                  slotProps={{ inputLabel: { shrink: true } }}
                  required
                />
                <FormControl component="fieldset">
                  <FormLabel component="legend">Participants</FormLabel>
                  <FormGroup>
                    {participants.map((participant) => (
                      <FormControlLabel
                        key={participant.id}
                        control={
                          <Checkbox
                            checked={assignedParticipantIds.includes(
                              participant.id,
                            )}
                            onChange={() => toggleParticipant(participant.id)}
                          />
                        }
                        label={participant.name}
                      />
                    ))}
                  </FormGroup>
                </FormControl>
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  startIcon={<AddTaskIcon />}
                >
                  Create test
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Stack>
        <Card component="section" aria-label="Question selection">
          <CardContent sx={{ p: 0 }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              sx={{
                alignItems: { xs: 'stretch', sm: 'center' },
                justifyContent: 'space-between',
                p: 3,
                pb: 1,
              }}
            >
              <Stack spacing={1}>
                <Typography variant="h2">Questions</Typography>
                <Chip label={`${selectedQuestionIds.length} selected`} />
              </Stack>
              <TextField
                select
                label="Category"
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                sx={{ minWidth: 220 }}
              >
                <MenuItem value="All">All</MenuItem>
                {categories.map((category) => (
                  <MenuItem key={category} value={category}>
                    {category}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
            <Box sx={{ overflowX: 'auto' }}>
              <Table aria-label="Question pool">
                <TableHead>
                  <TableRow>
                    <TableCell padding="checkbox">Select</TableCell>
                    <TableCell>Question</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Difficulty</TableCell>
                    <TableCell>Correct</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredQuestions.map((question) => (
                    <TableRow key={question.id} hover>
                      <TableCell padding="checkbox">
                        <Checkbox
                          checked={selectedQuestionIds.includes(question.id)}
                          onChange={() => toggleQuestion(question.id)}
                          slotProps={{
                            input: {
                              'aria-label': `Select question ${question.id}`,
                            },
                          }}
                        />
                      </TableCell>
                      <TableCell>{question.question}</TableCell>
                      <TableCell>{question.category}</TableCell>
                      <TableCell>{question.difficulty}</TableCell>
                      <TableCell>{question.correct}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </>
  )
}
