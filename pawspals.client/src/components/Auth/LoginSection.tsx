import React from 'react';
import { useFormContext } from 'react-hook-form';
import { Divider, TextField, Button, Stack, useTheme, CircularProgress } from '@mui/material';

interface LoginSectionProps {
    isLoading: boolean;
}

const LoginSection: React.FC<LoginSectionProps> = ({ isLoading }) => {
    const theme = useTheme();
    const colors = theme.customColors;
    const { register, formState: { errors }, handleSubmit } = useFormContext();

    const textFieldSx = {
        bgcolor: 'rgba(164, 164, 164, 0.2)',
        backdropFilter: 'blur(10px)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)',
    };

    const buttonSx = {
        py: 1.5,
        color: colors.primary[900],
        fontWeight: 800,
        '&:hover': {
            bgcolor: colors.secondary[400],
        },
        bgcolor: 'rgba(164, 164, 164, 0.2)',
        backdropFilter: 'blur(10px)',
        border: `1px solid ${colors.primary[400]}`,
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)'
    };

    return (
        <Stack
            direction="column"
            spacing={3}
            sx={{
                justifyContent: "space-around",
                alignItems: "stretch",
            }}
        >
            <TextField
                fullWidth
                label="Username"
                type="text"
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
                disabled={isLoading}
                sx={buttonSx}
            >
                {isLoading ? (
                    <>
                        <CircularProgress size={20} color="inherit" sx={{ mr: 1 }} />
                        Logging in...
                    </>
                ) : (
                    'Login'
                )}
            </Button>
        </Stack>
    );
};

export default LoginSection;
