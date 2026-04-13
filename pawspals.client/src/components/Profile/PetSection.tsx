import React from 'react';
import { useFormContext } from 'react-hook-form';
import { Box, Divider, Typography, TextField, Avatar, IconButton, useTheme, Stack } from '@mui/material';
import { Camera } from 'lucide-react';
import { GlassOverlay } from '../Widgets/GlassOverlay';
import WalkingPaws from '../Widgets/WalkingPaws';

interface PetSectionProps {
    petProfileImage: string | ArrayBuffer | null;
    onImageChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const PetSection: React.FC<PetSectionProps> = ({ petProfileImage, onImageChange }) => {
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
    backdropFilter: 'blur(10px)',
    boxShadow: '0 8px 12px rgba(0, 0, 0, 0.5)',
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
                    src={typeof petProfileImage === 'string' ? petProfileImage : undefined}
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
                    Pet Profile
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
                    label="Pet Name"
                    variant="filled"
                    {...register("petName")}
                    error={!!errors.petName}
                    helperText={errors.petName?.message?.toString()}
                    sx={textFieldSx}
                />
                <TextField
                    fullWidth
                    label="Animal Type"
                    variant="filled"
                    {...register("animalType")}
                    error={!!errors.animalType}
                    helperText={errors.animalType?.message?.toString()}
                    sx={textFieldSx}
                />
                <TextField
                    fullWidth
                    label="Breed"
                    variant="filled"
                    {...register("breed")}
                    error={!!errors.breed}
                    helperText={errors.breed?.message?.toString()}
                    sx={textFieldSx}
                />
                <TextField
                    fullWidth
                    label="Age"
                    variant="filled"
                    {...register("age")}
                    error={!!errors.age}
                    helperText={errors.age?.message?.toString()}
                    sx={textFieldSx}
                />
                <TextField
                    fullWidth
                    label="Pet Bio"
                    multiline
                    rows={2}
                    variant="filled"
                    {...register("petBio")}
                    error={!!errors.petBio}
                    helperText={errors.petBio?.message?.toString()}
                    sx={textFieldSx}
                />
            </Stack>
            </GlassOverlay>
        </Box>
    );
};

export default PetSection;
