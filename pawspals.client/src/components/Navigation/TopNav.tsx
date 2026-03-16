import React from 'react';
import { Box, IconButton, InputBase, Tooltip, Typography, useTheme } from "@mui/material";
import {
    Search,
    Sun,
    Moon,
    Settings,
    User as UserIcon,
    Dog
} from "lucide-react"; //   using Lucide for a trendier feel
import { useColorMode } from "../../theme/ThemeProvider";

const TopNav: React.FC = () => {
    const theme = useTheme();
    const colors = theme.customColors;
    const { mode, toggleColorMode } = useColorMode();

    return (
        <Box
            display="flex"
            justifyContent="space-between"
            p={2}
            alignItems="center"
            mx="auto"
            width="100%"
            maxWidth="1200px"
        >
            {/* SEARCH TELEMETRY */}
            <Box
                display="flex"
                sx={{
                    px: 2,
                    py: 0.5,
                    flex: 0.4,
                    backgroundColor: theme.palette.background.paper,
                    borderRadius: "12px",
                    border: `1px solid ${colors.silver}`
                }}
            >
                <InputBase
                    sx={{ ml: 1, flex: 1, fontSize: '0.9rem' }}
                    placeholder="Scan for local pals..."
                />
                <IconButton type="button" sx={{ p: 1, color: colors.primary[700] }}>
                    <Search size={18} />
                </IconButton>
            </Box>

            {/* BRAND CENTER */}
            <Box display="flex" alignItems="center" gap={1}>
                <Dog color={colors.primary[700]} size={28} />
                <Typography variant="h1" sx={{ fontSize: '1.5rem', mb: 0 }}>
                    PAWS PALS
                </Typography>
            </Box>

            {/* SYSTEM CONTROLS */}
            <Box display="flex" alignItems="center" gap={1}>
                <IconButton onClick={toggleColorMode} color="inherit">
                {(mode as string) === "light" && <Sun size={20} />}
                {(mode as string) === "mint" && <Dog size={20} color={colors.brown[900]} />}
                {(mode as string) === "dark" && <Moon size={20} />}
                </IconButton>


                <Tooltip title="Account Settings">
                    <IconButton color="inherit">
                        <Settings size={20} />
                    </IconButton>
                </Tooltip>

                <Box
                    sx={{
                        ml: 1,
                        width: 15,
                        height: 35,
                        borderRadius: '50%',
                        border: `2px solid ${colors.primary[500]}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer'
                    }}
                >
                    <UserIcon size={18} color={colors.brown[500]} />
                </Box>
            </Box>
        </Box>
    );
};

export default TopNav;
