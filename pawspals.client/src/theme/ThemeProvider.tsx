/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useState, useMemo, type ReactNode, useContext } from "react";
import { createTheme, ThemeProvider as MuiThemeProvider, type Theme } from "@mui/material/styles";
import { ThemeProvider as StyledThemeProvider } from "styled-components";
import CssBaseline from "@mui/material/CssBaseline";
import { pawsTokens } from "./pawsTokens";

declare module '@mui/material/styles' {
    interface Theme {
        customColors: {
            primary: { [key: number]: string; };
            secondary: { [key: number]: string; };
            mint: { [key: number]: string; };
            brown: { [key: number]: string; };
            silver: string;
            brandAccent: string;
        };
        custom: {
            shadows: {
                sm: string;
                md: string;
                lg: string;
            };
            spacing: {
                xs: number;
                sm: number;
                md: number;
                lg: number;
                xl: number;
            };
        };
    }
    interface ThemeOptions {
        customColors?: {
            primary?: { [key: number]: string; };
            secondary?: { [key: number]: string; };
            mint?: { [key: number]: string; };
            brown?: { [key: number]: string; };
            silver?: string;
            brandAccent?: string;
        };
        custom?: {
            shadows?: {
                sm?: string;
                md?: string;
                lg?: string;
            };
            spacing?: {
                xs?: number;
                sm?: number;
                md?: number;
                lg?: number;
                xl?: number;
            };
        };
    }
}

interface ColorModeContextType {
    mode: 'light' | 'dark' | 'mint';
    toggleColorMode: () => void;
}

export const ColorModeContext = createContext<ColorModeContextType>({
    mode: 'light',
    toggleColorMode: () => {},
});

export const useColorMode = () => useContext(ColorModeContext);

interface Props {
    children: ReactNode;
}

