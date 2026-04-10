import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Box, CssBaseline, Container, Typography, useTheme } from '@mui/material';
import { motion } from 'framer-motion';

// Theme & Global Layout
import { AppThemeProvider } from './theme/ThemeProvider';
import { GlobalStyles } from './theme/GlobalStyles';
import { GlassOverlay } from './components/Widgets/GlassOverlay';
import { GlowingText } from './components/Widgets/GlowingText';
import { PawsPalsHUDProvider } from './context/PawsPalsHUDContext';
import { SignalRProvider } from './context/SignalRContext';

// Navigation Components
import TopNav from './components/Navigation/TopNav';
import PackNavigator from './components/Navigation/PackNavigator';
import AuthPage from './scenes/login/AuthPage';
import ProfilePage from './scenes/profile/ProfilePage';
import PawsPalsChatPage from './scenes/chat/PawsPalsChatPage';

/**
 * Placeholder for the Dashboard Scene
 * This allows us to validate the typography and color blending immediately.
 */
const WelcomeHUD: React.FC = () => {
    const theme = useTheme();
    const colors = theme.customColors;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
    >
      <Box sx={{ mt: 4, textAlign: 'center' }}>
        <GlowingText variant="h3" fontWeight="bold">
            WELCOME TO THE PACK
        </GlowingText>
        <Typography variant="h5" color="text.secondary" sx={{ fontStyle: 'italic', maxWidth: '600px', mx: 'auto' }}>
          "Establishing neural link with Bella... Pack telemetry is nominal. Ready to scan for local pals."
        </Typography>

        {/* Visual Color Validation Block */}
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 6 }}>
          <GlassOverlay
            sx={{
              p:4,
              bgcolor: 'rgba(164, 164, 164, 0.2)', // Deep, semi-transparent background
              backdropFilter: 'blur(10px)',     // The magic blur effect
              //border: `1px solid ${theme.customColors.brandAccent}`, // Crisp edge
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)',
            }}>
          {['primary', 'secondary', 'mint'].map((color) => (
            <Box
              key={color}
              color={theme.customColors.brandAccent}
              className="paws-panel"
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                p: 2
              }}
            >
              <Typography variant="caption" sx={{ fontWeight: 900 }}>
                {color.toUpperCase()}_CHECK
              </Typography>
            </Box>
          ))}
          </GlassOverlay>
        </Box>
      </Box>
    </motion.div>
  );
};

const App: React.FC = () => {
  return (
    <AppThemeProvider>
      <PawsPalsHUDProvider>
        <SignalRProvider>
        <GlobalStyles />
        <CssBaseline />
        <Router>
          {/*
            The "Adult in the Room" Flex Layout:
            Ensures the Sidebar and Content occupy distinct, synchronized space.
          */}
          <Box
            display="flex"
            height="100vh"
            // width="auto"
            // maxWidth="100%"
            overflow="hidden"
            sx={{ backgroundColor: (theme) => theme.palette.background.default }}
          >
            {/* PERSISTENT SIDEBAR */}
            <PackNavigator />

            {/* MAIN CONTENT ENGINE */}
            <Box
              component="main"
              sx={{
                flexGrow: 1,
                height: "100%",
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
                border: "none"
              }}
            >
              <TopNav />

              <Box
                sx={{
                  flexGrow: 1,
                  overflowY: "auto",
                  p: { xs: 2, md: 4 },
                  // Subtle gradient to add depth to the 'Minty Fresh' look
                  background: (theme) => theme.palette.mode === 'light'
                    ? `radial-gradient(circle at top right, #bffce633 0%, transparent 70%)`
                    : `radial-gradient(circle at top right, #1b6b4122 0%, transparent 70%)`
                }}
              >
                <Container maxWidth="lg">
                  <Routes>
                    {/* Default Route handles visual validation */}
                    <Route path="/" element={<WelcomeHUD />} />
                    <Route path="/login" element={<AuthPage />} />
                    <Route path="/profile" element={<ProfilePage />} />
                    <Route path="/bella" element={<PawsPalsChatPage /> } />

                    {/* Future Routes (e.g., /map, /bella, /auth) will be added here */}
                  </Routes>
                </Container>
              </Box>
            </Box>
          </Box>
        </Router>
        </SignalRProvider>
      </PawsPalsHUDProvider>
    </AppThemeProvider>
  );
}

export default App;
