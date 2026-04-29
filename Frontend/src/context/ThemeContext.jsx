import React, { createContext, useState, useMemo, useContext } from 'react';
import { createTheme, ThemeProvider, CssBaseline } from '@mui/material';

const ThemeContext = createContext();

export const useThemeMode = () => useContext(ThemeContext);

const getDesignTokens = (mode) => ({
  palette: {
    mode,
    ...(mode === 'dark'
      ? {
          primary: { main: '#385e48', light: '#5b8069', dark: '#1f3c2b' },
          secondary: { main: '#FF6B9D', light: '#FF8FB8', dark: '#D4507A' },
          background: {
            default: '#0B0E14',
            paper: '#141820',
          },
          text: {
            primary: '#E8EAF0',
            secondary: '#8B93A7',
          },
          success: { main: '#10B981', light: '#34D399' },
          warning: { main: '#F59E0B', light: '#FBBF24' },
          error: { main: '#EF4444', light: '#F87171' },
          info: { main: '#3B82F6', light: '#60A5FA' },
          divider: 'rgba(255,255,255,0.06)',
        }
      : {
          primary: { main: '#385e48', light: '#5b8069', dark: '#1f3c2b' },
          secondary: { main: '#FF6B9D', light: '#FF8FB8', dark: '#D4507A' },
          background: {
            default: '#F5F2ED',
            paper: '#FFFFFF',
          },
          text: {
            primary: '#1A1D26',
            secondary: '#6B7280',
          },
          success: { main: '#059669', light: '#10B981' },
          warning: { main: '#D97706', light: '#F59E0B' },
          error: { main: '#DC2626', light: '#EF4444' },
          info: { main: '#2563EB', light: '#3B82F6' },
          divider: 'rgba(0,0,0,0.08)',
        }),
  },
  typography: {
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    h1: { fontWeight: 800, letterSpacing: '-0.02em' },
    h2: { fontWeight: 700, letterSpacing: '-0.01em' },
    h3: { fontWeight: 700 },
    h4: { fontWeight: 600 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    subtitle1: { fontWeight: 500 },
    subtitle2: { fontWeight: 500, fontSize: '0.8125rem' },
    body1: { fontSize: '0.9375rem', lineHeight: 1.6 },
    body2: { fontSize: '0.8125rem', lineHeight: 1.5 },
    button: { fontWeight: 600, textTransform: 'none', letterSpacing: '0.01em' },
  },
  shape: { borderRadius: 12 },
  shadows: [
    'none',
    mode === 'dark'
      ? '0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.3)'
      : '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
    mode === 'dark'
      ? '0 4px 6px rgba(0,0,0,0.4), 0 2px 4px rgba(0,0,0,0.3)'
      : '0 4px 6px rgba(0,0,0,0.05), 0 2px 4px rgba(0,0,0,0.03)',
    ...Array(23).fill(
      mode === 'dark'
        ? '0 10px 30px rgba(0,0,0,0.5)'
        : '0 10px 30px rgba(0,0,0,0.08)'
    ),
  ],
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          scrollbarWidth: 'thin',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          padding: '8px 20px',
          fontSize: '0.875rem',
        },
        contained: {
          boxShadow: 'none',
          '&:hover': { boxShadow: '0 4px 12px rgba(108, 99, 255, 0.3)' },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          borderRadius: 16,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: mode === 'dark' ? '1px solid rgba(255,255,255,0.06)' : '1px solid rgba(0,0,0,0.06)',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          fontSize: '0.75rem',
          borderRadius: 8,
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 10,
          },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 20,
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          borderRadius: 8,
          fontSize: '0.75rem',
          fontWeight: 500,
        },
      },
    },
  },
});

export function ThemeContextProvider({ children }) {
  const [mode, setMode] = useState(() => {
    const saved = localStorage.getItem('fixpay-theme');
    return saved || 'dark';
  });

  const toggleTheme = () => {
    setMode((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      localStorage.setItem('fixpay-theme', next);
      return next;
    });
  };

  const theme = useMemo(() => createTheme(getDesignTokens(mode)), [mode]);

  const value = useMemo(() => ({ mode, toggleTheme }), [mode]);

  return (
    <ThemeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeContext.Provider>
  );
}
