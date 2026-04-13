import { createGlobalStyle } from 'styled-components';
import type { Theme } from '@mui/material/styles';

// Remove the strict <{ theme: Theme }> typing trick, just let styled-components handle it
export const GlobalStyles = createGlobalStyle`
  body {
    transition: background-color 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .paws-panel {
    background: ${props => {
      const theme = props.theme as Theme;
      const isMint = theme.custom.modeName === 'mint';

      if (isMint) return 'rgba(20, 30, 25, 0.8)'; // Inverted/Darker mint panel
      return theme.palette.mode === 'light'
        ? 'rgba(255, 255, 255, 0.7)'
        : 'rgba(20, 26, 24, 0.8)';
    }};
    backdrop-filter: blur(16px);
    border: 1px solid ${props => (props.theme as Theme).customColors.silver}88;
    border-radius: 16px;
    box-shadow: ${props => (props.theme as Theme).custom.modeName === 'mint'
      ? '0 8px 32px rgba(110, 255, 172, 0.1)' // Mint glow shadow
      : '0 8px 32px rgba(0, 0, 0, 0.1)'};
  }

  .paws-panel {
    position: relative;
    overflow: hidden;

    &::before {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: inherit;
      padding: 1px;
      background: linear-gradient(
        135deg,
        ${props => (props.theme as Theme).customColors.primary[500]}20,
        ${props => (props.theme as Theme).customColors.secondary[500]}20
      );
      -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      -webkit-mask-composite: xor;
      mask-composite: exclude;
      pointer-events: none;
      opacity: 0.5;
    }
  }
`;
