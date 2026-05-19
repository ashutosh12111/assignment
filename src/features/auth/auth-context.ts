'use client'

import { createContext } from 'react'
import type { AuthSession, Role } from '../../shared/types'

export interface AuthContextValue {
  session: AuthSession | null
  isReady: boolean
  secondsUntilExpiry: number
  expiredAlert: boolean
  login: (role: Role, userId?: string) => void
  logout: (reason?: 'expired') => void
  clearExpiredAlert: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
