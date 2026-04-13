import React, { useState } from 'react';
//import type { Theme } from "@mui/material/styles";
import {
  Box, Drawer, List, ListItem, ListItemButton,
  ListItemIcon, ListItemText, IconButton, Typography, useTheme, Tooltip
} from "@mui/material";
import { NavLink, useLocation } from "react-router-dom";
import styled from "styled-components";
import { motion } from "framer-motion";
import {
  Map,
  MessageSquare,
  //Users,
  ShieldCheck,
  Menu,
  ChevronLeft,
  Sparkles,
  Navigation,
  SquareLibrary,
  LogOut,
  Dog,
  Home
} from "lucide-react";

const StyledDrawer = styled(Drawer)<{ open: boolean; }>`
  width: ${props => (props.open ? "280px" : "80px")};
  flex-shrink: 0;
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);

  & .MuiDrawer-paper {
    width: ${props => (props.open ? "280px" : "80px")};
    transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    overflow-x: hidden;
    border-right: 1px solid ${props => (props.theme as any).palette.divider};
    display: flex;
    flex-direction: column;
  }
`;

interface NavItem {
  title: string;
  to: string;
  icon: React.ReactNode;
  section: string;
}

const PackNavigator: React.FC = () => {
  const theme = useTheme();
  const colors = theme.customColors;
  const location = useLocation();
  const [open, setOpen] = useState(true);

  const navItems: NavItem[] = [
    { title: "Dashboard", to: "/", icon: <Home size={22} />, section: "CORE" },
    { title: "Bella's Intel", to: "/bella", icon: <Sparkles size={22} />, section: "INTELLIGENCE" },
    { title: "Mark Territory", to: "/map", icon: <Navigation size={22} />, section: "TELEMETRY" },
    { title: "Nearby Pals", to: "/pals", icon: <Map size={22} />, section: "TELEMETRY" },
    { title: "Secure Comms", to: "/chat", icon: <MessageSquare size={22} />, section: "COMMUNICATION" },
    { title: "Safety Audit", to: "/safety", icon: <ShieldCheck size={22} />, section: "SECURITY" },
    { title: "Profile", to: "/profile", icon: <SquareLibrary size={22} />, section: "ACCOUNT" },
    { title: "Login", to: "/login", icon: <LogOut size={22} />, section: "ACCOUNT" },
  ];

  // Group items by section
  const groupedItems = navItems.reduce((acc, item) => {
    if (!acc[item.section]) acc[item.section] = [];
    acc[item.section].push(item);
    return acc;
  }, {} as Record<string, NavItem[]>);

  const isActive = (path: string) => location.pathname === path;

  return (
    <StyledDrawer variant="permanent" open={open}>
      {/* Header */}
      <motion.div
        initial={false}
        animate={{ height: open ? 'auto' : 'auto' }}
        transition={{ duration: 0.3 }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: open ? 'space-between' : 'center',
            padding: 2,
            borderBottom: `1px solid ${theme.palette.divider}`,
            gap: 1,
          }}
        >
          {open && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1 }}>
              <Dog size={24} color={colors.primary[500]} />
              <Typography
                variant="h4"
                sx={{
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  letterSpacing: '1px',
                  background: `linear-gradient(135deg, ${colors.primary[500]} 0%, ${colors.secondary[500]} 100%)`,
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                PACK
              </Typography>
            </Box>
          )}
          <Tooltip title={open ? "Collapse" : "Expand"}>
            <IconButton
              onClick={() => setOpen(!open)}
              size="small"
              sx={{
                color: colors.brandAccent,
                transition: 'transform 0.3s ease',
                transform: open ? 'rotate(0deg)' : 'rotate(180deg)',
              }}
            >
              {open ? <ChevronLeft size={20} /> : <Menu size={20} />}
            </IconButton>
          </Tooltip>
        </Box>
      </motion.div>

      {/* Navigation List */}
      <List sx={{ flex: 1, padding: open ? 2 : 1, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        {Object.entries(groupedItems).map(([section, items]) => (
          <Box key={section}>
            {/* Section Header */}
            {open && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    display: 'block',
                    ml: 1.5,
                    mt: 1.5,
                    mb: 1,
                    color: colors.brandAccent,
                    fontWeight: 900,
                    letterSpacing: '1px',
                    opacity: 0.7,
                  }}
                >
                  {section}
                </Typography>
              </motion.div>
            )}

            {/* Nav Items */}
            {items.map((item, idx) => {
              const active = isActive(item.to);
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.02 }}
                  whileHover={{ x: open ? 4 : 0 }}
                >
                  <ListItem disablePadding>
                    <Tooltip title={!open ? item.title : ""} placement="right">
                      <ListItemButton
                        component={NavLink}
                        to={item.to}
                        sx={{
                          borderRadius: '10px',
                          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                          py: 1.5,
                          px: 1.5,
                          position: 'relative',
                          overflow: 'hidden',
                          // Depth styling - matching LoginSection
                          bgcolor: 'rgba(164, 164, 164, 0.2)',
                          backdropFilter: 'blur(8px)',
                          border: `1px solid ${active ? colors.brandAccent : `${colors.brandAccent}40`}`,
                          boxShadow: active
                            ? `0 8px 24px ${colors.primary[500]}30, inset 0 1px 0 ${colors.primary[500]}20`
                            : `0 4px 12px ${colors.primary[500]}20`,
                          // Color handling
                          color: active ? colors.brandAccent : 'text.primary',
                          fontWeight: active ? 700 : 600,
                          // Hover state
                          '&:hover': {
                            transform: 'translateY(-2px)',
                            boxShadow: `0 12px 32px ${colors.primary[500]}40, inset 0 1px 0 ${colors.primary[500]}30`,
                            bgcolor: `${colors.primary[500]}15`,
                            borderColor: colors.brandAccent,
                          },
                          // Active state
                          ...(active && {
                            background: `linear-gradient(135deg, ${colors.primary[500]}20 0%, ${colors.secondary[500]}15 100%)`,
                            borderLeft: `3px solid ${colors.brandAccent}`,
                            pl: '12px',
                          }),
                        }}
                      >
                        <ListItemIcon
                          sx={{
                            minWidth: 0,
                            mr: open ? 2 : 'auto',
                            color: active ? colors.primary[500] : 'inherit',
                            display: 'flex',
                            justifyContent: 'center',
                            transition: 'color 0.2s ease, filter 0.2s ease',
                            filter: active ? `drop-shadow(0 0 8px ${colors.primary[500]}40)` : 'none',
                          }}
                        >
                          {item.icon}
                        </ListItemIcon>
                        <ListItemText
                          primary={item.title}
                          sx={{
                            opacity: open ? 1 : 0,
                            transition: 'opacity 0.2s ease',
                            '& .MuiListItemText-primary': {
                              fontSize: '0.95rem',
                            },
                          }}
                        />
                        {active && open && (
                          <Box
                            sx={{
                              width: 6,
                              height: 6,
                              borderRadius: '50%',
                              backgroundColor: colors.primary[500],
                              ml: 1,
                              boxShadow: `0 0 8px ${colors.primary[500]}`,
                            }}
                          />
                        )}
                      </ListItemButton>
                    </Tooltip>
                  </ListItem>
                </motion.div>
              );
            })}
          </Box>
        ))}
      </List>

      {/* Footer - Logout/Settings */}
      <motion.div
        initial={false}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <Box
          sx={{
            padding: open ? 2 : 1,
            borderTop: `1px solid ${theme.palette.divider}`,
            mt: 'auto',
          }}
        >
          <ListItem disablePadding>
            <Tooltip title={!open ? "Logout" : ""} placement="right">
              <ListItemButton
                sx={{
                  borderRadius: '10px',
                  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                  py: 1.5,
                  px: 1.5,
                  position: 'relative',
                  overflow: 'hidden',
                  // Depth styling
                  bgcolor: 'rgba(244, 67, 54, 0.1)',
                  backdropFilter: 'blur(8px)',
                  border: `1px solid ${theme.palette.error.main}40`,
                  boxShadow: `0 4px 12px ${theme.palette.error.main}20`,
                  color: theme.palette.error.main,
                  fontWeight: 600,
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: `0 12px 32px ${theme.palette.error.main}40, inset 0 1px 0 ${theme.palette.error.main}20`,
                    bgcolor: `${theme.palette.error.main}15`,
                    borderColor: theme.palette.error.main,
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: open ? 2 : 'auto',
                    color: 'inherit',
                    display: 'flex',
                    justifyContent: 'center',
                  }}
                >
                  <LogOut size={22} />
                </ListItemIcon>
                <ListItemText
                  primary="Logout"
                  sx={{
                    opacity: open ? 1 : 0,
                    transition: 'opacity 0.2s ease',
                  }}
                />
              </ListItemButton>
            </Tooltip>
          </ListItem>
        </Box>
      </motion.div>
    </StyledDrawer>
  );
};

export default PackNavigator;