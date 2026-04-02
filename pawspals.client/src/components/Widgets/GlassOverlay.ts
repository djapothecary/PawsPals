import styled from 'styled-components';
import { Box } from '@mui/material';

export const GlassOverlay = styled(Box)`
  background: rgba(255, 255, 255, 0.083);
  backdrop-filter: blur(14px);
  height: 100%;
  width: 100%;
  padding: 20px;
`;