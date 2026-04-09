import React { useState, useEffect, useRef } from 'react';
import {
    Box,
    Typography,
    TextField,
    IconButton,
    useTheme,
    Avatar,
    Paper,
    Divider
} from 'Amui/material';
import {
    Send,
    Zap,
    History,
    Status
} from 'lucide-react';
import { GlassOverlay } from '../../components/Widgets/GlassOverlay';
import { usePawsPalsHUD } from '../../context/PawsPalsHUDContext';
import { useSignalR } from '../../context/SignalRContext';
import styled from 'styled-components';

const MessageContainer = styled(Box)`
    flex-grow: 1;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 20px;
    padding: 20px;
    &::-webkit-scrollbar { width: 6px; }
    &::-webkit-scrollbar-thumb { background: ${props => props.colors.primary[700]}; border-radius: 10px; }
`;

const PawsPalsChatPage: React.FC = () => {
    const theme = useTheme();
    const colors = theme.customColors;
    const scrollRef = useRef(null);

    const { connection } = useSignalR();
    const { notify } = usePawsPalsHUD();

    const [messages, setMessages] = useState([
        { id: 1, role: 'bella', text: 'Pack online. HI Apoth!  Ready for instructions.', timestamp: new Date().toLocaleTimeString(); }
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isStreaming, setIsStreaming] = useState(false);
    const [isPawsPalsLinkReady, setIsPawsPalsLinkReady] = useState(false);

    const API_URL = "/api/chat/send";
}
