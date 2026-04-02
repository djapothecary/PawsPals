import { Box, useTheme } from '@mui/material';
import { PawPrint } from 'lucide-react';

const WalkingPaws: React.FC = () => {
    const theme = useTheme();
    // Use a muted/dark primary color so it looks like a subtle watermark
    const pawColor = theme.customColors.primary[700];
    // const pawColor = theme.customColors.brandAccent;

    // The "Gait" Map: Simulating a dog walking from the bottom-left to top-right
    const steps =[
        { id: 1, left: '10%', bottom: '10%', rotate: '15deg', opacity: 0.05 }, // Back Right
        { id: 2, left: '18%', bottom: '25%', rotate: '35deg', opacity: 0.10 }, // Front Right
        { id: 3, left: '12%', bottom: '40%', rotate: '10deg', opacity: 0.15 }, // Back Left
        { id: 4, left: '20%', bottom: '55%', rotate: '30deg', opacity: 0.20 }, // Front Left
        { id: 5, left: '15%', bottom: '70%', rotate: '15deg', opacity: 0.25 }, // Back Right
        { id: 6, left: '24%', bottom: '85%', rotate: '35deg', opacity: 0.30 }, // Front Right
    ];

    return (
        <Box
            sx={{
                position: 'absolute',
                top: 0, left: 0, right: 0, bottom: 0,
                overflow: 'hidden',
                zIndex: -1,           // Push it completely behind the UI cards
                pointerEvents: 'none' // CRITICAL: Prevents the invisible boxes from blocking button clicks!
            }}
        >
            {steps.map((step) => (
                <Box
                    key={step.id}
                    sx={{
                        position: 'absolute',
                        left: step.left,
                        bottom: step.bottom,
                        transform: `rotate(${step.rotate})`,
                        opacity: step.opacity,
                        color: pawColor,
                        transition: 'all 0.5s ease-in-out'
                    }}
                >
                    <PawPrint size={64} /> {/* Adjust size for bigger/smaller dogs! */}
                </Box>
            ))}
        </Box>
    );
};

export default WalkingPaws;
