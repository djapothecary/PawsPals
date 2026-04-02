import { styled } from '@mui/material/styles';
import Typography, { type TypographyProps } from '@mui/material/Typography';

// This extends all standard Typography props (variant, align, etc.)
export const GlowingText = styled(Typography)<TypographyProps>(({ theme }) => ({
    // Access your custom colors directly from the theme!
    color: theme.customColors.brandAccent,

    // Create a layered neon glow effect using the same semantic token
    textShadow: `
        0 2px 5px ${theme.customColors.brandAccent},
        0 5px 15px ${theme.customColors.brandAccent},
        0 15px 30px ${theme.customColors.brandAccent}
    `,

    // Optional: Add a smooth transition if the theme mode changes
    transition: 'color 0.3s ease, text-shadow 0.3s ease',
}));
