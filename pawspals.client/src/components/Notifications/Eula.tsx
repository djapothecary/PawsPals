import React, { useState } from 'react';
import { useFormContext } from 'react-hook-form';
import {
    Modal,
    Box,
    Typography,
    Checkbox,
    FormControlLabel,
    useTheme,
    Divider,
    Button
} from '@mui/material';
import { GppGoodOutlined as ShieldIcon } from '@mui/icons-material';
import styled from 'styled-components';
import type { Theme } from '@mui/material/styles';

const ModalContainer = styled(Box)`
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 90%;
    max-width: 600px;
    outline: none;
`;

const EulaScrollArea = styled(Box)<{ theme: Theme }>`
    height: 300px;
    overflow-y: auto;
    padding: 16px;
    background: ${props => {
        const isMint = (props.theme as Theme).customColors.primary[500] === "#6effac";
        return isMint
            ? 'rgba(255, 255, 255, 0.2)'
            : ((props.theme as Theme).palette.mode === 'dark'
                ? 'rgba(0, 0, 0, 0.3)'
                : 'rgba(0, 0, 0, 0.05)');
    }};
    border: 1px solid ${props => {
        const isMint = (props.theme as Theme).customColors.primary[500] === "#6effac";
        return isMint
            ? 'rgba(77, 43, 37, 0.3)'
            : ((props.theme as Theme).palette.mode === 'dark'
                ? 'rgba(255, 255, 255, 0.1)'
                : 'rgba(0, 0, 0, 0.08)');
    }};
    border-radius: 8px;
    margin-bottom: 20px;
    backdrop-filter: blur(8px);

    &::-webkit-scrollbar {
        width: 8px;
    }

    &::-webkit-scrollbar-track {
        background: transparent;
    }

    &::-webkit-scrollbar-thumb {
        background: ${props => (props.theme as Theme).customColors.primary[500]};
        border-radius: 4px;
        opacity: 0.5;

        &:hover {
            opacity: 0.8;
        }
    }
`;

interface EulaModalProps {
    open: boolean;
    onClose: () => void;
    onAccept: (accepted: boolean) => void;
    colors: {
        primary: { [key: number]: string };
        secondary: { [key: number]: string };
    };
}

