import React, { useState } from 'react';
import { useForm, FormProvider, type UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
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

// Zod Schemas
const loginSchema = z.object({
    username: z.string()
        .min(1, "Username is required")
        .min(3, "Username must be at least 3 characters"),
    password: z.string()
        .min(1, "Password is required")
        .min(6, "Password must be at least 6 characters"),
});

const registerSchema = z.object({
    email: z.string()
        .min(1, "Email is required")
        .email("Invalid email address"),
    username: z.string()
        .min(1, "Username is required")
        .min(3, "Username must be at least 3 characters")
        .max(20, "Username must not exceed 20 characters"),
    password: z.string()
        .min(1, "Password is required")
        .min(8, "Password must be at least 8 characters")
        .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
        .regex(/[0-9]/, "Password must contain at least one number"),
    confirmPassword: z.string()
        .min(1, "Please confirm your password"),
    isPremiumMember: z.boolean(),
    eulaAccepted: z.boolean()
        .refine(val => val === true, {
            message: "You must accept the EULA to register"
        }),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
});

type LoginFormData = z.infer<typeof loginSchema>;
type RegisterFormData = z.infer<typeof registerSchema>;
type AuthFormData = LoginFormData | RegisterFormData;

const AuthPage: React.FC = () => {
    const theme = useTheme();
    const colors = theme.customColors;
    const navigate = useNavigate();

    const [tabValue, setTabValue] = useState(0);
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    // Create separate form instances for login and register
    const loginMethods = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
        mode: "onBlur",
        defaultValues: {
            username: "",
            password: "",
        }
    });

    const registerMethods = useForm<RegisterFormData>({
        resolver: zodResolver(registerSchema),
        mode: "onBlur",
        defaultValues: {
            email: "",
            username: "",
            password: "",
            confirmPassword: "",
            isPremiumMember: false,
            eulaAccepted: false,
        }
    });

    // The two forms differ in shape, but the sections only read them through useFormContext
    const currentMethods = (tabValue === 0 ? loginMethods : registerMethods) as unknown as UseFormReturn<AuthFormData>;

    const handleAuth = async (payload: AuthFormData) => {
        setIsLoading(true);
        setError("");

        const endpoint = tabValue === 0 ? '/api/auth/login' : '/api/register';

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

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
                localStorage.setItem("pawspals_token", data.token);
                localStorage.setItem("pawspals_refresh_token", data.refreshToken);
                localStorage.setItem("pawspals_user_id", data.userId);

                console.log("Authentication successful. Tokens stored securely.");

                // Navigate to profile for new registration, dashboard for returning users
                const destination = tabValue === 0 ? '/' : '/profile';
                navigate(destination);
            } else {
                setError("PawsPals says: " + (data.message || "Authentication failed. Please try again."));
            }
        } catch (err) {
            console.error("Network or Server Error: ", err);
            setError("Network error. Please check your connection and try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleTabChange = (_event: React.SyntheticEvent, val: number) => {
        setTabValue(val);
        setError("");
        // Reset the form that's being switched to
        if (val === 0) {
            loginMethods.reset();
        } else {
            registerMethods.reset();
        }
    };

    const socialButtonSx = {
        py: 1.5,
        color: theme.customColors.brandAccent,
        fontWeight: 800,
        '&:hover': {
            bgcolor: theme.customColors.primary[500],
            color: theme.customColors.secondary[100]
        },
        bgcolor: 'rgba(164, 164, 164, 0.2)',
        backdropFilter: 'blur(10px)',
        border: `1px solid ${theme.customColors.brandAccent}`,
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)'
    };

    return (
        <Box
            display="flex"
            height="auto"
            overflow="hidden"
            sx={{ backgroundColor: (theme) => theme.palette.background.default }}
        >
            <GlassOverlay sx={{ p: 4 }}>
                <WalkingPaws />
                <Box
                    textAlign="center"
                    mb={3}
                >
                    <GlowingText variant="h3" fontWeight="bold">
                        WELCOME TO THE PACK
                    </GlowingText>
                </Box>

                <Tabs
                    value={tabValue}
                    onChange={handleTabChange}
                    centered
                    sx={{
                        mb: 4,
                        '& .MuiTabs-indicator': {
                            backgroundColor: theme.customColors.brandAccent,
                            height: 3
                        }
                    }}
                >
                    <Tab label="Login" />
                    <Tab label="Register" />
                </Tabs>

                {error && (
                    <Alert
                        severity="error"
                        sx={{
                            mb: 2,
                            bgcolor: 'rgba(211, 47, 47, 0.1)',
                            color: '#ffcdd2'
                        }}
                    >
                        {error}
                    </Alert>
                )}

                <FormProvider {...currentMethods}>
                    <form onSubmit={currentMethods.handleSubmit(handleAuth)}>
                        {tabValue === 0 ? (
                            <LoginSection isLoading={isLoading} />
                        ) : (
                            <RegisterSection isLoading={isLoading} />
                        )}
                    </form>
                </FormProvider>

                {/* Social buttons */}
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
                            sx={socialButtonSx}
                            disabled={isLoading}
                        >
                            Google
                        </Button>
                        <Button
                            fullWidth
                            variant="outlined"
                            startIcon={<AppleIcon />}
                            sx={socialButtonSx}
                            disabled={isLoading}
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
