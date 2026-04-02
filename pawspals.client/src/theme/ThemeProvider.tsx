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
  const [mode, setMode] = useState<'light' | 'dark' | 'mint'>('mint'); // Defaulting to your vision

  const colorMode = useMemo(() => ({
    mode,
    toggleColorMode: () => setMode((prev) => {
      if (prev === 'light') return 'mint';
      if (prev === 'mint') return 'dark';
      return 'light';
    }),
  }), [mode]);

  const theme = useMemo<Theme>(() => {
    const colors = pawsTokens(mode);
    const isMint = mode === 'mint';

    return createTheme({
      palette: {
        mode: isMint ? 'light' : mode, // Mint uses light-mode logic for shadows/overlays
        primary: { main: colors.primary[500] },
        secondary: { main: colors.brown[500] },
        background: {
          default: isMint ? "#6EFFAC" : (mode === 'light' ? "#F4FBF8" : "#0D1210"),
          // Paper in Mint mode is a slightly 'frosted' lighter mint
          paper: isMint ? "#A1FFCD" : (mode === 'light' ? "#FFFFFF" : "#141A18"),
        },
        text: {
          // In Mint mode, we use the Deep Brown for maximum legibility
          primary: isMint ? "#2d1612" : (mode === 'light' ? "#1A1A1A" : "#F0F0F0"),
        }
      },
      customColors: {
        primary: colors.primary,
        secondary: isMint ? colors.primary : colors.secondary, // Adaptive secondary
        mint: { 500: "#bffce6" },
        brown: colors.brown,
        silver: colors.silver,
        brandAccent: mode === 'dark'
          ? "#bffce6" // Mint accent in dark mode
          : (isMint ? colors.brown[700] : colors.secondary[500]), // Brown accent in mint, secondary accent in light
      },
      typography: {
        fontFamily: '"Playfair Display", serif',
        h1: {
            fontFamily: '"Diplomata SC", serif',
            color: isMint ? "#2d1612" : colors.brown[700],
            letterSpacing: '2px'
        },
        h2: {
            fontFamily: '"Diplomata SC", serif',
            color: isMint ? "#4d2b25" : colors.brown[500]
        },
      },
      // ... components overrides
      components: {
        MuiTab: {
          styleOverrides: {
            root: {
              // Default state for all tabs
              color: colors.silver[100],
              fontWeight: 'bold',
              // Selected state for all tabs
              '&.Mui-selected': {
                color: mode === 'dark' ? colors.mint[500] : (isMint ? colors.brown[700] : colors.secondary[500]),
              },
            },
          },
        },
        MuiTabs: {
          styleOverrides: {
            indicator: {
              // The little underline bar below the active tab
              backgroundColor: mode === 'dark' ? colors.mint[500] : (isMint ? colors.brown[700] : colors.secondary[500]),
            }
          }
        }
      }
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
