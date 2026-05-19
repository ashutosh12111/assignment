import { Box, Container, Skeleton, Stack } from '@mui/material'

export function RouteFallback() {
  return (
    <Container component="main" maxWidth="lg" sx={{ py: 4 }}>
      <Stack spacing={2} aria-label="Loading page">
        <Skeleton variant="text" width={180} height={28} />
        <Skeleton variant="text" width="55%" height={54} />
        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: {
              xs: '1fr',
              md: 'repeat(3, minmax(0, 1fr))',
            },
          }}
        >
          <Skeleton variant="rounded" height={140} />
          <Skeleton variant="rounded" height={140} />
          <Skeleton variant="rounded" height={140} />
        </Box>
        <Skeleton variant="rounded" height={320} />
      </Stack>
    </Container>
  )
}
