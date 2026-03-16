import 'styled-components';
import { Theme } from '@mui/material/styles';

declare module 'styled-components' {
  // ARCHITECT'S FIX: This "re-binds" the styled-components theme
  // to your hardened MUI Theme definition.
  export type DefaultTheme = Theme
}
