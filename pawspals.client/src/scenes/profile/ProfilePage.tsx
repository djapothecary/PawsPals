import React, { useState, useEffect } from 'react';
import { Box, Divider, Typography, TextField, Button, Grid2, Avatar, Stepper, Step,
    StepLabel, IconButton, useTheme, CircularProgress, Stack
} from '@mui/material';
import {
    Camera,
    // CircleCheck,
    // Locate,
    // Save,
    SaveIcon,
    Shield,
    // User
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSignalR } from '../../context/SignalRContext';
// import PawsPalsMultiSelect from '../../components/Inputs/PawsPalsMultiSelect';
import { GlassOverlay } from '../../components/Widgets/GlassOverlay';
import { usePawsPalsHUD } from '../../context/PawsPalsHUDContext';
import styled from 'styled-components';

interface SectionHeaderProps {
    colors: any;
}

const SectionHeader = styled(Box)<SectionHeaderProps>`
  border-bottom: 2px solid ${props => props.colors.secondary?.[500] || 'transparent'};
  margin-bottom: 20px;
  padding-bottom: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const ProfilePage: React.FC = () => {
    const theme = useTheme();
    const colors = theme.customColors;
    const navigate = useNavigate();
    // const { connection } = useSignalR();

    //  1.  State Management
    const [activeStep, setActiveStep] = useState<number>(0);
    const [isCompleted, setIsCompleted] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string>();
    const [profileImage, setProfileImage] = useState<string | ArrayBuffer | null>(null);
    const [petProfileImage, setPetProfileImage] = useState<string | ArrayBuffer | null>(null);
    //  I think that there should be a seperate PetProfilePicture
    //  Verify that the entities and DTOs are created to handle this
    const { notify } = usePawsPalsHUD();

    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        dateOfBirth: "",
        zipCode: "",
        bio: "",
        profileImageBase64: "",
        imageMimeType: "",
        //  added additioanl properties for pets
        ownerUserName: "",
        petName: "",
        animalType: "",
        breed: "", //   TODO:   Feature:    consider making this a multiselect
        age: "",
        petBio: "",
        petProfileImageBase64: "",
        petImageMimeType: ""
        //  may need more properties
    });

    //  2.  Save Logic: Connecting to .Net
    const handleSaveProfile = async () => {
        setIsLoading(true);
        const token = localStorage.getItem("pawspals_token");
        const USER_API_URL = "/api/profile/update";

        try {
            const response = await fetch(USER_API_URL, {
                method: 'PUT',
                headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            //  Architect's Debug Trick:
            const contentType = response.headers.get("Content-Type");
            if (!contentType || !contentType.includes("application/json")) {
                const rawError = await response.text();
                console.error("SERVER CRASHED WITH NON-JSON ERROR:", rawError);
                setError("Server Configuration Error.  Check Console");
                return
            }

            if (response.ok) {
                setIsCompleted(true);
                console.log("Telemetry Sync: SUCCESS. Profile Certified.");
            } else {
                console.error("Telemetry Sync: FAILED.");
            }
        } catch (error) {
        console.error("PawsPals Link Error:", error);
        } finally {
        setIsLoading(false);
        }
    };

    //  TODO:   Feature:    use this if changing to PawsPalsMultiSelect
    // const handleChildChange = (name: string, value: string) => {
    //     setFormData({ ...formData, [name]: value });
    // };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files ? e.target.files[0] : null;
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                //  This results in a "data:image/jpeg;base64, ..." string
                setProfileImage(reader.result);
                setFormData({ ...formData, petProfileImageBase64: reader.result as string });
            };
            reader.readAsDataURL(file);
        }
    };

    const handlePetImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files ? e.target.files[0] : null;
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                //  This results in a "data:image/jpeg;base64, ..." string
                setPetProfileImage(reader.result);
                setFormData({ ...formData, profileImageBase64: reader.result as string });
            };
            reader.readAsDataURL(file);
        }
    };

    useEffect(() => {
        const fetchProfile = async () => {
            setIsLoading(true);
            const token = localStorage.getItem("pawspals_token");

            if(!token) return;

            try {
                const response = await fetch("/api/profile", {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    credentials: 'include'
                });

                if (response.ok) {
                    const data  = await response.json();
                    if (!data.isNew) {
                        setFormData({ ...data });
                        setProfileImage(data.profileImageBase64);
                        setIsCompleted(true);
                    }
                }
            } catch (err) {
                console.error("Profile Hydration Error: ", err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchProfile();
    }, []);

    //  TODO:   Feature:    create enums for animal types, breeds, etc and load them here
    //  use if/else logic: if dog then show breed (add "heinz 57" breed for a mix breed)
    //  if not dog, allow breed to be a text field for user data entry

    //  TODO:   Consider breaking each "step section" into components so that this "scene" isn't so massively long

    //  --- USER SECTION ---
    const UserSection = (
        <Box
            display="flex"
            height="auto"
            //width="auto"
            //maxWidth="100%"
            overflow="hidden"
            sx={{ backgroundColor: (theme) => theme.palette.background.default }}
            >
            <GlassOverlay>
                <Box position="relative" display="inline-flex" sx={{ pb: '16px'}}>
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
                        }}>
                            <input
                                hidden
                                accept="image/*"
                                type="file"
                                onChange={handleImageChange}
                            />
                        <Camera />
                    </IconButton>
                </Box>
                <Divider sx={{ m: 2, '&::before, &::after': { borderColor: colors.primary[700] } }}>
                    <Typography
                        variant="caption"
                        color={colors.silver[100]}>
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
                        value={formData.firstName}
                        onChange={(e) => setFormData({ ...formData, firstName: e.target.value})}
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
                        label="Last Name"
                        variant="filled"
                        value={formData.lastName}
                        onChange={(e) => setFormData({ ...formData, lastName: e.target.value})}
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
                        label="Date of Birth"
                        variant="filled"
                        value={formData.dateOfBirth}
                        onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value})}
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
                        label="Zip Code"
                        variant="filled"
                        value={formData.zipCode}
                        onChange={(e) => setFormData({ ...formData, zipCode: e.target.value})}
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
                        label="User Bio"
                        multiline
                        rows={2}
                        variant="filled"
                        value={formData.bio}
                        onChange={(e) => setFormData({ ...formData, bio: e.target.value})}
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
                </Stack>
            </GlassOverlay>
        </Box>
    )

    //  --- PET SECTION ---
    const PetSection = (
        <Box
            display="flex"
            height="auto"
            //width="auto"
            //maxWidth="100%"
            overflow="hidden"
            sx={{ backgroundColor: (theme) => theme.palette.background.default }}
            >
            <GlassOverlay>
                <Box position="relative" display="inline-flex" sx={{ pb: '16px'}}>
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
                        }}>
                            <input
                                hidden
                                accept="image/*"
                                type="file"
                                onChange={handlePetImageChange}
                            />
                        <Camera />
                    </IconButton>
                </Box>
                <Divider sx={{ m: 2, '&::before, &::after': { borderColor: colors.primary[700] } }}>
                    <Typography
                        variant="caption"
                        color={colors.silver[100]}>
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
                        value={formData.petName}
                        onChange={(e) => setFormData({ ...formData, petName: e.target.value})}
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
                        label="Animal Type"
                        variant="filled"
                        value={formData.animalType}
                        onChange={(e) => setFormData({ ...formData, animalType: e.target.value})}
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
                        label="Breed"
                        variant="filled"
                        value={formData.breed}
                        onChange={(e) => setFormData({ ...formData, breed: e.target.value})}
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
                        label="Age"
                        variant="filled"
                        value={formData.age}
                        onChange={(e) => setFormData({ ...formData, age: e.target.value})}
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
                        label="Pet Bio"
                        multiline
                        rows={2}
                        variant="filled"
                        value={formData.petBio}
                        onChange={(e) => setFormData({ ...formData, petBio: e.target.value})}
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
                </Stack>
            </GlassOverlay>
        </Box>
    )

    const steps = ['UserSection', 'PetSection'];

    return (
        <Box mx="auto" pb={10}>
            <SectionHeader colors={colors}>
                <Box>
                    <Typography
                        variant="h2"
                        fontWeight="bold"
                        color={theme.customColors.brandAccent}
                    >
                        User Profile
                    </Typography>
                    <Typography
                        variant="caption"
                        color={theme.customColors.brandAccent}
                    >
                        ID: {localStorage.getItem("pawspals_user_id") || "Pending"}
                    </Typography>
                </Box>
                {isCompleted && <Shield color={theme.customColors.brandAccent} />}
            </SectionHeader>
            <GlassOverlay>
                {!isCompleted ? (
                <Box mx="auto" pb={10}>
                    <Stepper
                        activeStep={activeStep}
                        sx={{
                            mb: 4,
                            '& .MuiStepIcon-root.Mui-active': { color: theme.customColors.primary[500] },
                            '& .MuiStepIcon-root.Mui-completed': { color: theme.customColors.brandAccent }
                        }}
                    >
                        {steps.map((label) => (
                            <Step
                                key={label}
                            >
                                <StepLabel>
                                    <Typography
                                        variant="caption"
                                        color={theme.customColors.brandAccent}
                                    >
                                        {label}
                                    </Typography>
                                </StepLabel>
                            </Step>
                        ))}
                    </Stepper>

                    <Box minHeight="280px">
                        {activeStep === 0 && UserSection}
                        {activeStep === 1 && PetSection}
                    </Box>

                    <Box
                        display="flex"
                        justifyContent="space-between"
                        mt={4}
                    >
                        <Button
                            disabled={activeStep === 0 || isLoading}
                            onClick={() => setActiveStep(activeStep - 1)}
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
                            Back
                        </Button>
                        {activeStep === steps.length - 1 ? (
                            <Button
                                variant="contained"
                                startIcon={
                                    isLoading ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />
                                }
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
                                onClick={handleSaveProfile}
                                disabled={isLoading}
                            >
                                Save Profile
                            </Button>
                        ) : (
                            <Button
                                variant="contained"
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
                                onClick={() => setActiveStep(activeStep + 1)}
                            >
                                Next
                            </Button>
                        )}
                    </Box>
                </Box>
                ) : (
                <Box textAlign="center" py={4}>
                    <Stack
                        direction="row"
                        spacing={1}
                        sx={{
                            justifyContent: "space-evenly",
                            alignItems: "center",
                        }}
                    >
                        <Avatar
                            src={typeof profileImage === 'string' ? profileImage : undefined}
                            sx={{
                                width: 120,
                                height: 120,
                                mx: 'auto',
                                border: `1px solid ${theme.customColors.brandAccent}`,
                                mb: 2
                            }}
                        />
                        <Avatar
                            src={typeof petProfileImage === 'string' ? petProfileImage : undefined}
                            sx={{
                                width: 120,
                                height: 120,
                                mx: 'auto',
                                border: `1px solid ${theme.customColors.brandAccent}`,
                                mb: 2
                            }}
                        />
                    </Stack>
                    <Box textAlign="center" py={4}>
                        <Typography
                            variant="h3"
                            color={theme.customColors.brandAccent}
                        >
                            {formData.firstName} {formData.petName}
                        </Typography>
                        <Typography
                            variant="h6"
                            color={theme.customColors.brandAccent}
                            gutterBottom
                        >
                            Status: Ready for Walkies!
                        </Typography>
                        <Typography
                            variant="body1"
                            sx={{
                                maxWidth: '500px',
                                mx: 'auto',
                                mb: 4,
                                color: theme.customColors.brandAccent
                            }}
                        >
                            {formData.petBio}
                        </Typography>
                    </Box>

                    <Box display="flex" justifyContent="center" gap={2}>
                        <Button
                            variant="outlined"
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
                            onClick={() => setIsCompleted(false)}
                        >
                            Edit Profile
                        </Button>
                        <Button
                            variant="contained"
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
                            onClick={() => navigate('/')}
                        >
                            Go To Dashboard
                        </Button>
                    </Box>
                </Box>
                )}
            </GlassOverlay>
        </Box>
    );
};

export default ProfilePage;

