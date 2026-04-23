import React, { useState, useEffect } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box, Typography, Button, Avatar, Stepper, Step,
    StepLabel, useTheme, CircularProgress, Stack
} from '@mui/material';
import {
    SaveIcon,
    Shield,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSignalR } from '../../context/SignalRContext';
// import PawsPalsMultiSelect from '../../components/Inputs/PawsPalsMultiSelect';
import { GlassOverlay } from '../../components/Widgets/GlassOverlay';
import { usePawsPalsHUD } from '../../context/PawsPalsHUDContext';
import styled from 'styled-components';
// import WalkingPaws from '../../components/Widgets/WalkingPaws';
import UserSection from '../../components/Profile/UserSection';
import PetSection from '../../components/Profile/PetSection';

interface SectionHeaderProps {
    colors: any;
}

const formSchema = z.object({
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    dateOfBirth: z.string().refine((date) => !isNaN(Date.parse(date)),
    { message: "Invalid date format", }),
    zipCode: z.string().regex(/^\d{5}$/, "Zip code must be 5 digits"),
    bio: z.string().max(1000, "Bio cannot exceed 1000 characters"),
    profileImageBase64: z.string().optional(),
    imageMimeType: z.string().optional(),
    //ownerUserName: // being set in the backend
    petName: z.string().min(1, "Pet name is required"),
    animalType: z.string().min(1, "Animal type is required"),
    breed: z.string().min(1, "Animal breed is required"),
    age: z.string().optional(),
    petBio: z.string().max(500).optional(),
    petProfileImageBase64: z.string().optional(),
    petImageMimeType: z.string().optional()
});

//  Infer the type from schema
type FormSchemaType = z.infer<typeof formSchema>;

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

    //  State Management
    const [activeStep, setActiveStep] = useState<number>(0);
    const [isCompleted, setIsCompleted] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string>();
    const [formErrors, setFormErrors] = useState<Partial<Record<keyof typeof FormData, string>>>({});
    const [profileImage, setProfileImage] = useState<string | ArrayBuffer | null>(null);
    const [petProfileImage, setPetProfileImage] = useState<string | ArrayBuffer | null>(null);
    const { notify } = usePawsPalsHUD();

    const methods = useForm<FormSchemaType>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            firstName: "",
            lastName: "",
            dateOfBirth: "",
            zipCode: "",
            bio: "",
            profileImageBase64: "",
            imageMimeType: "",
            petName: "",
            animalType: "",
            breed: "",
            age: "",
            petBio: "",
            petProfileImageBase64: "",
            petImageMimeType: ""
        }
    });

    const { handleSubmit, setValue, watch, trigger, reset } = methods;
    const watchedFirstName = watch("firstName");
    const watchedPetName = watch("petName");
    const watchedPetBio = watch("petBio");

    //  Save Logic: Connecting to .Net
    const onSubmit = async (data: FormSchemaType) => {
        setIsLoading(true);
        const token = localStorage.getItem("pawspals_token");

        try {
            const [userResponse, petResponse] = await Promise.all([
                fetch("/api/user/update", {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(data)
                }),
                fetch("/api/pet/update", {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(data)
                })
            ]);

            if (userResponse.ok && petResponse.ok) {
                setIsCompleted(true);
            }
        } catch (error) {
            console.error("Submission error:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files ? e.target.files[0] : null;
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setProfileImage(reader.result);
                setValue("profileImageBase64", reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handlePetImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files ? e.target.files[0] : null;
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {

                setPetProfileImage(reader.result);
                setValue("petProfileImageBase64", reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    useEffect(() => {
        const fetchProfiles = async () => {
            setIsLoading(true);
            const token = localStorage.getItem("pawspals_token");

            if (!token) return;

            try {
                // Fetch user and pet profiles concurrently
                const [userResponse, petResponse] = await Promise.all([
                    fetch("/api/user", {
                        method: 'GET',
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json'
                        },
                        credentials: 'include'
                    }),
                    fetch("/api/pet", {
                        method: 'GET',
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json'
                        },
                        credentials: 'include'
                    })
                ]);

                let combinedData = {};

                if (userResponse.ok) {
                    const userData = await userResponse.json();
                    combinedData = { ...combinedData, ...userData };
                    setProfileImage(userData.profileImageBase64);
                }

                // Handle pet profile response
                if (petResponse.ok) {
                    const petData = await petResponse.json();
                    combinedData = { ...combinedData, ...petData };
                    setPetProfileImage(petData.petProfileImageBase64);
                }

                reset(combinedData);
                setIsCompleted(true);
            } catch (err) {
                console.error("Profile Hydration Error: ", err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchProfiles();
    }, [reset]);
    //  TODO:   Feature:    create enums for animal types, breeds, etc and load them here
    //  use if/else logic: if dog then show breed (add "heinz 57" breed for a mix breed)
    //  if not dog, allow breed to be a text field for user data entry


    const steps = ['User Profile', 'Pet Profile'];

    return (
        <Box mx="auto" pb={10}>
            <SectionHeader colors={colors}>
                <Box>
                    <Typography
                        variant="h2"
                        fontWeight="bold"
                        color={theme.customColors.brandAccent}
                        sx={{
                            p: 1.5,
                            borderRadius: '6px',
                            cursor: 'pointer',
                            bgcolor: 'rgba(164, 164, 164, 0.05)', // Very faint glass when idle
                            border: '1px solid transparent',
                            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)', // Smooth snap
                        '&:hover': {
                            bgcolor: 'rgba(164, 164, 164, 0.2)',
                            backdropFilter: 'blur(8px)',
                            borderColor: theme.customColors.brandAccent,
                            boxShadow: '0 6px 12px rgba(0, 0, 0, 0.4)', // Hover depth
                            transform: 'translateY(-2px)' // Physically moves the button up!
                        }
                        }}
                    >
                        User Profile
                    </Typography>
                    <Typography
                        variant="caption"
                        color={theme.customColors.brandAccent}
                        sx={{
                            p: 1.5,
                            borderRadius: '6px',
                            cursor: 'pointer',
                            bgcolor: 'rgba(164, 164, 164, 0.05)', // Very faint glass when idle
                            border: '1px solid transparent',
                            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)', // Smooth snap
                        '&:hover': {
                            bgcolor: 'rgba(164, 164, 164, 0.2)',
                            backdropFilter: 'blur(8px)',
                            borderColor: theme.customColors.brandAccent,
                            boxShadow: '0 6px 12px rgba(0, 0, 0, 0.4)', // Hover depth
                            transform: 'translateY(-2px)' // Physically moves the button up!
                            }
                        }}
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
                        <FormProvider {...methods}>
                                {activeStep === 0 && (
                                    <UserSection
                                        profileImage={profileImage}
                                        onImageChange={handleImageChange}
                                    />
                                )}
                                {activeStep === 1 && (
                                    <PetSection
                                        petProfileImage={petProfileImage}
                                        onImageChange={handlePetImageChange}
                                    />
                                )}
                            </FormProvider>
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
                                onClick={handleSubmit(onSubmit)}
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
                                onClick={async () => {

                                    const isStep1Valid = await trigger(["firstName", "lastName", "dateOfBirth", "zipCode"]);
                                    if (isStep1Valid) {
                                        setActiveStep(activeStep + 1);
                                    }
                                }}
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
                            {watchedFirstName} & {watchedPetName}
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
                            {watchedPetBio}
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