export const AppThemeProvider: React.FC<Props> = ({ children }) => {
  const [mode, setMode] = useState<'light' | 'dark' | 'mint'>('mint');

  const colorMode = useMemo(() => ({
    mode,
    toggleColorMode: () => setMode((prev) => {
      if (prev === 'mint') return 'dark';
      if (prev === 'dark') return 'light';
      return 'mint';
    }),
  }), [mode]);

  const theme = useMemo<Theme>(() => {
    const colors = pawsTokens(mode);
    const isMint = mode === 'mint';
    const isDark = mode === 'dark';
    const isLight = mode === 'light';

    return createTheme({
      palette: {
        mode: isMint ? 'light' : mode,
        primary: { main: colors.primary[500] },
        secondary: { main: colors.brown[500] },
        background: {
          default: isMint
            ? "#6EFFAC"
            : (isLight ? "#FAFBF9" : "#0a0f0d"),
          paper: isMint
            ? "#A1FFCD"
            : (isLight ? "#F4FBF8" : "#111513"),
        },
        text: {
          primary: isMint
            ? "#2d1612"
            : (isLight ? "#1A1A1A" : "#f5f5f5"),
          secondary: isMint
            ? colors.brown[700]
            : (isLight ? colors.brown[500] : "#a0a0a0"),
        },
        divider: isMint
          ? "rgba(77, 43, 37, 0.12)"
          : (isLight ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.08)"),
      },
      customColors: {
        primary: colors.primary,
        secondary: isMint ? colors.primary : colors.secondary,
        mint: { 500: "#bffce6" },
        brown: colors.brown,
        silver: colors.silver,
        brandAccent: isDark
          ? "#bffce6"
          : (isMint ? colors.brown[700] : colors.secondary[500]),
      },
      custom: {
        shadows: {
          sm: isDark
            ? '0 2px 8px rgba(0, 0, 0, 0.4)'
            : '0 2px 8px rgba(0, 0, 0, 0.08)',
          md: isDark
            ? '0 8px 24px rgba(0, 0, 0, 0.5)'
            : '0 8px 24px rgba(0, 0, 0, 0.12)',
          lg: isDark
            ? '0 16px 48px rgba(0, 0, 0, 0.6)'
            : '0 16px 48px rgba(0, 0, 0, 0.15)',
        },
        spacing: {
          xs: 4,
          sm: 8,
          md: 16,
          lg: 24,
          xl: 32,
        },
      },
      typography: {
        fontFamily: '"Playfair Display", serif',
        h1: {
          fontFamily: '"Playfair Display", serif',
          fontSize: '2rem',
          fontWeight: 700,
          letterSpacing: '-0.5px',
          color: isMint ? colors.brown[900] : (isLight ? colors.brown[700] : colors.mint[500]),
        },
        h2: {
          fontFamily: '"Playfair Display", serif',
          fontSize: '1.5rem',
          fontWeight: 700,
          letterSpacing: '-0.25px',
          color: isMint ? colors.brown[700] : (isLight ? colors.brown[500] : colors.mint[500]),
        },
        h3: {
          fontFamily: '"Playfair Display", serif',
          fontSize: '1.25rem',
          fontWeight: 600,
          letterSpacing: '-0.25px',
        },
        h4: {
          fontFamily: '"Playfair Display", serif',
          fontSize: '1rem',
          fontWeight: 600,
        },
        body1: {
          fontSize: '0.95rem',
          lineHeight: 1.6,
        },
        body2: {
          fontSize: '0.875rem',
          lineHeight: 1.5,
        },
        caption: {
          fontSize: '0.75rem',
          fontWeight: 600,
          letterSpacing: '0.5px',
          textTransform: 'uppercase',
        },
      },
      components: {
        MuiButton: {
          styleOverrides: {
            root: {
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.95rem',
              padding: '10px 20px',
              borderRadius: '8px',
              transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
            },
            contained: {
              boxShadow: isDark
                ? '0 4px 12px rgba(0, 0, 0, 0.3)'
                : '0 4px 12px rgba(0, 0, 0, 0.1)',
              '&:hover': {
                boxShadow: isDark
                  ? '0 8px 24px rgba(0, 0, 0, 0.4)'
                  : '0 8px 24px rgba(0, 0, 0, 0.15)',
              },
            },
          },
        },
        MuiCard: {
          styleOverrides: {
            root: {
              borderRadius: '12px',
              border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'}`,
              boxShadow: isDark
                ? '0 4px 16px rgba(0, 0, 0, 0.3)'
                : '0 4px 16px rgba(0, 0, 0, 0.08)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              backgroundColor: isMint
                ? '#ffffff'
                : (isLight ? '#F4FBF8' : '#111513'),
            },
          },
        },
        MuiTab: {
          styleOverrides: {
            root: {
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.95rem',
              color: isMint ? colors.brown[300] : colors.silver,
              transition: 'all 0.2s ease',
              '&.Mui-selected': {
                color: isDark
                  ? colors.mint[500]
                  : (isMint ? colors.brown[700] : colors.secondary[500]),
              },
            },
          },
        },
        MuiTabs: {
          styleOverrides: {
            indicator: {
              backgroundColor: isDark
                ? colors.mint[500]
                : (isMint ? colors.brown[700] : colors.secondary[500]),
              height: 3,
              borderRadius: '2px',
            },
          },
        },
        MuiChip: {
          styleOverrides: {
            root: {
              borderRadius: '6px',
              fontWeight: 600,
            },
          },
        },
        MuiInputBase: {
          styleOverrides: {
            root: {
              borderRadius: '8px',
              transition: 'all 0.2s ease',
              '&:hover': {
                backgroundColor: isDark
                  ? 'rgba(255,255,255,0.05)'
                  : 'rgba(241, 233, 233, 0.02)',
              },
            },
          },
        },
      },
    });
  }, [mode]);

  return (
    <ColorModeContext.Provider value={colorMode}>
      <MuiThemeProvider theme={theme}>
        <StyledThemeProvider theme={theme}>
          <CssBaseline />
          {children}
        </StyledThemeProvider>
      </MuiThemeProvider>
    </ColorModeContext.Provider>
  );
};