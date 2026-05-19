export type Role = 'admin' | 'participant'

export type AnswerKey = 'A' | 'B' | 'C' | 'D'

export type Difficulty = 'Easy' | 'Medium' | 'Hard'

export type TestStatus = 'Pending' | 'Attempted' | 'Expired'

export interface User {
  id: string
  name: string
  email: string
  role: Role
}

export interface Question {
  id: string
  question: string
  optionA: string
  optionB: string
  optionC: string
  optionD: string
  correct: AnswerKey
  category: string
  difficulty: Difficulty
}

export interface AssessmentTest {
  id: string
  title: string
  questionIds: string[]
  timeLimitMinutes: number
  assignedParticipantIds: string[]
  passPercentage: number
  createdAt: string
  expiresAt: string
}

export interface SubmissionBreakdown {
  questionId: string
  selected: AnswerKey | null
  correct: AnswerKey
  isCorrect: boolean
}

export interface Submission {
  id: string
  testId: string
  participantId: string
  answers: Record<string, AnswerKey>
  score: number
  total: number
  percentage: number
  passed: boolean
  startedAt: string
  submittedAt: string
  timeTakenSeconds: number
  breakdown: SubmissionBreakdown[]
}

export interface AuthSession {
  token: string
  role: Role
  userId: string
  name: string
  expiresAt: number
}
