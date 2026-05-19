import { sanitizePlainText } from './security/sanitize'
import { seedQuestions, seedTests, seedUsers } from './seed'
import type {
  AnswerKey,
  AssessmentTest,
  Question,
  Submission,
  TestStatus,
  User,
} from './types'

const QUESTIONS_KEY = 'oap.questions'
const TESTS_KEY = 'oap.tests'
const SUBMISSIONS_KEY = 'oap.submissions'

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') {
    return fallback
  }

  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeJson<T>(key: string, value: T) {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.setItem(key, JSON.stringify(value))
}

function createId(prefix: string) {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `${prefix}-${crypto.randomUUID()}`
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export function bootstrapStore() {
  if (typeof window === 'undefined') {
    return
  }

  if (!window.localStorage.getItem(QUESTIONS_KEY)) {
    writeJson(QUESTIONS_KEY, seedQuestions)
  }

  if (!window.localStorage.getItem(TESTS_KEY)) {
    writeJson(TESTS_KEY, seedTests)
  }

  if (!window.localStorage.getItem(SUBMISSIONS_KEY)) {
    writeJson(SUBMISSIONS_KEY, [])
  }
}

export function getUsers() {
  return seedUsers
}

export function getParticipants() {
  return seedUsers.filter((user) => user.role === 'participant')
}

export function getQuestions() {
  return readJson<Question[]>(QUESTIONS_KEY, seedQuestions)
}

export function saveQuestions(nextQuestions: Question[]) {
  writeJson(QUESTIONS_KEY, nextQuestions)
}

export function upsertQuestions(incomingQuestions: Question[]) {
  const existing = getQuestions()
  const byId = new Map(existing.map((question) => [question.id, question]))

  incomingQuestions.forEach((question) => {
    byId.set(question.id, question)
  })

  const merged = Array.from(byId.values()).sort((first, second) =>
    first.id.localeCompare(second.id),
  )
  saveQuestions(merged)
  return merged
}

export function getTests() {
  return readJson<AssessmentTest[]>(TESTS_KEY, seedTests)
}

export function saveTests(nextTests: AssessmentTest[]) {
  writeJson(TESTS_KEY, nextTests)
}

export function createTest(input: {
  title: string
  questionIds: string[]
  timeLimitMinutes: number
  assignedParticipantIds: string[]
  passPercentage: number
  expiresAt: string
}) {
  const newTest: AssessmentTest = {
    id: createId('test'),
    title: sanitizePlainText(input.title, 120),
    questionIds: input.questionIds,
    timeLimitMinutes: input.timeLimitMinutes,
    assignedParticipantIds: input.assignedParticipantIds,
    passPercentage: input.passPercentage,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(input.expiresAt).toISOString(),
  }

  saveTests([newTest, ...getTests()])
  return newTest
}

export function getSubmissions() {
  return readJson<Submission[]>(SUBMISSIONS_KEY, [])
}

export function saveSubmissions(nextSubmissions: Submission[]) {
  writeJson(SUBMISSIONS_KEY, nextSubmissions)
}

export function getSubmissionById(submissionId: string) {
  return getSubmissions().find((submission) => submission.id === submissionId)
}

export function getTestById(testId: string) {
  return getTests().find((test) => test.id === testId)
}

export function getQuestionById(questionId: string) {
  return getQuestions().find((question) => question.id === questionId)
}

export function getQuestionsForTest(test: AssessmentTest) {
  const byId = new Map(getQuestions().map((question) => [question.id, question]))
  return test.questionIds.flatMap((questionId) => {
    const question = byId.get(questionId)
    return question ? [question] : []
  })
}

export function getAssignedTests(participantId: string) {
  return getTests().filter((test) =>
    test.assignedParticipantIds.includes(participantId),
  )
}

export function getSubmissionForTest(testId: string, participantId: string) {
  return getSubmissions().find(
    (submission) =>
      submission.testId === testId && submission.participantId === participantId,
  )
}

export function getTestStatus(test: AssessmentTest, participantId: string) {
  const submission = getSubmissionForTest(test.id, participantId)
  if (submission) {
    return 'Attempted' satisfies TestStatus
  }

  if (new Date(test.expiresAt).getTime() <= Date.now()) {
    return 'Expired' satisfies TestStatus
  }

  return 'Pending' satisfies TestStatus
}

export function submitTest(input: {
  test: AssessmentTest
  participantId: string
  answers: Record<string, AnswerKey>
  startedAt: string
}) {
  const questions = getQuestionsForTest(input.test)
  const breakdown = questions.map((question) => {
    const selected = input.answers[question.id] ?? null
    return {
      questionId: question.id,
      selected,
      correct: question.correct,
      isCorrect: selected === question.correct,
    }
  })
  const score = breakdown.filter((item) => item.isCorrect).length
  const total = questions.length
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0
  const submittedAt = new Date()
  const startedAt = new Date(input.startedAt)
  const submission: Submission = {
    id: createId('submission'),
    testId: input.test.id,
    participantId: input.participantId,
    answers: input.answers,
    score,
    total,
    percentage,
    passed: percentage >= input.test.passPercentage,
    startedAt: startedAt.toISOString(),
    submittedAt: submittedAt.toISOString(),
    timeTakenSeconds: Math.max(
      0,
      Math.round((submittedAt.getTime() - startedAt.getTime()) / 1000),
    ),
    breakdown,
  }

  const withoutExisting = getSubmissions().filter(
    (item) =>
      item.testId !== input.test.id || item.participantId !== input.participantId,
  )
  saveSubmissions([submission, ...withoutExisting])
  return submission
}

export function getUserById(userId: string) {
  return seedUsers.find((user) => user.id === userId)
}

export function getUserName(userId: string) {
  return getUserById(userId)?.name ?? 'Unknown user'
}

export function getDashboardMetrics() {
  const tests = getTests()
  const submissions = getSubmissions()
  const passed = submissions.filter((submission) => submission.passed).length
  const failed = submissions.length - passed

  return {
    testsCreated: tests.length,
    submissionCount: submissions.length,
    passed,
    failed,
    passRatio:
      submissions.length > 0 ? Math.round((passed / submissions.length) * 100) : 0,
  }
}

export function optionLabel(question: Question, key: AnswerKey) {
  const optionMap: Record<AnswerKey, string> = {
    A: question.optionA,
    B: question.optionB,
    C: question.optionC,
    D: question.optionD,
  }

  return optionMap[key]
}

export function formatParticipantNames(ids: string[]) {
  const users = new Map(seedUsers.map((user: User) => [user.id, user.name]))
  return ids.map((id) => users.get(id) ?? id).join(', ')
}
