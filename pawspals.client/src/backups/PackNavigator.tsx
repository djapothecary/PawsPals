import React, { useState } from 'react';
import type { Theme } from "@mui/material/styles";
import {
  Box, Drawer, List, ListItem, ListItemButton,
  ListItemIcon, ListItemText, IconButton, Typography, useTheme
} from "@mui/material";
import { NavLink } from "react-router-dom";
import styled from "styled-components";
import {
  Map,
  MessageSquare,
  Users,
  ShieldCheck,
  Menu,
  ChevronLeft,
  Sparkles,
  Navigation,
  SquareLibrary,
  LogOut
} from "lucide-react";

const StyledDrawer = styled(Drawer)<{ open: boolean; colors: any; theme: Theme }>`
  width: ${props => (props.open ? "260px" : "80px")};
  flex-shrink: 0;
  transition: width 0.3s ease;

  & .MuiDrawer-paper {
    width: ${props => (props.open ? "260px" : "80px")};
    transition: width 0.3s ease;
    overflow-x: hidden;
    background-color: ${props => props.theme.palette.background.paper};
    border-right: 1px solid ${props => props.colors.silver};
    color: ${props => props.colors.brown[900]};
  }
`;

const PackNavigator: React.FC = () => {
  const theme = useTheme();
  const colors = theme.customColors;
  const [open, setOpen] = useState(true);

  const navItems = [
    { title: "Pack Dashboard", to: "/", icon: <Users size={22} />, section: "COMMUNITY" },
    { title: "Bella's Intel", to: "/bella", icon: <Sparkles size={22} />, section: "COMMUNITY" },
    { title: "Mark Territory", to: "/map", icon: <Navigation size={22} />, section: "TELEMETRY" },
    { title: "Nearby Pals", to: "/pals", icon: <Map size={22} />, section: "TELEMETRY" },
    { title: "Secure Comms", to: "/chat", icon: <MessageSquare size={22} />, section: "TELEMETRY" },
    { title: "Safety Audit", to: "/safety", icon: <ShieldCheck size={22} />, section: "ACCOUNT" },
    { title: "Profile", to: "/profile", icon: <SquareLibrary size={22} />, section: "ACCOUNT" },
    { title: "Login", to: "/login", icon: <LogOut size={22} />, section: "ACCOUNT" },
  ];

  return (
    <StyledDrawer variant="permanent" open={open} colors={colors} theme={theme}>
      {/* HEADER */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: open ? 'space-between' : 'center', p: 3 }}>
        {open && (
          <Typography variant="h2" sx={{ fontSize: '1.2rem', color: colors.brown[700] }}>
            NAVIGATOR
          </Typography>
        )}
        <IconButton onClick={() => setOpen(!open)}>
          {open ? <ChevronLeft /> : <Menu />}
        </IconButton>
      </Box>

      <List sx={{ px: open ? 2 : 1 }}>
        {navItems.map((item, index) => (
          <React.Fragment key={item.title}>
            {/* SECTION HEADERS */}
            {open && (index === 0 || item.section !== navItems[index-1].section) && (
              <Typography
                variant="caption"
                sx={{ ml: 2, mt: 2, mb: 1, display: 'block', color: theme.customColors.brandAccent, fontWeight: 900, letterSpacing: '1px' }}
              >
                {item.section}
              </Typography>
            )}

            <ListItem disablePadding sx={{
                display: 'block', mb: 0.5,
                bgcolor: 'rgba(164, 164, 164, 0.2)', // Deep, semi-transparent background
                backdropFilter: 'blur(10px)',     // The magic blur effect
                //border: `1px solid ${theme.customColors.brandAccent}`, // Crisp edge
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)',
              }}>
              <ListItemButton
                component={NavLink}
                to={item.to}
                color={theme.customColors.brandAccent}
                sx={{
                    py: 1.5,
                    color: theme.customColors.brandAccent,
                    fontWeight: 800,
                    '&:hover': {
                        bgcolor: theme.customColors.primary[500],
                        color: theme.customColors.secondary[100]
                    },
                    bgcolor: 'rgba(164, 164, 164, 0.2)', // Deep, semi-transparent background
                    backdropFilter: 'blur(10px)',     // The magic blur effect
                    border: `1px solid ${theme.customColors.brandAccent}`, // Crisp edge
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)'
                }}
              >
                <ListItemIcon sx={{ minWidth: 0, mr: open ? 2 : 'auto', color: colors.primary[700] }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText primary={item.title} sx={{ color: theme.customColors.brandAccent, opacity: open ? 1 : 0 }} />
              </ListItemButton>
            </ListItem>
          </React.Fragment>
        ))}
      </List>

      {/* FOOTER ACTION */}
      <Box sx={{ mt: 'auto', mb: 2, px: 2 }}>
        <ListItemButton sx={{ borderRadius: '12px', color: theme.palette.error.main }}>
          <ListItemIcon sx={{ minWidth: 0, mr: open ? 2 : 'auto', color: 'inherit' }}>
            <LogOut size={22} />
          </ListItemIcon>
          <ListItemText primary="Terminate Session" sx={{ opacity: open ? 1 : 0 }} />
        </ListItemButton>
      </Box>
    </StyledDrawer>
  );
};

export default PackNavigator;