const EulaModal: React.FC<EulaModalProps> = ({ open, onClose, onAccept }) => {
    const theme = useTheme();
    const colors = theme.customColors;
    const [eulaAccepted, setEulaAccepted] = useState(false);
    const { setValue, watch } = useFormContext() || {};

    const watchedEulaAccepted = watch?.("eulaAccepted") || false;

    const handleCheckBoxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setEulaAccepted(true);
            if (setValue) {
                setValue("eulaAccepted", true);
            }
            onAccept(true);
            onClose();
        } else {
            setEulaAccepted(false);
            if (setValue) {
                setValue("eulaAccepted", false);
            }
        }
    };

    const isMint = theme.palette.mode === 'light' && colors.primary[500] === "#6effac";

    const modalBoxSx = {
        position: 'relative',
        bgcolor: (theme: Theme) => isMint
            ? '#A1FFCD'
            : (theme.palette.mode === 'dark' ? '#111513' : '#F4FBF8'),
        borderTop: `2px solid ${colors.secondary[500]}`,
        borderBottom: `2px solid ${colors.secondary[500]}`,
        border: `1px solid ${isMint ? 'rgba(77, 43, 37, 0.2)' : theme.palette.divider}`,
        boxShadow: theme.palette.mode === 'dark'
            ? '0 16px 48px rgba(0, 0, 0, 0.6)'
            : '0 16px 48px rgba(0, 0, 0, 0.15)',
        borderRadius: '12px',
        p: 4,
        backdropFilter: 'blur(8px)',
    };

    const buttonSx = {
        py: 1.5,
        color: colors.brandAccent,
        fontWeight: 800,
        '&:hover': {
            bgcolor: colors.primary[500],
            color: colors.secondary[100]
        },
        bgcolor: 'rgba(164, 164, 164, 0.2)',
        backdropFilter: 'blur(10px)',
        border: `1px solid ${colors.brandAccent}`,
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)',
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
    };

    return (
        <Modal
            open={open}
            onClose={onClose}
            aria-labelledby="eula-title"
            aria-describedby="eula-description"
            sx={{
                backdropFilter: 'blur(4px)',
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
            }}
        >
            <ModalContainer>
                <Box sx={modalBoxSx}>
                    {/* Header */}
                    <Box display="flex" alignItems="center" gap={2} mb={3}>
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: 40,
                                height: 40,
                                borderRadius: '8px',
                                background: `linear-gradient(135deg, ${colors.primary[500]} 0%, ${colors.secondary[500]} 100%)`,
                                boxShadow: `0 4px 12px ${colors.primary[500]}40`,
                            }}
                        >
                            <ShieldIcon sx={{ color: '#ffffff', fontSize: '1.5rem' }} />
                        </Box>
                        <Box>
                            <Typography
                                id="eula-title"
                                variant="h3"
                                fontWeight="bold"
                                sx={{
                                    fontSize: '1.25rem',
                                    color: isMint ? colors.brown[900] : colors.brown[700],
                                }}
                            >
                                PawsPals Agreement
                            </Typography>
                            <Typography
                                variant="caption"
                                sx={{
                                    color: colors.secondary[500],
                                    letterSpacing: '1px',
                                    fontWeight: 600,
                                }}
                            >
                                End User Agreement: v1.0
                            </Typography>
                        </Box>
                    </Box>

                    <Divider
                        sx={{
                            mb: 3,
                            borderColor: isMint
                                ? 'rgba(77, 43, 37, 0.2)'
                                : theme.palette.divider,
                        }}
                    />

                    {/* Scrollable Content */}
                    <EulaScrollArea theme={theme}>
                        <Typography
                            id="eula-description"
                            variant="body2"
                            sx={{
                                lineHeight: 1.8,
                                color: isMint ? colors.brown[900] : 'text.primary',
                            }}
                        >
                            <strong>[TERMS AND CONDITIONS]</strong><br /><br />
                            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
                            Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
                            Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.
                            Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.<br /><br />
                            <strong>[PROXIMITY AND SINCERITY]</strong><br />
                            Section 1.1: Users of PawsPals agree to provide high-fidelity telemetry. Any intentional falsification of
                            geospatial data or "Good Faith Deposits" will result in immediate session termination.<br /><br />
                            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
                            Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
                            Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.<br /><br />
                            <strong>[LIABILITY WAIVER]</strong><br />
                            Section 2.0: PawsPals is provided "as-is" without warranties of any kind. Users assume all responsibility for their use of the platform.
                        </Typography>
                    </EulaScrollArea>

                    {/* Actions */}
                    <Box display="flex" flexDirection="column" gap={2}>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={watchedEulaAccepted || eulaAccepted}
                                    onChange={handleCheckBoxChange}
                                    sx={{
                                        color: colors.secondary[500],
                                        '&.Mui-checked': {
                                            color: colors.secondary[500],
                                        },
                                        transition: 'all 0.2s ease',
                                    }}
                                />
                            }
                            label={
                                <Typography
                                    variant="body2"
                                    sx={{
                                        color: isMint ? colors.brown[900] : 'text.primary',
                                        fontWeight: 600,
                                    }}
                                >
                                    I have reviewed and accept the terms of the PawsPals agreement.
                                </Typography>
                            }
                        />

                        <Box display="flex" gap={2} mt={2}>
                            <Button
                                variant="outlined"
                                fullWidth
                                onClick={onClose}
                                sx={{
                                    py: 1.5,
                                    color: colors.brandAccent,
                                    fontWeight: 800,
                                    '&:hover': {
                                        bgcolor: theme.palette.mode === 'dark'
                                            ? 'rgba(255,255,255,0.1)'
                                            : 'rgba(0,0,0,0.05)',
                                    },
                                    border: `1px solid ${colors.brandAccent}`,
                                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                                }}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="contained"
                                fullWidth
                                disabled={!watchedEulaAccepted && !eulaAccepted}
                                onClick={() => {
                                    if (watchedEulaAccepted || eulaAccepted) {
                                        onClose();
                                    }
                                }}
                                sx={buttonSx}
                            >
                                Accept & Continue
                            </Button>
                        </Box>
                    </Box>
                </Box>
            </ModalContainer>
        </Modal>
    );
};

export default EulaModal;
