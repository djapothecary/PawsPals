import React, { useState } from 'react';
import {
    Box,
    Typography,
    Button,
    Divider,
    useTheme,
    Alert,
    Tabs,
    Tab
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { Apple as AppleIcon, Android as AndroidIcon } from '@mui/icons-material';
import { GlassOverlay } from '../../components/Widgets/GlassOverlay';
import { GlowingText } from '../../components/Widgets/GlowingText';
import WalkingPaws from '../../components/Widgets/WalkingPaws';
import LoginSection from '../../components/Auth/LoginSection';
import RegisterSection from '../../components/Auth/RegisterSection';

const AuthPage: React.FC = () => {
    const theme = useTheme();
    const colors = theme.customColors;
    const navigate = useNavigate();

    //  1.  Form State
    const [tabValue, setTabValue] = useState(0);
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    //  2.  Authentication Logic
    const handleAuth = async (payload: any) => {
        setIsLoading(true);
        setError("");

        const endpoint = tabValue === 0 ? '/api/auth/login' : '/api/register';

        try {

            //  Architect's Note: RegisterRequest needs more fields, but we'll keep it simple for now
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            //  Architect's Debug Trick:
            const contentType = response.headers.get('Content-Type');
            if (!contentType || !contentType.includes('application/json')) {
                const rawError = await response.text();
                console.error("SERVER CRASHED WITH NON-JSON ERROR: ", rawError);
                setError("Server Configuration Error. Check Console.");
                setIsLoading(false);
                return;
            }

            const data = await response.json();

            if (data.success) {
                //  3.  SECURE STORAGE:  Save the tokens established in AuthService.cs
                localStorage.setItem("pawspals_token", data.token);
                localStorage.setItem("pawspals_refresh_token", data.refreshToken);
                localStorage.setItem("pawspals_user_id", data.userId);

                console.log("Authentication successful. Tokens stored securely.");

                //  4.  Navigate to the Dashboard
                // navigate('/dashboard');
                //  goto ProfilePage for testing
                navigate('/profile');
            } else {
                setError("PawsPals says: " + (data.message || "Authentication failed. Please try again."));
            }
        } catch (err) {
            console.error("Network or Server Error: ", err);
            setError("Network error. Please check your connection and try again.");
        }finally {
            setIsLoading(false);
        }
    };

    return (
        <Box
            display="flex"
            height="auto"
            //width="auto"
            //maxWidth="100%"
            overflow="hidden"
            sx={{ backgroundColor: (theme) => theme.palette.background.default }}
            >
            <GlassOverlay sx={{ p: 4 }}>
            <WalkingPaws />
                <Box
                    textAlign="center"
                    mb={3}
                >
                    {/*  1.  Welcome Message with Thematic Flavor Text: NEEDS UPDATING */}
                    <GlowingText variant="h3" fontWeight="bold">
                        WELCOME TO THE PACK
                    </GlowingText>
                </Box>

                <Tabs
                    value={tabValue}
                    onChange={(e, val) => { setTabValue(val); setError(""); }}
                    centered
                    sx={{ mb: 4, '& .MuiTabs-indicator': { backgroundColor: theme.customColors.brandAccent,
                    height: 3 } }}
                >
                    <Tab label="Login" />
                    <Tab label="Register" />
                </Tabs>

                {error && <Alert severity="error" sx={{ mb: 2, bgcolor: 'rgba(211, 47, 47, 0.1)', color: '#ffcdd2'}}>{error}</Alert>}

                {tabValue === 0 ? (
                    <LoginSection
                        onAuth={handleAuth}
                        isLoading={isLoading}
                        colors={{
                            primary: {},
                            secondary: {}
                        }}
                    />
                ) : (
                    <RegisterSection
                        onAuth={handleAuth}
                        isLoading={isLoading}
                        colors={{
                            primary: {},
                            secondary: {}
                        }}
                    />
                )}

                {/* Social buttons would be wired to ExternalLoginAsync similarly */}
                <Box mt={1}>
                    <Divider sx={{ mb: 4, '&::before, &::after': { borderColor: colors.primary[700] } }}>
                        <Typography
                            variant="caption"
                            color={colors.silver[100]}>
                                Social Login
                        </Typography>
                    </Divider>

                    <Box
                        display="flex"
                        gap={2}
                    >
                        <Button
                            fullWidth
                            variant="outlined"
                            startIcon={<AndroidIcon />}
                            sx={{
                                py: 1.5,
                                color: theme.customColors.brandAccent,
                                fontWeight: 800,
                                '&:hover': {
                                    bgcolor: theme.customColors.primary[500],
                                    color: theme.customColors.secondary[100]
                                },
                                bgcolor: 'rgba(164, 164, 164, 0.2)', // Deep, semi-transparent background
                                backdropFilter: 'blur(10px)',     // The magic blur effect
                                border: `1px solid ${theme.customColors.brandAccent}`, // Crisp edge
                                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)'
                            }}
                        >
                            Google
                        </Button>
                        <Button
                            fullWidth
                            variant="outlined"
                            startIcon={<AppleIcon />}
                            sx={{
                                py: 1.5,
                                color: theme.customColors.brandAccent,
                                fontWeight: 800,
                                '&:hover': {
                                    bgcolor: theme.customColors.primary[500],
                                    color: theme.customColors.secondary[100]
                                },
                                bgcolor: 'rgba(164, 164, 164, 0.2)', // Deep, semi-transparent background
                                backdropFilter: 'blur(10px)',     // The magic blur effect
                                border: `1px solid ${theme.customColors.brandAccent}`, // Crisp edge
                                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)'
                            }}
                        >
                            Apple
                        </Button>
                    </Box>
                </Box>
            </GlassOverlay>
        </Box>
    );
};

export default AuthPage;
