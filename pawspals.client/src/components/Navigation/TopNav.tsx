import React from 'react';
import { Box, IconButton, InputBase, Tooltip, Typography, useTheme, Divider } from "@mui/material";
import { motion } from "framer-motion";
import {
    Search,
    Sun,
    Moon,
    Settings,
    User as UserIcon,
    Dog
} from "lucide-react";
import { useColorMode } from "../../theme/ThemeProvider";

const TopNav: React.FC = () => {
    const theme = useTheme();
    const colors = theme.customColors;
    const { mode, toggleColorMode } = useColorMode();

    const modeIcons = {
        light: <Sun size={20} />,
        mint: <Dog size={20} color={colors.brown[900]} />,
        dark: <Moon size={20} />,
    };

    return (
        <Box
            sx={{
                background: theme.palette.mode === 'dark'
                    ? 'linear-gradient(90deg, rgba(10,15,13,0.8) 0%, rgba(17,21,19,0.8) 100%)'
                    : 'linear-gradient(90deg, rgba(248,255,254,0.8) 0%, rgba(250,251,249,0.8) 100%)',
                backdropFilter: 'blur(8px)',
                borderBottom: `1px solid ${theme.palette.divider}`,
                padding: '0 2rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                height: '70px',
                position: 'relative',
                zIndex: 100,
            }}
        >
            {/* Left - Logo & Search */}
            <Box display="flex" alignItems="center" gap={3} sx={{ flex: 1 }}>
                {/* Brand */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4 }}
                    style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                >
                    <Box
                        sx={{
                            width: 36,
                            height: 36,
                            borderRadius: '10px',
                            background: `linear-gradient(135deg, ${colors.primary[500]} 0%, ${colors.secondary[500]} 100%)`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: `0 4px 12px ${colors.primary[500]}40`,
                        }}
                    >
                        <Dog color="white" size={22} />
                    </Box>
                    <Box>
                        <Typography
                            variant="h3"
                            sx={{
                                fontSize: '1.1rem',
                                fontWeight: 700,
                                letterSpacing: '1px',
                                background: `linear-gradient(135deg, ${colors.primary[500]} 0%, ${colors.secondary[500]} 100%)`,
                                backgroundClip: 'text',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                mb: 0,
                            }}
                        >
                            PAWS PALS
                        </Typography>
                    </Box>
                </motion.div>

                {/* Search */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4, delay: 0.1 }}
                    style={{ flex: '0 1 300px' }}
                >
                    <Box
                        display="flex"
                        sx={{
                            px: 2,
                            py: 1,
                            backgroundColor: theme.palette.background.paper,
                            borderRadius: "10px",
                            border: `1px solid ${theme.palette.divider}`,
                            transition: 'all 0.2s ease',
                            '&:hover': {
                                borderColor: colors.primary[500],
                                boxShadow: `0 2px 8px ${colors.primary[500]}20`,
                            },
                            '&:focus-within': {
                                borderColor: colors.primary[500],
                                boxShadow: `0 4px 12px ${colors.primary[500]}30`,
                            },
                        }}
                    >
                        <Search size={18} style={{ marginRight: 8, opacity: 0.5 }} />
                        <InputBase
                            sx={{
                                flex: 1,
                                fontSize: '0.9rem',
                                '& input': {
                                    padding: 0,
                                    '&::placeholder': {
                                        opacity: 0.6,
                                    },
                                },
                            }}
                            placeholder="Search pals..."
                        />
                    </Box>
                </motion.div>
            </Box>

            {/* Right - Controls */}
            <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
                style={{ display: 'flex', alignItems: 'center', gap: 12 }}
            >
                {/* Theme Toggle */}
                <Tooltip title={`Switch to ${mode === 'mint' ? 'dark' : mode === 'dark' ? 'light' : 'mint'} mode`}>
                    <IconButton
                        onClick={toggleColorMode}
                        size="small"
                        sx={{
                            width: 36,
                            height: 36,
                            borderRadius: '8px',
                            color: colors.brandAccent,
                            transition: 'all 0.2s ease',
                            '&:hover': {
                                backgroundColor: theme.palette.mode === 'dark'
                                    ? 'rgba(191, 252, 230, 0.1)'
                                    : 'rgba(77, 43, 37, 0.1)',
                            },
                        }}
                    >
                        {modeIcons[mode as keyof typeof modeIcons]}
                    </IconButton>
                </Tooltip>

                <Divider orientation="vertical" flexItem sx={{ my: 1 }} />

                {/* Settings */}
                <Tooltip title="Settings">
                    <IconButton
                        size="small"
                        sx={{
                            width: 36,
                            height: 36,
                            borderRadius: '8px',
                            color: colors.brandAccent,
                            transition: 'all 0.2s ease',
                            '&:hover': {
                                backgroundColor: theme.palette.mode === 'dark'
                                    ? 'rgba(191, 252, 230, 0.1)'
                                    : 'rgba(77, 43, 37, 0.1)',
                            },
                        }}
                    >
                        <Settings size={20} />
                    </IconButton>
                </Tooltip>

                {/* User Avatar */}
                <Tooltip title="Profile">
                    <Box
                        component="button"
                        sx={{
                            ml: 1,
                            width: 36,
                            height: 36,
                            borderRadius: '10px',
                            border: `2px solid ${colors.primary[500]}`,
                            background: `linear-gradient(135deg, ${colors.primary[500]}20 0%, ${colors.secondary[500]}20 100%)`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            '&:hover': {
                                boxShadow: `0 4px 12px ${colors.primary[500]}40`,
                                transform: 'scale(1.05)',
                            },
                            '&:active': {
                                transform: 'scale(0.95)',
                            },
                        }}
                    >
                        <UserIcon size={18} color={colors.brown[500]} />
                    </Box>
                </Tooltip>
            </motion.div>
        </Box>
    );
};

export default TopNav;