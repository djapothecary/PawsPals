import React from 'react';
import { useFormContext } from 'react-hook-form';
import {
    Box,
    Divider,
    Typography,
    TextField,
    Avatar,
    IconButton,
    useTheme,
    Stack
} from '@mui/material';
import { Camera } from 'lucide-react';
import { GlassOverlay } from '../Widgets/GlassOverlay';
import WalkingPaws from '../Widgets/WalkingPaws';

interface UserSectionProps {
    profileImage: string | ArrayBuffer | null;
    onImageChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const UserSection: React.FC<UserSectionProps> = ({ profileImage, onImageChange }) => {
    const theme = useTheme();
    const colors = theme.customColors;
    const { register, formState: { errors } } = useFormContext();

    const textFieldSx = {
        color: theme.customColors.brandAccent,
        '&:hover': {
            bgcolor: theme.customColors.primary[500],
            color: theme.customColors.secondary[100]
        },
        bgcolor: 'rgba(164, 164, 164, 0.2)',
        backdropFilter: 'blur(10px',
        boxShadow: '0 9px 12px rgba(0, 0, 0, 0.5',
    };

    return (
        <Box
            display="flex"
            height="auto"
            overflow="hidden"
            sx={{ backgroundColor: (theme) => theme.palette.background.default }}
        >
            <GlassOverlay>
                <WalkingPaws />
                <Box position="relative" display="inline-flex" sx={{ pb: '16px' }}>
                    <Avatar
                        src={typeof profileImage === 'string' ? profileImage : undefined}
                        sx={{
                        width: 100,
                        height: 100,
                        border: `2px solid ${theme.customColors.brandAccent}`
                        }}
                    />
                    <IconButton
                        color="secondary"
                        component="label"
                        sx={{
                        position: 'absolute',
                        bottom: 0,
                        right: 0,
                        bgcolor: theme.customColors.brandAccent
                        }}
                    >
                        <input
                        hidden
                        accept="image/*"
                        type="file"
                        onChange={onImageChange}
                        />
                        <Camera />
                    </IconButton>
                </Box>
                <Divider sx={{ m: 2, '&::before, &::after': { borderColor: colors.primary[700] } }}>
                    <Typography
                        variant="caption"
                        color={colors.silver[100]}
                    >
                        User Profile
                    </Typography>
                </Divider>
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
                        label="First Name"
                        variant="filled"
                        {...register("firstName")}
                        error={!!errors.firstName}
                        helperText={errors.firstName?.message?.toString()}
                        sx={textFieldSx}
                    />
                    <TextField
                        fullWidth
                        label="Last Name"
                        variant="filled"
                        {...register("lastName")}
                        error={!!errors.lastName}
                        helperText={errors.lastName?.message?.toString()}
                        sx={textFieldSx}
                    />
                    <TextField
                        fullWidth
                        label="Date of Birth"
                        type="date"
                        variant="filled"
                        {...register("dateOfBirth")}
                        error={!!errors.dateOfBirth}
                        helperText={errors.dateOfBirth?.message?.toString()}
                        sx={textFieldSx}
                    />
                    <TextField
                        fullWidth
                        label="Zip Code"
                        variant="filled"
                        {...register("zipCode")}
                        error={!!errors.zipCode}
                        helperText={errors.zipCode?.message?.toString()}
                        sx={textFieldSx}
                    />
                    <TextField
                        fullWidth
                        label="User Bio"
                        multiline
                        rows={2}
                        variant="filled"
                        {...register("bio")}
                        error={!!errors.bio}
                        helperText={errors.bio?.message?.toString()}
                        sx={textFieldSx}
                    />
                </Stack>
            </GlassOverlay>
        </Box>
    );
};

export default UserSection;