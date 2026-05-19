'use client'

import AddTaskIcon from '@mui/icons-material/AddTask'
import DashboardIcon from '@mui/icons-material/Dashboard'
import FactCheckIcon from '@mui/icons-material/FactCheck'
import FileUploadIcon from '@mui/icons-material/FileUpload'
import LogoutIcon from '@mui/icons-material/Logout'
import MenuBookIcon from '@mui/icons-material/MenuBook'
import {
  AppBar,
  Box,
  Button,
  Container,
  IconButton,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import { useAuth } from '../features/auth/useAuth'

const adminLinks = [
  { to: '/admin', label: 'Dashboard', icon: <DashboardIcon /> },
  { to: '/admin/questions', label: 'Questions', icon: <FileUploadIcon /> },
  { to: '/admin/tests/new', label: 'New Test', icon: <AddTaskIcon /> },
]

const participantLinks = [
  { to: '/participant/tests', label: 'Tests', icon: <FactCheckIcon /> },
]

export function AppShell({ children }: { children: ReactNode }) {
  const { session, logout, secondsUntilExpiry } = useAuth()
  const pathname = usePathname()
  const links = session?.role === 'admin' ? adminLinks : participantLinks
  const minutesLeft = Math.max(0, Math.ceil(secondsUntilExpiry / 60))

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar
        position="sticky"
        color="inherit"
        elevation={0}
        component="nav"
        sx={{ borderBottom: '1px solid', borderColor: 'divider' }}
      >
        <Container maxWidth="xl">
          <Toolbar disableGutters sx={{ gap: 2, minHeight: 72 }}>
            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: 'center', mr: 1 }}
            >
              <MenuBookIcon color="primary" aria-hidden="true" />
              <Typography
                component={Link}
                href={session?.role === 'admin' ? '/admin' : '/participant/tests'}
                sx={{
                  color: 'text.primary',
                  fontWeight: 850,
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                }}
              >
                Assessly
              </Typography>
            </Stack>
            <Stack
              direction="row"
              spacing={1}
              component="ul"
              sx={{
                listStyle: 'none',
                m: 0,
                p: 0,
                flex: 1,
                overflowX: 'auto',
              }}
            >
              {links.map((link) => (
                <Box component="li" key={link.to}>
                  <Button
                    component={Link}
                    href={link.to}
                    startIcon={link.icon}
                    aria-label={link.label}
                    sx={{
                      color: 'text.secondary',
                      minWidth: 'max-content',
                      ...(pathname === link.to
                        ? {
                            bgcolor: 'primary.main',
                            color: 'primary.contrastText',
                          }
                        : {}),
                      '&[aria-current="page"]': {
                        bgcolor: 'primary.main',
                        color: 'primary.contrastText',
                      },
                    }}
                    aria-current={pathname === link.to ? 'page' : undefined}
                  >
                    {link.label}
                  </Button>
                </Box>
              ))}
            </Stack>
            {session ? (
              <Stack
                direction="row"
                spacing={1.25}
                sx={{ alignItems: 'center', display: { xs: 'none', sm: 'flex' } }}
              >
                <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem' }}>
                  {session.name}
                </Typography>
                <Typography
                  aria-label={`Session expires in ${minutesLeft} minutes`}
                  sx={{ color: 'text.secondary', fontSize: '0.9rem' }}
                >
                  {minutesLeft}m
                </Typography>
                <Tooltip title="Sign out">
                  <IconButton aria-label="Sign out" onClick={() => logout()}>
                    <LogoutIcon />
                  </IconButton>
                </Tooltip>
              </Stack>
            ) : null}
          </Toolbar>
        </Container>
      </AppBar>
      <Container component="main" maxWidth="xl" sx={{ py: { xs: 3, md: 4 } }}>
        {children}
      </Container>
    </Box>
  )
}
