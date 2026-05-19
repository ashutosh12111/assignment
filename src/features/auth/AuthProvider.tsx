import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { bootstrapStore, getParticipants, getUsers } from '../../shared/storage'
import type { AuthSession, Role } from '../../shared/types'
import { AuthContext } from './auth-context'

const SESSION_KEY = 'oap.auth.session'
const SESSION_TTL_MS = 15 * 60 * 1000

function readSession() {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY)
    if (!raw) {
      return null
    }

    const session = JSON.parse(raw) as AuthSession
    return session.expiresAt > Date.now() ? session : null
  } catch {
    return null
  }
}

function createToken() {
  if ('randomUUID' in crypto) {
    return crypto.randomUUID()
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() => readSession())
  const [expiredAlert, setExpiredAlert] = useState(false)
  const [secondsUntilExpiry, setSecondsUntilExpiry] = useState(() =>
    Math.max(0, Math.ceil(((readSession()?.expiresAt ?? Date.now()) - Date.now()) / 1000)),
  )

  useEffect(() => {
    bootstrapStore()
  }, [])

  const logout = useCallback((reason?: 'expired') => {
    window.localStorage.removeItem(SESSION_KEY)
    setSession(null)
    setSecondsUntilExpiry(0)
    if (reason === 'expired') {
      setExpiredAlert(true)
    }
  }, [])

  useEffect(() => {
    if (!session) {
      return undefined
    }

    const interval = window.setInterval(() => {
      const nextSeconds = Math.max(
        0,
        Math.ceil((session.expiresAt - Date.now()) / 1000),
      )
      setSecondsUntilExpiry(nextSeconds)
      if (nextSeconds <= 0) {
        logout('expired')
      }
    }, 1000)

    return () => window.clearInterval(interval)
  }, [logout, session])

  const login = useCallback((role: Role, userId?: string) => {
    const users = getUsers()
    const fallbackUser =
      role === 'participant' ? getParticipants()[0] : users.find((user) => user.role === role)
    const user = users.find((item) => item.id === userId) ?? fallbackUser

    if (!user) {
      return
    }

    const nextSession: AuthSession = {
      token: createToken(),
      role: user.role,
      userId: user.id,
      name: user.name,
      expiresAt: Date.now() + SESSION_TTL_MS,
    }
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession))
    setExpiredAlert(false)
    setSecondsUntilExpiry(Math.ceil(SESSION_TTL_MS / 1000))
    setSession(nextSession)
  }, [])

  const value = useMemo(
    () => ({
      session,
      secondsUntilExpiry,
      expiredAlert,
      login,
      logout,
      clearExpiredAlert: () => setExpiredAlert(false),
    }),
    [expiredAlert, login, logout, secondsUntilExpiry, session],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
