import { createTheme } from '@mui/material/styles'

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#126e72',
      dark: '#0a4f52',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#8a5a00',
      dark: '#633f00',
      contrastText: '#ffffff',
    },
    success: {
      main: '#1c7c38',
      contrastText: '#ffffff',
    },
    error: {
      main: '#b3261e',
      contrastText: '#ffffff',
    },
    warning: {
      main: '#9a6500',
      contrastText: '#111111',
    },
    background: {
      default: '#f7f8fa',
      paper: '#ffffff',
    },
    text: {
      primary: '#172023',
      secondary: '#4b5960',
    },
    divider: '#d9e0e4',
  },
  shape: {
    borderRadius: 8,
  },
  typography: {
    fontFamily:
      'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h1: {
      fontSize: '2.25rem',
      fontWeight: 750,
      lineHeight: 1.15,
      letterSpacing: 0,
    },
    h2: {
      fontSize: '1.75rem',
      fontWeight: 730,
      lineHeight: 1.2,
      letterSpacing: 0,
    },
    h3: {
      fontSize: '1.3rem',
      fontWeight: 700,
      lineHeight: 1.3,
      letterSpacing: 0,
    },
    button: {
      fontWeight: 700,
      textTransform: 'none',
      letterSpacing: 0,
    },
  },
  components: {
    MuiButtonBase: {
      defaultProps: {
        disableRipple: false,
      },
      styleOverrides: {
        root: {
          '&.Mui-focusVisible': {
            outline: '3px solid #f2b705',
            outlineOffset: 3,
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          border: '1px solid #d9e0e4',
          boxShadow: '0 12px 32px rgba(23, 32, 35, 0.08)',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 700,
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: 'outlined',
      },
    },
  },
})
