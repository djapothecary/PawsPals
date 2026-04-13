import React, { useState } from 'react';
import { useFormContext } from 'react-hook-form';
import {
    TextField,
    Button,
    Typography,
    Checkbox,
    FormControlLabel,
    Divider,
    Stack,
    useTheme,
    CircularProgress
} from '@mui/material';
import Eula from '../Notifications/Eula';

interface RegisterSectionProps {
    isLoading: boolean;
}

const RegisterSection: React.FC<RegisterSectionProps> = ({ isLoading }) => {
    const theme = useTheme();
    const colors = theme.customColors;
    const [open, setOpen] = useState(false);
    const { register, formState: { errors }, watch } = useFormContext();

    const eulaAccepted = watch("eulaAccepted");

    const textFieldSx = {
        color: theme.customColors.brandAccent,
        '&:hover': {
            bgcolor: theme.customColors.primary[500],
            color: theme.customColors.secondary[100]
        },
        bgcolor: 'rgba(164, 164, 164, 0.2)',
        backdropFilter: 'blur(10px)',
        boxShadow: '0 8px 12px rgba(0, 0, 0, 0.5)',
    };

    const buttonSx = {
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

    const handleEulaAcceptance = (isAccepted: boolean) => {
        // This is handled by the form's watch mechanism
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
                type="email"
                variant="filled"
                {...register("email")}
                error={!!errors.email}
                helperText={errors.email?.message as string}
                disabled={isLoading}
                sx={textFieldSx}
            />
            <TextField
                fullWidth
                label="Username"
                variant="filled"
                {...register("username")}
                error={!!errors.username}
                helperText={errors.username?.message as string}
                disabled={isLoading}
                sx={textFieldSx}
            />
            <TextField
                fullWidth
                label="Password"
                type="password"
                variant="filled"
                {...register("password")}
                error={!!errors.password}
                helperText={errors.password?.message as string}
                disabled={isLoading}
                sx={textFieldSx}
            />
            <TextField
                fullWidth
                label="Confirm Password"
                type="password"
                variant="filled"
                {...register("confirmPassword")}
                error={!!errors.confirmPassword}
                helperText={errors.confirmPassword?.message as string}
                disabled={isLoading}
                sx={textFieldSx}
            />
            <FormControlLabel
                control={
                    <Checkbox
                        {...register("isPremiumMember")}
                        color="secondary"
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
                type="button"
                variant="contained"
                fullWidth
                onClick={() => setOpen(true)}
                sx={buttonSx}
            >
                {eulaAccepted ? 'EULA Accepted' : 'Read & Accept EULA'}
            </Button>

            <Eula
                open={open}
                onClose={() => setOpen(false)}
                onAccept={handleEulaAcceptance}
                colors={{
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
                type="submit"
                variant="contained"
                fullWidth
                size="large"
                disabled={isLoading || !eulaAccepted}
                sx={buttonSx}
            >
                {isLoading ? (
                    <>
                        <CircularProgress size={20} color="inherit" sx={{ mr: 1 }} />
                        Registering...
                    </>
                ) : (
                    'Register'
                )}
            </Button>
        </Stack>
    );
};

export default RegisterSection;
