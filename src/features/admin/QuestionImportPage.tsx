import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import CloudUploadIcon from '@mui/icons-material/CloudUpload'
import SaveIcon from '@mui/icons-material/Save'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import { useRef, useState } from 'react'
import type { CsvParseResult } from '../../shared/csv'
import { QUESTION_CSV_HEADERS } from '../../shared/csv'
import { PageHeader } from '../../shared/components/PageHeader'
import { useDocumentMeta } from '../../shared/hooks/useDocumentMeta'
import { getQuestions, upsertQuestions } from '../../shared/storage'
import type { Question } from '../../shared/types'

export default function QuestionImportPage() {
  const workerRef = useRef<Worker | null>(null)
  const [preview, setPreview] = useState<Question[]>([])
  const [errors, setErrors] = useState<string[]>([])
  const [isParsing, setIsParsing] = useState(false)
  const [savedCount, setSavedCount] = useState<number | null>(null)
  const [poolCount, setPoolCount] = useState(() => getQuestions().length)

  useDocumentMeta({
    title: 'Upload Questions | Assessly',
    description: 'Admin CSV upload with worker parsing and sanitized preview.',
  })

  const parseFile = async (file: File) => {
    setSavedCount(null)
    setPreview([])
    setErrors([])
    setIsParsing(true)

    const fileText = await file.text()
    workerRef.current?.terminate()
    workerRef.current = new Worker(
      new URL('../../workers/csvParser.worker.ts', import.meta.url),
      { type: 'module' },
    )

    workerRef.current.onmessage = (
      event: MessageEvent<CsvParseResult>,
    ) => {
      setPreview(event.data.questions)
      setErrors(event.data.errors)
      setIsParsing(false)
    }

    workerRef.current.onerror = () => {
      setErrors(['Unable to parse this CSV file.'])
      setIsParsing(false)
    }

    workerRef.current.postMessage({ fileText })
  }

  const handleSave = () => {
    const nextQuestions = upsertQuestions(preview)
    setPoolCount(nextQuestions.length)
    setSavedCount(preview.length)
  }

  return (
    <>
      <PageHeader
        eyebrow="Admin"
        title="Question upload"
        description="CSV rows are parsed in a Web Worker and sanitized before they enter the question pool."
      />
      <Box
        component="section"
        aria-label="CSV import"
        sx={{
          display: 'grid',
          gap: 3,
          gridTemplateColumns: { xs: '1fr', lg: '360px minmax(0, 1fr)' },
        }}
      >
        <Stack spacing={2}>
          <Card>
            <CardContent>
              <Stack spacing={2}>
                <Typography variant="h2">Import</Typography>
                <Button
                  component="label"
                  variant="contained"
                  startIcon={<CloudUploadIcon />}
                  aria-label="Upload CSV question file"
                >
                  Select CSV
                  <input
                    hidden
                    type="file"
                    accept=".csv,text/csv"
                    onChange={(event) => {
                      const file = event.target.files?.[0]
                      if (file) {
                        void parseFile(file)
                      }
                    }}
                  />
                </Button>
                <Button
                  href="/sample-questions.csv"
                  variant="outlined"
                  download
                  aria-label="Download sample question CSV"
                >
                  Sample CSV
                </Button>
                <Typography sx={{ color: 'text.secondary' }}>
                  Question pool: {poolCount}
                </Typography>
                <Typography
                  component="code"
                  sx={{
                    bgcolor: '#eef3f4',
                    borderRadius: 1,
                    color: 'text.primary',
                    display: 'block',
                    fontSize: '0.82rem',
                    p: 1.5,
                    whiteSpace: 'normal',
                  }}
                >
                  {QUESTION_CSV_HEADERS.join(', ')}
                </Typography>
              </Stack>
            </CardContent>
          </Card>
          {errors.length > 0 ? (
            <Alert severity="error" role="alert">
              <Typography sx={{ fontWeight: 800 }}>Invalid CSV</Typography>
              <Box component="ul" sx={{ m: 0, pl: 3 }}>
                {errors.slice(0, 6).map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </Box>
            </Alert>
          ) : null}
          {savedCount !== null ? (
            <Alert icon={<CheckCircleIcon />} severity="success" role="status">
              Saved {savedCount} sanitized questions.
            </Alert>
          ) : null}
        </Stack>
        <Card>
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
              <Stack spacing={0.5}>
                <Typography variant="h2">Preview</Typography>
                <Chip
                  label={isParsing ? 'Parsing in worker' : `${preview.length} rows`}
                  color={errors.length > 0 ? 'error' : 'primary'}
                  sx={{ width: 'fit-content' }}
                />
              </Stack>
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                onClick={handleSave}
                disabled={preview.length === 0 || errors.length > 0 || isParsing}
              >
                Save to pool
              </Button>
            </Stack>
            <Box sx={{ overflowX: 'auto' }}>
              <Table aria-label="CSV preview">
                <TableHead>
                  <TableRow>
                    <TableCell>ID</TableCell>
                    <TableCell>Question</TableCell>
                    <TableCell>Correct</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Difficulty</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {preview.map((question) => (
                    <TableRow key={question.id}>
                      <TableCell>{question.id}</TableCell>
                      <TableCell>{question.question}</TableCell>
                      <TableCell>{question.correct}</TableCell>
                      <TableCell>{question.category}</TableCell>
                      <TableCell>{question.difficulty}</TableCell>
                    </TableRow>
                  ))}
                  {preview.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5}>
                        <Typography sx={{ color: 'text.secondary', py: 4 }}>
                          {isParsing ? 'Parsing CSV...' : 'No preview rows yet.'}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : null}
                </TableBody>
              </Table>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </>
  )
}
