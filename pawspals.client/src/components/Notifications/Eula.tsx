import React, { useState } from 'react';
import {
    Modal,
    Box,
    Typography,
    Checkbox,
    FormControlLabel,
    useTheme,
    Divider
} from '@mui/material';
import { GppGoodOutlined as ShieldIcon } from '@mui/icons-material';
import styled from 'styled-components';

const EulaScrollArea = styled(Box)`
    height: 300px;
    overflow-y: auto;
    padding: 15px;
    background: rgba(0, 0, 0, 0.2);
    border: 1px solid ${props => props.colors?.primary[700] || 'transparent'};
    border-radius: 4px;
    margin-bottom: 20px;

    /* custom scrollbar for the Refinery HUD aesthetic */
    &::-webkit-scrollbar {
        width: 6px;
    }
        &::-webkit-scrollbar-thumb {
        background: ${props => props.colors?.secondary[500]};
        border-radius: 10px;
    }
`;

const ModalContainer = styled(Box)`
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 90%;
    max-width: 600px;
    outline: none;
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
    const [isOpen, setIsOpen] = useState(false);

    const handleCheckBoxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            //  1. Notify the parent that the EULA is Accepted
            onAccept(true);
            //  2. Close the Modal
            onClose();
        }
        setEulaAccepted(e.target.checked);
    }

    return(
        <Modal
            open={open}
            onClose={onClose}
            aria-labelledby="eula-title"
            aria-describedby="eula-description"
        >
            <ModalContainer>
                <Box
                    sx={{
                        position: 'relative',
                        bgcolor: colors.primary[900],
                        borderTop: `2px solid ${colors.secondary[500]}`,
                        borderBottom: `2px solid ${colors.secondary[500]}`,
                        boxShadow: '0 0 30px rgba(0,0,0,0.8)',
                        p: 4,
                    }}
                >
                    <Box display="flex" alignItems="center" gap={2} mb={2}>
                        <ShieldIcon sx={{ color: colors.secondary[500], fontSize: '2rem' }} />
                        <Box>
                            <Typography id="eula-title" variant="h4"
                            // color={colors.silver[100]}
                            fontWeight="bold">
                                PawsPals Agreement
                            </Typography>
                            <Typography variant="caption" color={colors.secondary[500]} sx={{ letterSpacing: '1px' }}>
                                End User Agreement: v1.0
                            </Typography>
                        </Box>
                    </Box>

                    <Divider sx={{ mb: 3, borderColor: colors.primary[700] }} />

                    <EulaScrollArea>
                        <Typography variant="body2"
                            // color={colors.silver[100]}
                            sx={{ lineHeight: 1.8, fontFamily: '"Fira Code", monospace'}}>
                            [TERMS AND CONDITIONS]<br/><br/>
                            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
                            Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
                            Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.
                            Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.<br/><br/>
                            [PROXIMITY AND SINCERITY]<br/>
                            Section 1.1: Users of The Refinery agree to provide high-fidelity telemetry. Any intentional falsification of
                            geospatial data or "Good Faith Deposits" will result in immediate session termination.<br/><br/>
                            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
                            Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
                        </Typography>
                    </EulaScrollArea>

                    {/* Actions */}
                    <Box display="flex" flexDirection="column" gap={2}>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    onChange={handleCheckBoxChange}
                                    sx={{ color: colors.secondary[500], '&.Mui-checked': { color: colors.secondary[500] } }}
                                />
                            }
                            label={
                                <Typography variant="body2"
                                    // color={colors.grey[100]}
                                >
                                    I have reviewed and accept the terms of the PawsPals agreement.
                                </Typography>
                            }
                        />
                    </Box>
                </Box>
            </ModalContainer>
        </Modal>
    );
}

export default EulaModal;
