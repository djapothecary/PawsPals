import React, { useState, useEffect, useRef } from 'react';
import {
    Box,
    Typography,
    TextField,
    IconButton,
    useTheme,
    Avatar,
    Paper,
    Divider
} from '@mui/material';
import {
    Send,
    Zap,
    History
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
    &::-webkit-scrollbar-thumb {
        background: ${props => (props.theme as any).customColors?.primary[700] || 'inherit'};
        border-radius: 10px;
    }
`;

const PawsPalsChatPage: React.FC = () => {
    const theme = useTheme();
    const colors = theme.customColors;
    const scrollRef = useRef<HTMLDivElement>(null);

    const { connection } = useSignalR();
    const { notify } = usePawsPalsHUD();

    interface ChatMessage {
        id: string | number;
        role: string;
        text: string;
        timestamp: string;
    }

    const [messages, setMessages] = useState<ChatMessage[]>([
        { id: 'init-1', role: 'assistant', text: 'Pack online. Hi Apoth!  Ready for instructions.', timestamp: new Date().toLocaleTimeString() }
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isStreaming, setIsStreaming] = useState(false);
    const [isPawsPalsLinkReady, setIsPawsPalsLinkReady] = useState(false);

    const API_URL = "api/chat/send";

    //  Auto-scroll logic
    useEffect(() => {
        if (scrollRef.current)
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, [messages]);

    //  Attach Chat-specific listeners to global connection
    useEffect(() => {
        //  gaurd against a null connection (e.g., during initial handshake)
        if (!connection) return;

        //  Local handler for connection state changes
        const syncState = () => {
            if (connection.state === "Connected") {
                setIsPawsPalsLinkReady(true);
            } else {
                setIsPawsPalsLinkReady(false);
            }
        };

        //  run once on mount
        syncState();

        //  Attach Listeners
        connection.on("ReceiveToken", (token) => {
            setIsStreaming(true);
            setMessages(prev => {
                const newMessages = [...prev];
                const lastIndex = newMessages.length - 1;
                if (newMessages[lastIndex] && newMessages[lastIndex].role === "assistant") {
                    newMessages[lastIndex] = {
                        ...newMessages[lastIndex],
                        text: newMessages[lastIndex].text + token
                    };
                }
                return newMessages;
            });
        });

        connection.on("ChatCompleted", () => {
            setIsStreaming(false);
            console.log("PawsPals Link: Leashed up!"); // consider some other silly/playfully terms

            setMessages(prev => {
                const newMessages = [...prev];
                const lastIndex = newMessages.length - 1;

                if (newMessages[lastIndex] && newMessages[lastIndex].role === "assistant") {
                    newMessages[lastIndex] = {
                        ...newMessages[lastIndex],
                        timestamp: new Date().toLocaleTimeString()
                    };
                }
                return newMessages;
            });
        });

        connection.on("ReceiveError", (error) => {
            setIsStreaming(false);
            notify(error, "error", "Look! A Squirrel!"); // using a squirrel as they easily distract dogs...
        });

        //  Cleanup Logic
        return () => {
            connection.off("ReceiveToken");
            connection.off("ChatCompleted");
            connection.off("ReceiveError");
        };
    }, [connection, notify]);   // including notify in dependencies for stability

    const sendMessage = async (e) => {
        if (e)
            e.preventDefault();

        //  1.  Forensic check: Log the connection state
        console.log("PAWSPALS_LINK_STATUS:", connection?.state);
        console.log("CONNECTION_ID:", connection?.connectionId);

        //  Architect's diagnostic: Log the state before the gaurd
        console.log("PAWSPALS_TELEMETRY:", {
            state: connection?.state,
            isStreaming: isStreaming,
            inputLength: inputValue.trim().length
        });

        // if the connection dropped after the first message, attempt to restart it
        if (connection?.state === "Disconnected") {
            console.warn("PAWSPALS_LINK_LOST: Attempting manual recovery ...");
            try {
                await connection.start();
            } catch (err) {
                notify("Neural Link Severed.  Please refresh.", "error", "LINK_CRITICAL");
                return;
            }
        }

        if (!connection || connection.state !== "Connected") {
            notify("Meural Link establishing... please standby.", undefined, "SYSTEM_LINK");
            return;
        }

        if (connection?.state !== "Connected") {
            notify("Neural Link synchronizing...", undefined, "SYSTEM_LINK");
            return;
        }

        if (!inputValue.trim() || isStreaming) return;

        const userMessage = {
            id: crypto.randomUUID(),
            role: "User",
            text: inputValue,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        const pawspalsPlaceholder = {
            id: crypto.randomUUID(),
            role: "assistant",
            text: "",
            timestamp: "Syncing..."
        };

        setMessages(prev => [...prev, userMessage, pawspalsPlaceholder]);
        setInputValue("");

        const payload = {
            connectionId: connection.connectionId, // SignalR provides this natively!
            content: inputValue
        };

        console.log("TRANSMITTING_DATA_PACKET:", payload);

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${localStorage.getItem("pawspals_token")}`
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                setIsStreaming(false);  //  Release the lock if the API rejects the request
                const errorText = await response.text();
                console.error("PAWSPAL_REJECTION_DETAILS:", errorText);
                notify("PawsPals rejected the handshake. Check controller logs", "error", "LINK_ERROR");
            }
        } catch (error) {
            console.error("Error triggering PawsPals:", error); // should this be Refinery or Bella instead?
            setIsStreaming(false);
            //  should the text in message be Bella or Refinery?
            setMessages(prev => [ ...prev, { role: "pawspals", text: "Refinery Connection Error: System unreachable.", id: Date.now(), timestamp: new Date().toLocaleTimeString() }]);
            notify("Refinery Connection Interrupted", "error", "SYSTEM_FAILURE");
        }
    };

    return (
        <Box display="flex" height="80vh" gap={2}>
            {/* HISTORY SIDEBAR */}
            <Box sx={{ width: '280px', display: { xs: 'none', lg: 'block' } }}>
                <GlassOverlay sx={{ p: 2 }}>
                    <Box display="flex" alignItems="center" gap={1} mb={2}>
                        <History color={theme.customColors.brandAccent} />
                        <Typography variant="h6" color={theme.customColors.brandAccent}>Pack Hisotry</Typography>
                    </Box>
                    <Divider sx={{ mb: 2, borderColor: theme.customColors.brandAccent }} />
                    <Box display="flex" flexDirection="column" gap={1}>
                        {['Sample Demo data 1', 'Sample Demo data 2'].map(item => (
                            <Typography
                                key={item}
                                variant="caption"
                                sx={{
                                    p: 1.5,
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    bgcolor: 'rgba(164, 164, 164, 0.05)', // Very faint glass when idle
                                    border: '1px solid transparent',
                                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)', // Smooth snap
                                    '&:hover': {
                                        bgcolor: 'rgba(164, 164, 164, 0.2)',
                                        backdropFilter: 'blur(8px)',
                                        borderColor: theme.customColors.brandAccent,
                                        boxShadow: '0 6px 12px rgba(0, 0, 0, 0.4)', // Hover depth
                                        transform: 'translateY(-2px)' // Physically moves the button up!
                                    }
                                }}
                                >
                                {item}
                            </Typography>
                        ))}
                    </Box>
                </GlassOverlay>
            </Box>

            {/* ACTIVE PawsPals Link */}
            <GlassOverlay sx={{ display: 'flex', flexDirection: 'column', p: 0 }}>
                <Box
                    sx={{
                        p: 2,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        borderBottom: `1px solid ${theme.customColors.brandAccent}`
                    }}>
                    <Box
                        display="flex"
                        alignItems="center"
                        gap={2}
                    >
                        {/* <Status color={ isPawsPalsLinkReady ? '#4caf50' : theme.customColors.brandAccent} /> */}
                        <Typography
                            variant="h5"
                            color={theme.customColors.brandAccent}
                            fontWeight="bold"
                        >
                            PawsPals Connections: PawsPals_v1.0
                        </Typography>
                    </Box>
                    <Typography
                        variant="caption"
                        color={theme.customColors.brandAccent}
                        sx={{
                            p: 1.5,
                            borderRadius: '6px',
                            cursor: 'pointer',
                            bgcolor: 'rgba(164, 164, 164, 0.05)', // Very faint glass when idle
                            border: '1px solid transparent',
                            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)', // Smooth snap
                            '&:hover': {
                                bgcolor: 'rgba(164, 164, 164, 0.2)',
                                backdropFilter: 'blur(8px)',
                                borderColor: theme.customColors.brandAccent,
                                boxShadow: '0 6px 12px rgba(0, 0, 0, 0.4)', // Hover depth
                                transform: 'translateY(-2px)' // Physically moves the button up!
                            }
                        }}
                    >
                        {isPawsPalsLinkReady ? "ENCRYPTED_STREAM_ACTIVE" : "ESTABLISHING_LINK..."}
                    </Typography>
                </Box>

                <MessageContainer
                    colors={colors}
                    ref={scrollRef}>
                    {messages.map((msg) => (
                        <Box
                            key={msg.id}
                            sx={{
                                alignSelf: msg.role === 'assistant' ? 'flex-start' : 'flex-end',
                                maxWidth: '80%',
                                display: 'flex',
                                gap: 1.5,
                                flexDirection: msg.role === 'assistant' ? 'row' : 'row-reverse'
                            }}
                        >
                            <Avatar
                                sx={{
                                    bgcolor: msg.role === 'assistant' ? theme.customColors.primary[500] : theme.customColors.secondary[500],
                                    width: 32,
                                    height: 32
                                }}
                            >
                                {msg.role === 'assistant' ? <Zap color={theme.customColors.brandAccent} /> : 'D'}
                            </Avatar>
                            <Box>
                                <Paper
                                    sx={{
                                        p: 2,
                                        // Assistant gets a dark green tint, User gets the standard grey glass
                                        bgcolor: msg.role === 'assistant' ? 'rgba(0, 66, 37, 0.4)' : 'rgba(164, 164, 164, 0.2)',
                                        backdropFilter: 'blur(10px)', // The glass effect
                                        border: `1px solid ${msg.role === 'assistant' ? theme.customColors.secondary[500] : theme.customColors.primary[500]}`,
                                        borderRadius: '8px', // Slightly rounder edges look better with glass
                                        boxShadow: '0 8px 16px rgba(0, 0, 0, 0.4)', // The depth!
                                        fontFamily: msg.role === 'assistant' ? '"Playfair", monospace' : 'inherit'
                                    }}

                                >
                                    <Typography
                                        variant="body1"
                                        color={theme.customColors.brandAccent}
                                    >
                                        {msg.text}
                                    </Typography>
                                </Paper>
                                <Typography
                                    variant="caption"
                                    color={theme.customColors.brandAccent}
                                    sx={{
                                        mt: 0.5,
                                        display: 'block',
                                        textAlign: msg.role === 'assistant' ? 'left' : 'right'
                                    }}
                                >
                                    {msg.timestamp}
                                </Typography>
                            </Box>
                        </Box>
                    ))}
                </MessageContainer>

                <Box
                    sx={{
                        p: 2,
                        borderTop: `1px solid ${theme.customColors.brandAccent}`
                    }}
                >
                    <TextField
                        autoComplete="off"
                        fullWidth
                        placeholder={isPawsPalsLinkReady ? "Sending Command..." : "Establishing PawsPals Link..."}
                        variant="filled"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyUp={(e) => e.key === 'Enter' && sendMessage(e)}
                        InputProps={{
                            disableUnderline: true,
                            endAdornment: (
                                <IconButton
                                    onClick={sendMessage}
                                    sx={{
                                        color: theme.customColors.secondary[500]
                                    }}
                                >
                                    <Send />
                                </IconButton>
                            )
                        }}
                        sx={{
                            // Match the LoginSection glass
                            bgcolor: 'rgba(164, 164, 164, 0.2)',
                            backdropFilter: 'blur(10px)',
                            borderRadius: '8px',
                            border: `1px solid ${theme.customColors.primary[700]}`,
                            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5)', // Heavy shadow anchors it to the bottom
                            transition: 'all 0.2s ease',
                            '&:hover, &:focus-within': {
                                borderColor: theme.customColors.brandAccent,
                                bgcolor: 'rgba(164, 164, 164, 0.3)', // Slightly brighter on focus
                            },
                            '& .MuiInputBase-input': {
                                color: theme.customColors.silver,
                                fontFamily: '"Playfair", monospace',
                                p: 2 // A little extra padding feels premium
                            }
                        }}

                    />
                </Box>
            </GlassOverlay>
        </Box>
    );
};

export default PawsPalsChatPage;
