import React, { useState } from 'react';
import {
    TextField,
    Button,
    Typography,
    Checkbox,
    FormControlLabel,
    Divider,
    Stack,
    useTheme } from '@mui/material';
import Eula from '../Notifications/Eula';

export interface RegisterPayload {
    email: string;
    username: string;
    password: string;
    confirmPassword: string;
    isPremiumMember: boolean;
    eulaAccepted: boolean;
}

interface RegisterSectionProps {
    colors: {
        primary: { [key: number]: string };
        secondary: { [key: number]: string };
    };
    onAuth: (data: RegisterPayload) => void;
    isLoading: boolean;
}

const RegisterSection: React.FC<RegisterSectionProps> = ({ onAuth, isLoading }) => {
    const theme = useTheme();
    const colors = theme.customColors;
    const [open, setOpen] = useState(false);
    const [formData, setFormData] = useState({
        email: "",
        username: "",
        password: "",
        confirmPassword: "",
        isPremiumMember: false, // I think I want a better/different name for this
        eulaAccepted: false
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const {name, value, type, checked} = e.target;
        setFormData(formData => ({
            ...formData,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleEulaAcceptance = (isAccepted: boolean) => {
        setFormData(prev => ({ ...prev, eulaAccepted: isAccepted }));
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
                label="Email"
                name="email"
                variant="filled"
                value={formData.email}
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
                label="Username"
                name="username"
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
            <TextField
                fullWidth
                label="Confirm Password"
                name="confirmPassword"
                type="password"
                variant="filled"
                value={formData.confirmPassword}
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
            <FormControlLabel
                control={
                    <Checkbox
                        name="isPremiumMember"
                        color="secondary"
                        checked={formData.isPremiumMember}
                        onChange={handleChange}
                    />
                }
                label={
                    <Typography
                        variant="caption"
                        sx={{ color: theme.customColors.brandAccent, cursor: 'pointer' }}
                        onClick={() => setOpen(true)}>
                            Enroll in Premium Pet Features
                        </Typography>
                }
            />

            <Divider
                sx={{
                    mb: 3,
                    borderColor: theme.customColors.brandAccent,
                }}
            />

            <Button
                variant="contained"
                fullWidth
                onClickCapture={() => setOpen(true)}
                onClick={() => setOpen(true)}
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
                {formData.eulaAccepted ? (isLoading ? 'Registering...' : 'Accepted') : 'Accept EULA to Register'}
            </Button>

            <Eula
                open={open}
                onClose={() => setOpen(false)}
                onAccept={handleEulaAcceptance} colors={{
                    primary: {},
                    secondary: {}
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
                onClick={() => onAuth(formData)}
                disabled={isLoading || !formData.eulaAccepted}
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
                {isLoading ? 'Registering...' : 'Register'}
            </Button>
        </Stack>
    )
}

export default RegisterSection;