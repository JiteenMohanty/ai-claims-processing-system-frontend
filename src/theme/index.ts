import { createTheme, type ThemeOptions } from '@mui/material/styles';

const themeOptions: ThemeOptions = {
  palette: {
    mode: 'light',
    primary: {
      main: '#0F4C81',
      light: '#3A72A8',
      dark: '#093560',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#0EA5A4',
      light: '#3DBCBB',
      dark: '#0A7978',
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#F5F7FA',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#1A2332',
      secondary: '#5A6778',
    },
    divider: '#E2E8F0',
    error: { main: '#D32F2F' },
    warning: { main: '#ED6C02' },
    info: { main: '#0288D1' },
    success: { main: '#2E7D32' },
  },

  typography: {
    fontFamily: '"Inter", "Helvetica Neue", "Arial", sans-serif',
    h1: { fontSize: '2rem', fontWeight: 700, lineHeight: 1.2 },
    h2: { fontSize: '1.75rem', fontWeight: 700, lineHeight: 1.2 },
    h3: { fontSize: '1.5rem', fontWeight: 600, lineHeight: 1.3 },
    h4: { fontSize: '1.25rem', fontWeight: 600, lineHeight: 1.3 },
    h5: { fontSize: '1.125rem', fontWeight: 600, lineHeight: 1.4 },
    h6: { fontSize: '1rem', fontWeight: 600, lineHeight: 1.4 },
    body1: { fontSize: '0.9375rem', lineHeight: 1.6 },
    body2: { fontSize: '0.875rem', lineHeight: 1.6 },
    caption: { fontSize: '0.75rem', lineHeight: 1.5 },
    button: { fontSize: '0.875rem', fontWeight: 600, textTransform: 'none' },
  },

  shape: {
    borderRadius: 8,
  },

  spacing: 8,

  shadows: [
    'none',
    '0px 1px 3px rgba(0,0,0,0.08)',
    '0px 2px 6px rgba(0,0,0,0.08)',
    '0px 4px 12px rgba(0,0,0,0.08)',
    '0px 6px 16px rgba(0,0,0,0.08)',
    '0px 8px 24px rgba(0,0,0,0.08)',
    '0px 10px 28px rgba(0,0,0,0.1)',
    '0px 12px 32px rgba(0,0,0,0.1)',
    '0px 14px 36px rgba(0,0,0,0.1)',
    '0px 16px 40px rgba(0,0,0,0.1)',
    '0px 18px 44px rgba(0,0,0,0.12)',
    '0px 20px 48px rgba(0,0,0,0.12)',
    '0px 22px 52px rgba(0,0,0,0.12)',
    '0px 24px 56px rgba(0,0,0,0.12)',
    '0px 26px 60px rgba(0,0,0,0.12)',
    '0px 28px 64px rgba(0,0,0,0.12)',
    '0px 30px 68px rgba(0,0,0,0.12)',
    '0px 32px 72px rgba(0,0,0,0.12)',
    '0px 34px 76px rgba(0,0,0,0.12)',
    '0px 36px 80px rgba(0,0,0,0.12)',
    '0px 38px 84px rgba(0,0,0,0.14)',
    '0px 40px 88px rgba(0,0,0,0.14)',
    '0px 42px 92px rgba(0,0,0,0.14)',
    '0px 44px 96px rgba(0,0,0,0.14)',
    '0px 46px 100px rgba(0,0,0,0.14)',
  ],

  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '8px 20px',
          boxShadow: 'none',
          '&:hover': { boxShadow: 'none' },
        },
        sizeLarge: { padding: '10px 24px', fontSize: '1rem' },
        sizeSmall: { padding: '4px 12px' },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0px 2px 8px rgba(0,0,0,0.06)',
          border: '1px solid #E2E8F0',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none' },
      },
    },
    MuiTextField: {
      defaultProps: { variant: 'outlined', size: 'small', fullWidth: true },
    },
    MuiInputBase: {
      styleOverrides: {
        root: { borderRadius: 8 },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: '#CBD5E1',
          },
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-head': {
            backgroundColor: '#F8FAFC',
            color: '#475569',
            fontWeight: 600,
            fontSize: '0.8125rem',
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            borderBottom: '1px solid #E2E8F0',
          },
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&:hover': { backgroundColor: '#F8FAFC' },
          '&:last-child td': { borderBottom: 0 },
        },
      },
    },
    MuiChip: {
      styleOverrides: { root: { borderRadius: 6, fontWeight: 500 } },
    },
    MuiAlert: {
      styleOverrides: { root: { borderRadius: 8 } },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: { borderRadius: 6, fontSize: '0.75rem' },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: '0px 1px 3px rgba(0,0,0,0.08)',
          backgroundImage: 'none',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: { border: 'none' },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          margin: '2px 8px',
          padding: '8px 12px',
          '&.Mui-selected': {
            backgroundColor: 'rgba(15, 76, 129, 0.08)',
            color: '#0F4C81',
            '& .MuiListItemIcon-root': { color: '#0F4C81' },
            '&:hover': { backgroundColor: 'rgba(15, 76, 129, 0.12)' },
          },
        },
      },
    },
    MuiCssBaseline: {
      styleOverrides: {
        '@import':
          "url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap')",
        body: {
          scrollbarWidth: 'thin',
          '&::-webkit-scrollbar': { width: '6px', height: '6px' },
          '&::-webkit-scrollbar-track': { background: '#F1F5F9' },
          '&::-webkit-scrollbar-thumb': { background: '#CBD5E1', borderRadius: '3px' },
        },
      },
    },
  },
};

const theme = createTheme(themeOptions);

export default theme;
