import React, { useState } from 'react';
import { Divider, TextField, Button, Stack, useTheme } from '@mui/material';

interface LoginSectionProps {
    colors: {
        primary: { [key: number]: string };
        secondary: { [key: number]: string };
    };
    onAuth: (data: Record<string, string>) => void;
    isLoading: boolean;
}

const LoginSection: React.FC<LoginSectionProps> = ({ onAuth, isLoading }) => {
    const theme = useTheme();
    const colors = theme.customColors;
    const [formData, setFormData] = useState({ username: '', password: '' });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    return (
        <Stack
            direction="column"
            spacing={3}
            bgcolor="rgba(164, 164, 164, 0.2)"
            sx={{
                justifyContent: "space-around",
                alignItems: "stretch",
                backdropFilter: 'blur(10px)',
            }}
        >
            <TextField
                fullWidth
                label="Username"
                name="username"
                type="text"
                variant="filled"
                value={formData.username}
                onChange={handleChange}
                disabled={isLoading}
                sx={{
                    color: theme.customColors.brandAccent,
                    '&:hover': {
                        bgcolor: theme.customColors.primary[500],
                        color: theme.customColors.secondary[100]
                    },
                    bgcolor: 'rgba(164, 164, 164, 0.2)', // Deep, semi-transparent background
                    backdropFilter: 'blur(10px)',     // The magic blur effect
                    //border: `1px solid ${theme.customColors.brandAccent}`, // Crisp edge
                    boxShadow: '0 8px 12px rgba(0, 0, 0, 0.5)',
                }}
            />
            <TextField
                fullWidth
                label="Password"
                name="password"
                type="password"
                variant="filled"
                value={formData.password}
                onChange={handleChange}
                disabled={isLoading}
                sx={{
                    color: theme.customColors.brandAccent,
                    '&:hover': {
                        bgcolor: theme.customColors.primary[500],
                        color: theme.customColors.secondary[100]
                    },
                    bgcolor: 'rgba(164, 164, 164, 0.2)', // Deep, semi-transparent background
                    backdropFilter: 'blur(10px)',     // The magic blur effect
                    //border: `1px solid ${theme.customColors.brandAccent}`, // Crisp edge
                    boxShadow: '0 8px 12px rgba(0, 0, 0, 0.5)',
                }}
            />

            <Divider
                sx={{
                    mb: 3,
                    borderColor: colors.primary[700]
                }}
            />

            <Button
                variant="contained"
                fullWidth
                size="large"
                disabled={isLoading}
                onClick={() => onAuth(formData)}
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
                {isLoading ? 'Logging in...' : 'Login'}
            </Button>
        </Stack>
    );
}

export default LoginSection;
