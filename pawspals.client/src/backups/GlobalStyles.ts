import { createGlobalStyle } from 'styled-components';
// We no longer need the explicit 'Theme' import here for the generic

// ARCHITECT'S FIX: Remove the <{ theme: Theme }> generic.
// Styled-components now knows 'theme' is available via the d.ts file.
export const GlobalStyles = createGlobalStyle`
  body {
    transition: background-color 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .paws-panel {
    /* ARCHITECT'S FIX: Use a darker, more opaque glass for the Mint background */
    background: ${props => {
      const isMint = props.theme.customColors.primary[500] === "#6effac";
      const mode = isMint ? 'light' : 'light'; // Fallback logic or use a theme property if available
      if (isMint) return 'rgba(255, 255, 255, 0.4)';
      return mode === 'light' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(20, 26, 24, 0.8)';
    }};
    backdrop-filter: blur(16px);
    border: 1px solid ${props => (props.theme as any).customColors.silver}88; // 88 = 50% opacity hex
    border-radius: 16px;
    box-shadow: ${props => (props.theme as any).customColors.primary[500] === "#6effac"
      ? '0 8px 32px rgba(27, 107, 65, 0.2)'
      : '0 8px 32px rgba(0, 0, 0, 0.1)'};
  }
`;
