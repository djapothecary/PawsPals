import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Box, CssBaseline, Container, Typography } from '@mui/material';
import { motion } from 'framer-motion';

// Theme & Global Layout
import { AppThemeProvider } from './theme/ThemeProvider';
import { GlobalStyles } from './theme/GlobalStyles';

// Navigation Components
import TopNav from './components/Navigation/TopNav';
import PackNavigator from './components/Navigation/PackNavigator';
import AuthPage from './scenes/login/AuthPage';

/**
 * Placeholder for the Dashboard Scene
 * This allows us to validate the typography and color blending immediately.
 */
const WelcomeHUD: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
    >
      <Box sx={{ mt: 4, textAlign: 'center' }}>
        <Typography variant="h1" gutterBottom>
          WELCOME TO THE PACK
        </Typography>
        <Typography variant="h5" color="text.secondary" sx={{ fontStyle: 'italic', maxWidth: '600px', mx: 'auto' }}>
          "Establishing neural link with Bella... Sector telemetry is nominal. Ready to scan for local pals."
        </Typography>

        {/* Visual Color Validation Block */}
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 6 }}>
          {['primary', 'secondary', 'mint'].map((color) => (
            <Box
              key={color}
              className="paws-panel"
              sx={{
                width: 120,
                height: 120,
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
        </Box>
      </Box>
    </motion.div>
  );
};

const App: React.FC = () => {
  return (
    <AppThemeProvider>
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
          width="100vw"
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
              overflow: "hidden"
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

                  {/* Future Routes (e.g., /map, /bella, /auth) will be added here */}
                </Routes>
              </Container>
            </Box>
          </Box>
        </Box>
      </Router>
    </AppThemeProvider>
  );
}

export default App;
