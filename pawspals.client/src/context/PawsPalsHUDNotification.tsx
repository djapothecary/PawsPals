import {
    Snackbar,
    Box,
    Typography,
    Slide,
    IconButton
} from '@mui/material';
import {
    MessageCircleX,
    TriangleAlert,
    Zap
} from 'lucide-react';
import { useTheme } from '@mui/material/styles';
import styled from 'styled-components';

interface HUDContainerProps {
    severity: 'success' | 'error';
    brandColor: string;
}

const HUDContainer = styled(Box)<HUDContainerProps>`
  background: ${(props) => props.severity === 'error' ? 'rgba(139, 0, 0, 0.9)' : 'rgba(0, 66, 37, 0.95)'};
  border: 1px solid ${(props) => props.brandColor};
  border-left: 5px solid ${(props) => props.brandColor};
  backdrop-filter: blur(10px);
  padding: 16px;
  min-width: 300px;
  box-shadow: 0 0 20px rgba(0,0,0,0.5);
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

interface PawsPalsHudNotificationProps {
    alert: {
        open: boolean;
        severity: 'success' | 'error';
        title: string;
        message: string;
    };
    onClose: () => void;
}

const PawsPalsHudNotification: React.FC<PawsPalsHudNotificationProps> = ({ alert, onClose}) => {
    const theme = useTheme();
    const colors = theme.customColors;

    return (
        <Snackbar
            open={alert.open}
            autoHideDuration={6000}
            onClose={onClose}
            anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            TransitionComponent={(props) => <Slide {...props} direction="left" />}
        >
            <HUDContainer
                brandColor={theme.customColors.brandAccent}
                severity={alert.severity}
            >
                <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                >
                    <Box
                        display="flex"
                        alignItems="center"
                        gap={1}
                    > {/* This Box maybe redundant or replaced with Stack */}
                        {alert.severity === 'error' ? (
                            <TriangleAlert size={24} color={colors.secondary[500]} />
                        ) : (
                            <Zap size={24} color={colors.secondary[500]} />
                        )}
                        <Typography
                            variant="caption"
                            sx={{
                                fontWeight: 800,
                                letterSpacing: `2px`,
                                color: colors.secondary[500]
                            }}>
                            {alert.title}
                        </Typography>
                    </Box>
                    <IconButton
                        size="small"
                        onClick={onClose}
                        sx={{
                            color: colors.secondary[500]
                        }}>
                        <MessageCircleX size={20} />
                    </IconButton>
                </Box>
                <Typography
                    variant="body2"
                    sx={{
                        fontFamily: '"Playfair Display", serif',
                        color: theme.customColors.brandAccent
                    }}>
                        {alert.message}
                    </Typography>
            </HUDContainer>
        </Snackbar>
    );
};

export default PawsPalsHudNotification;
