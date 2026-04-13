import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Box, CssBaseline, useTheme } from '@mui/material';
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
import WalkingPaws from './components/Widgets/WalkingPaws';

// Layout wrapper for smooth transitions
const LayoutContainer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      style={{ height: '100%' }}
    >
      {children}
    </motion.div>
  );
};

/**
 * Welcome Dashboard - Modern card-based layout with mint theme support
 */
const WelcomeHUD: React.FC = () => {
  const theme = useTheme();
  const colors = theme.customColors;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {/* Hero Section */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <GlassOverlay
            sx={{
              borderRadius: '16px',
              padding: { xs: 3, md: 4 },
              textAlign: 'center',
            }}
          >
            <GlowingText variant="h1" fontWeight="bold" sx={{ mb: 2 }}>
              WELCOME TO THE PACK
            </GlowingText>
            <WalkingPaws />
            <Box
              component="p"
              sx={{
                fontSize: '1rem',
                color: 'text.secondary',
                fontStyle: 'italic',
                maxWidth: '500px',
                mx: 'auto',
                lineHeight: 1.6,
              }}
            >
              Establishing neural link with Bella... Pack telemetry is nominal. Ready to scan for local pals.
            </Box>
          </GlassOverlay>
        </motion.div>

        {/* Quick Stats Grid */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' },
            gap: 3,
          }}
        >
          {[
            { label: 'Active Members', value: '0', color: colors.primary[500] },
            { label: 'Nearby Pals', value: '0', color: colors.secondary[500] },
            { label: 'Security Status', value: 'OK', color: colors.primary[700] },
          ].map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 + idx * 0.05 }}
            >
              <GlassOverlay
                sx={{
                  padding: 2.5,
                  textAlign: 'center',
                  transition: 'all 0.3s ease',
                  cursor: 'pointer',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: theme.custom.shadows.md,
                  },
                }}
              >
                <Box
                  sx={{
                    fontSize: '2rem',
                    fontWeight: 700,
                    color: stat.color,
                    mb: 0.5,
                  }}
                >
                  {stat.value}
                </Box>
                <Box
                  sx={{
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    color: 'text.secondary',
                  }}
                >
                  {stat.label}
                </Box>
              </GlassOverlay>
            </motion.div>
          ))}
        </Box>

        {/* Color Validation Panel */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <GlassOverlay
            sx={{
              p: 4,
              backdropFilter: 'blur(10px)',
            }}
          >
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              {[
                { name: 'Primary', color: colors.primary[500] },
                { name: 'Secondary', color: colors.secondary[500] },
                { name: 'Accent', color: colors.brandAccent },
              ].map((item) => (
                <Box
                  key={item.name}
                  className="paws-panel"
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    p: 2,
                    minWidth: '100px',
                    flexDirection: 'column',
                  }}
                >
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: '8px',
                      backgroundColor: item.color,
                      mb: 1,
                    }}
                  />
                  <Box sx={{ fontSize: '0.75rem', fontWeight: 900, color: 'text.secondary' }}>
                    {item.name.toUpperCase()}
                  </Box>
                </Box>
              ))}
            </Box>
          </GlassOverlay>
        </motion.div>
      </Box>
    </motion.div>
  );
};

/**
 * Main Layout Component - Handles theme-aware styling
 */
const AppContent: React.FC = () => {
  const theme = useTheme();
  const isMint = theme.custom.modeName === 'mint';

  return (
    <Box
      display="flex"
      height="100vh"
      overflow="hidden"
      sx={{
        backgroundColor: (theme) => theme.palette.background.default,
      }}
    >
      {/* Sidebar Navigation */}
      <PackNavigator />

      {/* Main Content Area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        {/* Top Navigation */}
        <TopNav />

        {/* Scrollable Content */}
        <Box
          sx={{
            flexGrow: 1,
            overflowY: "auto",
            overflowX: "hidden",
            padding: { xs: 2, sm: 3, md: 4 },
            background: theme.custom.modeName === 'dark'
              ? 'linear-gradient(135deg, #65dcb4 0%, #111513 100%)'
              : isMint
                // If Mint is an inverse, maybe you want a dark-mint gradient here?
                ? 'linear-gradient(135deg, #0f1c16 0%, #172b22 100%)'
                : 'linear-gradient(135deg, #f8fffe 0%, #fafbf9 100%)',
          }}
        >
          <Box
            sx={{
              maxWidth: '1400px',
              mx: 'auto',
              px: { xs: 1, md: 2 },
            }}
          >
            <LayoutContainer>
              <Routes>
                <Route path="/" element={<WelcomeHUD />} />
                <Route path="/login" element={<AuthPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/bella" element={<PawsPalsChatPage />} />
                <Route path="/chat" element={<PawsPalsChatPage />} />
              </Routes>
            </LayoutContainer>
          </Box>
        </Box>
      </Box>
    </Box>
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
            <AppContent />
          </Router>
        </SignalRProvider>
      </PawsPalsHUDProvider>
    </AppThemeProvider>
  );
};

export default App;