import { Box, Stack, Typography } from '@mui/material'
import type { ReactNode } from 'react'

interface PageHeaderProps {
  eyebrow?: string
  title: string
  description?: string
  action?: ReactNode
}

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: PageHeaderProps) {
  return (
    <Box component="header" sx={{ mb: 3 }}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        sx={{
          alignItems: { xs: 'stretch', md: 'flex-start' },
          justifyContent: 'space-between',
        }}
      >
        <Box>
          {eyebrow ? (
            <Typography
              component="p"
              sx={{
                color: 'primary.dark',
                fontSize: '0.82rem',
                fontWeight: 800,
                mb: 0.5,
                textTransform: 'uppercase',
              }}
            >
              {eyebrow}
            </Typography>
          ) : null}
          <Typography variant="h1">{title}</Typography>
          {description ? (
            <Typography sx={{ color: 'text.secondary', maxWidth: 720, mt: 1 }}>
              {description}
            </Typography>
          ) : null}
        </Box>
        {action}
      </Stack>
    </Box>
  )
}
